-- AI Safety Project Directory: initial schema and row-level security.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  visibility text not null default 'semi_anon'
    check (visibility in ('public', 'members', 'semi_anon')),
  bio text,
  skills text[],
  safety_interests text,
  availability_hrs_wk integer,
  links jsonb not null default '{}'::jsonb,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  summary text,
  description text,
  tags text[] not null default '{}'::text[],
  safety_area text,
  project_type text not null default 'seeking_collaborators'
    check (project_type in ('seeking_collaborators', 'idea_up_for_grabs')),
  stage text,
  skills_needed text[] not null default '{}'::text[],
  time_commitment text,
  location text not null default 'remote',
  compensation text,
  source_url text,
  source_name text,
  suggested_by text,
  owner_id uuid references public.profiles (id) on delete set null,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'verified', 'stale')),
  last_updated date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.interests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, project_id)
);

create table public.intro_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  requester_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (project_id, requester_id)
);

create table public.peer_connections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_a uuid not null references public.profiles (id),
  user_b uuid not null references public.profiles (id),
  a_opted_in boolean not null default false,
  b_opted_in boolean not null default false,
  created_at timestamptz not null default now(),
  unique (project_id, user_a, user_b)
);

create index projects_owner_id_idx on public.projects (owner_id);
create index interests_project_id_idx on public.interests (project_id);
create index intro_requests_project_id_idx on public.intro_requests (project_id);
create index peer_connections_user_a_idx on public.peer_connections (user_a);
create index peer_connections_user_b_idx on public.peer_connections (user_b);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.interests enable row level security;
alter table public.intro_requests enable row level security;
alter table public.peer_connections enable row level security;

create policy "Projects are publicly readable"
on public.projects
for select
to anon, authenticated
using (true);

create policy "Authenticated users can create owned projects"
on public.projects
for insert
to authenticated
with check (owner_id = (select auth.uid()));

create policy "Owners can update projects"
on public.projects
for update
to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Profiles respect visibility"
on public.profiles
for select
to anon, authenticated
using (
  visibility = 'public'
  or ((select auth.uid()) is not null and visibility = 'members')
  or id = (select auth.uid())
);

create policy "Users can create their own profile"
on public.profiles
for insert
to authenticated
with check (id = (select auth.uid()));

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- This view deliberately runs with its owner's permissions so semi-anonymous
-- profiles can be listed without exposing private profile columns.
create view public.public_profiles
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
  p.skills,
  p.safety_interests,
  p.availability_hrs_wk
from public.profiles as p;

create function public.requester_has_interest(target_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.interests as own_interest
    where own_interest.project_id = target_project_id
      and own_interest.user_id = (select auth.uid())
  );
$$;

revoke all on function public.requester_has_interest(uuid) from public;
grant execute on function public.requester_has_interest(uuid) to authenticated;

create policy "Users can read their own and fellow interests"
on public.interests
for select
to authenticated
using (
  user_id = (select auth.uid())
  or public.requester_has_interest(project_id)
);

create policy "Users can create their own interests"
on public.interests
for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "Users can delete their own interests"
on public.interests
for delete
to authenticated
using (user_id = (select auth.uid()));

create policy "Requesters can read their intro requests"
on public.intro_requests
for select
to authenticated
using (requester_id = (select auth.uid()));

create policy "Project owners can read intro requests"
on public.intro_requests
for select
to authenticated
using (
  exists (
    select 1
    from public.projects
    where projects.id = intro_requests.project_id
      and projects.owner_id = (select auth.uid())
  )
);

create policy "Users can create their own intro requests"
on public.intro_requests
for insert
to authenticated
with check (requester_id = (select auth.uid()));

create policy "Project owners can update intro requests"
on public.intro_requests
for update
to authenticated
using (
  exists (
    select 1
    from public.projects
    where projects.id = intro_requests.project_id
      and projects.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.projects
    where projects.id = intro_requests.project_id
      and projects.owner_id = (select auth.uid())
  )
);

create policy "Participants can read peer connections"
on public.peer_connections
for select
to authenticated
using (
  (select auth.uid()) = user_a
  or (select auth.uid()) = user_b
);

create policy "Participants can create peer connections"
on public.peer_connections
for insert
to authenticated
with check (
  (select auth.uid()) = user_a
  or (select auth.uid()) = user_b
);

create policy "Participants can update peer connections"
on public.peer_connections
for update
to authenticated
using (
  (select auth.uid()) = user_a
  or (select auth.uid()) = user_b
)
with check (
  (select auth.uid()) = user_a
  or (select auth.uid()) = user_b
);

grant select on public.projects to anon, authenticated;
grant insert, update on public.projects to authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.public_profiles to anon, authenticated;
grant select, insert, delete on public.interests to authenticated;
grant select, insert, update on public.intro_requests to authenticated;
grant select, insert, update on public.peer_connections to authenticated;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
