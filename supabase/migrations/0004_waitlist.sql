-- Post-demo interest capture. Signups are write-only from the application.

create table public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  interest text null,
  note text null,
  created_at timestamptz not null default now()
);

create unique index waitlist_signups_email_lower_key
on public.waitlist_signups (lower(email));

alter table public.waitlist_signups enable row level security;

create policy "Anyone can join the waitlist"
on public.waitlist_signups
for insert
to anon, authenticated
with check (nullif(btrim(email), '') is not null);

-- Supabase projects may grant broad table privileges by default. Keep this
-- table insert-only for application roles; service-role access bypasses RLS.
revoke all on table public.waitlist_signups from anon, authenticated;
grant insert on table public.waitlist_signups to anon, authenticated;
