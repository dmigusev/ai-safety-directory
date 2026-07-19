-- Interest, introduction, and mutual-connection flows.
-- Contact details remain readable from profiles only by the profile owner;
-- collaboration contact reveals go through the narrow functions below.

drop policy if exists "Profiles respect visibility" on public.profiles;

create policy "Users can read their own profile"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()));

-- This view exposes the non-contact portion of a profile at the level allowed
-- by the profile's visibility setting. Semi-anonymous profiles keep the same
-- deliberately restricted shape as public_profiles.
create view public.member_profiles
with (security_invoker = false)
as
select
  p.id,
  case
    when p.visibility = 'semi_anon' then
      case
        when nullif(btrim(p.display_name), '') is null then 'Anonymous'
        else concat_ws(
          ' ',
          split_part(
            regexp_replace(btrim(p.display_name), '\s+', ' ', 'g'),
            ' ',
            1
          ),
          nullif(
            left(
              split_part(
                regexp_replace(btrim(p.display_name), '\s+', ' ', 'g'),
                ' ',
                2
              ),
              1
            ) || '.',
            '.'
          )
        )
      end
    else p.display_name
  end as display_name,
  p.visibility,
  case
    when p.visibility = 'public'
      or (p.visibility = 'members' and (select auth.uid()) is not null)
      or p.id = (select auth.uid())
    then p.bio
    else null
  end as bio,
  p.skills,
  p.safety_interests,
  p.availability_hrs_wk,
  case
    when p.visibility = 'public'
      or (p.visibility = 'members' and (select auth.uid()) is not null)
      or p.id = (select auth.uid())
    then p.links
    else '{}'::jsonb
  end as links
from public.profiles as p;

revoke all on public.member_profiles from public;
grant select on public.member_profiles to anon, authenticated;

create function public.get_interest_count(target_project_id uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)
  from public.interests
  where interests.project_id = target_project_id;
$$;

revoke all on function public.get_interest_count(uuid) from public;
grant execute on function public.get_interest_count(uuid) to anon, authenticated;

-- A requester may only create a pending request for an owned project after
-- expressing interest. Status transitions are owner-only through the review
-- function below.
drop policy if exists "Users can create their own intro requests"
on public.intro_requests;

create policy "Interested users can create pending intro requests"
on public.intro_requests
for insert
to authenticated
with check (
  requester_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.projects
    where projects.id = intro_requests.project_id
      and projects.owner_id is not null
      and projects.owner_id <> (select auth.uid())
  )
  and exists (
    select 1
    from public.interests
    where interests.project_id = intro_requests.project_id
      and interests.user_id = (select auth.uid())
  )
);

create policy "Requesters can delete pending intro requests"
on public.intro_requests
for delete
to authenticated
using (
  requester_id = (select auth.uid())
  and status = 'pending'
);

grant delete on public.intro_requests to authenticated;

-- RLS cannot constrain an UPDATE to only the status column, so table-level
-- updates are disabled and the owner uses a narrow transition function.
drop policy if exists "Project owners can update intro requests"
on public.intro_requests;

revoke update on public.intro_requests from authenticated;

create function public.review_intro_request(
  target_request_id uuid,
  decision text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed_rows integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;

  if decision not in ('accepted', 'declined') then
    raise exception 'Invalid introduction decision';
  end if;

  update public.intro_requests as request
  set status = decision
  where request.id = target_request_id
    and request.status = 'pending'
    and exists (
      select 1
      from public.projects
      where projects.id = request.project_id
        and projects.owner_id = (select auth.uid())
    );

  get diagnostics changed_rows = row_count;
  return changed_rows = 1;
end;
$$;

revoke all on function public.review_intro_request(uuid, text) from public;
grant execute on function public.review_intro_request(uuid, text)
to authenticated;

-- Removing an interest also removes only a still-pending introduction. An
-- accepted or declined decision is retained as collaboration history.
create function public.clean_pending_intro_on_interest_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.intro_requests
  where intro_requests.project_id = old.project_id
    and intro_requests.requester_id = old.user_id
    and intro_requests.status = 'pending';

  return old;
end;
$$;

create trigger interests_clean_pending_intro
after delete on public.interests
for each row execute function public.clean_pending_intro_on_interest_delete();

-- Direct participant updates could set both opt-in flags. All peer opt-ins go
-- through this function, which can set only the caller's canonical flag and
-- verifies that both people are interested in the ownerless project.
drop policy if exists "Participants can create peer connections"
on public.peer_connections;

drop policy if exists "Participants can update peer connections"
on public.peer_connections;

revoke insert, update on public.peer_connections from authenticated;

create function public.request_peer_connection(
  target_project_id uuid,
  target_user_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := (select auth.uid());
  canonical_a uuid;
  canonical_b uuid;
  project_owner uuid;
begin
  if caller_id is null then
    raise exception 'Authentication required';
  end if;

  if target_user_id is null or target_user_id = caller_id then
    raise exception 'Choose another interested member';
  end if;

  select projects.owner_id
  into project_owner
  from public.projects
  where projects.id = target_project_id;

  if not found then
    raise exception 'Project not found';
  end if;

  if project_owner is not null then
    raise exception 'Peer connections are only available on ownerless projects';
  end if;

  if not exists (
    select 1
    from public.interests
    where interests.project_id = target_project_id
      and interests.user_id = caller_id
  ) or not exists (
    select 1
    from public.interests
    where interests.project_id = target_project_id
      and interests.user_id = target_user_id
  ) then
    raise exception 'Both members must be interested in this project';
  end if;

  if caller_id < target_user_id then
    canonical_a := caller_id;
    canonical_b := target_user_id;

    insert into public.peer_connections (
      project_id,
      user_a,
      user_b,
      a_opted_in,
      b_opted_in
    )
    values (
      target_project_id,
      canonical_a,
      canonical_b,
      true,
      false
    )
    on conflict (project_id, user_a, user_b)
    do update set a_opted_in = true;
  else
    canonical_a := target_user_id;
    canonical_b := caller_id;

    insert into public.peer_connections (
      project_id,
      user_a,
      user_b,
      a_opted_in,
      b_opted_in
    )
    values (
      target_project_id,
      canonical_a,
      canonical_b,
      false,
      true
    )
    on conflict (project_id, user_a, user_b)
    do update set b_opted_in = true;
  end if;

  return true;
end;
$$;

revoke all on function public.request_peer_connection(uuid, uuid) from public;
grant execute on function public.request_peer_connection(uuid, uuid)
to authenticated;

-- This is the only non-owner route to contact details. It returns rows only
-- after mutual peer opt-in or an accepted owner-mediated introduction.
create function public.get_connection_contacts(
  filter_project_id uuid default null
)
returns table (
  project_id uuid,
  contact_user_id uuid,
  display_name text,
  contact_email text,
  connection_type text
)
language sql
stable
security definer
set search_path = ''
as $$
  with caller as (
    select auth.uid() as id
  )
  select
    connection.project_id,
    other_profile.id as contact_user_id,
    coalesce(nullif(btrim(other_profile.display_name), ''), 'Member')
      as display_name,
    other_profile.contact_email,
    'peer'::text as connection_type
  from public.peer_connections as connection
  cross join caller
  join public.profiles as other_profile
    on other_profile.id = case
      when connection.user_a = caller.id then connection.user_b
      else connection.user_a
    end
  where caller.id is not null
    and connection.a_opted_in
    and connection.b_opted_in
    and caller.id in (connection.user_a, connection.user_b)
    and (filter_project_id is null
      or connection.project_id = filter_project_id)

  union all

  select
    request.project_id,
    other_profile.id as contact_user_id,
    coalesce(nullif(btrim(other_profile.display_name), ''), 'Member')
      as display_name,
    other_profile.contact_email,
    'introduction'::text as connection_type
  from public.intro_requests as request
  join public.projects as project on project.id = request.project_id
  cross join caller
  join public.profiles as other_profile
    on other_profile.id = case
      when request.requester_id = caller.id then project.owner_id
      else request.requester_id
    end
  where caller.id is not null
    and request.status = 'accepted'
    and caller.id in (request.requester_id, project.owner_id)
    and (filter_project_id is null
      or request.project_id = filter_project_id);
$$;

revoke all on function public.get_connection_contacts(uuid) from public;
grant execute on function public.get_connection_contacts(uuid)
to authenticated;
