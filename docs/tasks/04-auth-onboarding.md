# Task 04: Auth (magic link), onboarding, profile

Phase 4 of the AI Safety Project Directory MVP. Existing: scaffold + schema (phase 1), 70 seeded projects in the live Supabase DB (phase 2), public pages `/`, `/projects`, `/projects/[id]` (phase 3). Supabase env in `.env.local` is real and live; the `profiles` table auto-creates a row on signup via trigger. Middleware/session refresh from @supabase/ssr is already in place.

## Build

### 1. `/login`
- Single input: email → "Send magic link" (Supabase `signInWithOtp`, `emailRedirectTo` = `${origin}/auth/callback?next=<next>`).
- Support `?next=` param (default `/dashboard` — that route can 404 for now if phase 5 hasn't run; use `/profile` as fallback target if simpler).
- Post-submit state: "Check your email" with the address shown and a resend button (30s cooldown).
- Handle Supabase rate-limit errors gracefully (show friendly message).
- Also show "Continue with Google" button ONLY if `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=true` (env-gated; provider not configured yet — default off).

### 2. `/auth/callback` route handler
- Exchange code for session (`exchangeCodeForSession`), then redirect: if the user's profile is incomplete (no `skills` and no `safety_interests` and no `bio`) → `/onboarding?next=<next>`, else → `next`.
- Error path → `/login?error=...` with message shown.

### 3. `/onboarding`
- Auth-required (redirect to /login if no session).
- One page, sectioned form (client component, server action or route handler to save):
  - Display name (prefilled from profile row)
  - Bio (textarea, ~500 chars)
  - Skills (multi-select from a sensible list in constants + free-text add; store as text[])
  - AI safety interests (safety areas multi-select from SAFETY_AREAS + free-text)
  - Previous/current projects or links (simple textarea or repeatable link fields → `links` jsonb, keys like personal_site/github/linkedin/other)
  - Weekly availability hours (number input, optional)
  - Contact email (prefilled with auth email, editable — explain: "only revealed after a mutual connection")
  - Profile visibility (radio, from schema: `public` / `members` / `semi_anon`, default semi_anon, with one-line explanations of each)
- Save → upsert own profiles row → redirect to `next` (default `/projects`).
- Skippable ("Do this later" link).

### 4. `/profile`
- Auth-required. Shows own profile as others would see it (with a visibility-level preview toggle: "viewing as: public visitor / signed-in member / connection") + Edit button → same form as onboarding (reuse the component) at `/profile/edit`.
- Sign-out button (`supabase.auth.signOut`, redirect `/`).

### 5. Header/nav update
- Site header (already exists from phase 3 — extend, don't rebuild): when signed out show "Sign in"; when signed in show avatar-initial dropdown (Profile, Sign out). Server-render the auth state (no flash).

## Constraints
- Reuse existing shadcn components and `src/lib/supabase/*` helpers. Follow existing code style from phase 3.
- Do not modify the seeded data, migrations (no new migrations expected — the schema already supports all this), or public-page query logic.
- npm; no commits; docs/ untouched.

## Acceptance
- `npm run build` + `npm run lint` pass.
- `signInWithOtp` flow works against the live Supabase project (do NOT actually send emails in your testing loop — mock/skip network in tests; the orchestrator will do the real end-to-end email test).
- Onboarding form validates (display name required, everything else optional) and round-trips to the profiles table.
- Visibility explanations match the RLS behaviour in `0001_init.sql` (public: anyone; members: signed-in users see full profile; semi_anon: others see only the anonymised `public_profiles` view).
