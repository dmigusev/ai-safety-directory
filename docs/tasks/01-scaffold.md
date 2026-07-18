# Task 01: Scaffold Next.js app + Supabase schema

You are implementing phase 1 of a hackathon MVP: an **AI Safety Project Directory** — a searchable public database of AI safety projects, ideas, and collaborators. This repo is empty except for docs. Work in the repo root (current directory).

## What to build

### 1. Scaffold
- Next.js (latest stable, App Router, TypeScript, Tailwind CSS, ESLint, `src/` dir, npm). Scaffold **in the current directory** (it already contains `docs/` and `.git` — do not overwrite them; if `create-next-app` refuses a non-empty dir, scaffold in a temp dir and move files in).
- Install and init **shadcn/ui** (default style). Add components we'll need soon: `button`, `card`, `input`, `badge`, `select`, `textarea`, `label`, `dialog`, `checkbox`, `dropdown-menu`.
- Install `@supabase/supabase-js` and `@supabase/ssr`.

### 2. Supabase client helpers
- `src/lib/supabase/client.ts` — browser client (createBrowserClient from @supabase/ssr).
- `src/lib/supabase/server.ts` — server client using cookies (createServerClient), per current @supabase/ssr docs.
- `src/middleware.ts` — session refresh middleware per @supabase/ssr docs.
- Read env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. **The build must succeed with placeholder values** — never throw at import time.
- `.env.example` with the two vars above plus `SUPABASE_SERVICE_ROLE_KEY` (used only by seed scripts later). Also create `.env.local` with placeholder values (`https://placeholder.supabase.co` / `placeholder-key`) so build/dev works before real keys arrive. Ensure `.env.local` is gitignored.

### 3. Database migration
Create `supabase/migrations/0001_init.sql` (plain SQL, runnable in the Supabase SQL editor) with:

```
profiles: id uuid PK references auth.users, display_name text, visibility text check in ('public','members','semi_anon') default 'semi_anon', bio text, skills text[], safety_interests text, availability_hrs_wk int, links jsonb default '{}', contact_email text, created_at, updated_at

projects: id uuid PK default gen_random_uuid(), name text not null, summary text, description text, tags text[] default '{}', safety_area text, project_type text check in ('seeking_collaborators','idea_up_for_grabs') default 'seeking_collaborators', stage text, skills_needed text[] default '{}', time_commitment text, location text default 'remote', compensation text, source_url text, source_name text, suggested_by text, owner_id uuid nullable references profiles, verification_status text check in ('unverified','verified','stale') default 'unverified', last_updated date, created_at, updated_at

interests: id uuid PK default gen_random_uuid(), user_id uuid references profiles on delete cascade, project_id uuid references projects on delete cascade, note text, created_at, unique(user_id, project_id)

intro_requests: id uuid PK, project_id uuid references projects on delete cascade, requester_id uuid references profiles on delete cascade, status text check in ('pending','accepted','declined') default 'pending', created_at, unique(project_id, requester_id)

peer_connections: id uuid PK, project_id uuid references projects on delete cascade, user_a uuid references profiles, user_b uuid references profiles, a_opted_in bool default false, b_opted_in bool default false, created_at, unique(project_id, user_a, user_b)
```

RLS (enable on all tables):
- `projects`: SELECT for everyone (anon included). INSERT/UPDATE for authenticated users where `owner_id = auth.uid()` (and INSERT requires owner_id = auth.uid()).
- `profiles`: SELECT if `visibility = 'public'`, OR requester is authenticated and `visibility in ('members')`, OR `id = auth.uid()`. (Semi-anon profiles are NOT directly selectable except by owner — they'll be exposed via a safe view.) INSERT/UPDATE only own row.
- Create a view `public_profiles` (security_invoker = off / security definer style is fine for MVP) exposing: id, semi-anonymised display name (first word + first letter of second word for semi_anon; full display_name for public/members), skills, safety_interests, availability_hrs_wk — no contact_email, no links.
- `interests`: SELECT/INSERT/DELETE own rows (user_id = auth.uid()). Additionally SELECT where the requester also has an interest row for the same project (fellow-interested users can see who else is interested) — implement with a `security definer` helper function to avoid RLS recursion.
- `intro_requests`: SELECT/INSERT own; project owner can SELECT/UPDATE requests for their projects.
- `peer_connections`: SELECT/UPDATE where auth.uid() in (user_a, user_b); INSERT where auth.uid() in (user_a, user_b).
- Add a trigger to auto-create a `profiles` row on new auth.users (standard Supabase pattern, security definer function + trigger on auth.users).

### 4. Types + constants
- `src/lib/types.ts`: TypeScript types matching the tables above.
- `src/lib/constants.ts`: canonical option lists used across the app: SAFETY_AREAS (e.g. Interpretability, Evaluations/Dangerous capabilities, Alignment theory, Governance & policy, AI control, Model welfare, Security, Field-building/Education, Forecasting, Other), STAGES (idea, early, active, paused, completed), TIME_COMMITMENTS, COMPENSATION_TYPES (volunteer, paid, research-credit, mixed).

### 5. Placeholder home page
Replace default page with a minimal placeholder: app name "AI Safety Project Directory", one-line tagline, link stub to /projects. No design effort yet.

## Constraints
- npm (not pnpm/yarn/bun). Node 22 available.
- Keep `docs/` untouched.
- Do NOT run `git commit` — the orchestrator reviews and commits.

## Acceptance
- `npm run build` succeeds with the placeholder `.env.local`.
- `npm run lint` passes.
- Migration SQL is syntactically valid Postgres (self-review carefully; it will be pasted into the Supabase SQL editor).
