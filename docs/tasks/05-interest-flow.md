# Task 05: Hybrid interest & connection flow

Phase 5 of the AI Safety Project Directory MVP. Existing: public pages with live data (phase 3), magic-link auth + onboarding + profiles (phase 4). Schema tables `interests`, `intro_requests`, `peer_connections` exist with RLS (see `supabase/migrations/0001_init.sql` — read the policies and the fellow-interest helper function carefully before writing queries; work WITH the anon/authenticated clients, not the service key).

## The flow (core product mechanic)

"Express interest" on a project detail page, signed in. What happens next depends on whether the project has a registered owner (`owner_id`):

**A. Ownerless (scraped) project — peer-to-peer:**
1. Interest row created. Confirmation UI: "You're interested. N other people are too."
2. The user sees fellow-interested users per the `public_profiles` view (semi-anonymised display names, skills, interests — never contact info).
3. Next to each fellow user: "Connect" button → creates/updates a `peer_connections` row with own opt-in flag true.
4. When BOTH have opted in (A connected with B, B connected with A → same row, both flags true): both see the other's full display name and `contact_email`, with a "You're connected — reach out!" state.
5. Pending state shown as "Connection requested" (do not reveal whether the other side declined; there is no decline — just absence).

**B. Owned project — owner-mediated:**
1. Interest row + `intro_requests` row (pending) created. UI: "Introduction requested — the project owner will review your profile."
2. Owner sees pending requests (see Dashboard below) with the requester's profile (per visibility rules; owner sees at least the member-level view since both are signed in — follow RLS, don't bypass with service key).
3. Owner accepts → requester gets owner's contact_email revealed on the project page, owner sees requester's contact_email in dashboard. Declines → requester sees a neutral "not available right now" state.

Also: "Withdraw interest" (delete own interest row; cascade-clean own pending intro_request; keep peer_connections rows).

## Pages/components to build

### 1. Project detail page — interest panel (replace phase-3 stub CTA)
Client component with server actions (or route handlers). States: signed-out (button → /login?next=…), not-interested, interested (with the peer list or owner-request status per above). Show interest count publicly (server-rendered, count from `interests` — if RLS blocks anon counting, add migration `0003_interest_count.sql` with a `security definer` count function; do NOT loosen row-level readability).

### 2. `/dashboard`
Auth-required. Sections:
- "Your interests" — projects the user expressed interest in, each with its current state (peer connections pending/made, intro request status).
- "Your projects" (only if user owns projects) — per project: pending intro requests with requester profile preview + Accept / Decline buttons.
- "Connections" — all mutual connections with contact emails.
- Empty states for all sections. Link from header dropdown (add "Dashboard" item).

### 3. `/projects/new` — minimal submission form
So the demo can show an OWNED project end-to-end: name, summary, description, safety_area, project_type, stage, skills_needed, time_commitment, location, compensation. `owner_id = auth.uid()`, `source_name = 'Submitted on this platform'`, `verification_status = 'unverified'`. Auth-required. "Submit a project" button in header/dashboard. Keep it one simple page, reuse constants + form patterns from onboarding.

## Notes
- Post-signup redirect `next` from phase 4 should default to `/dashboard` now that it exists.
- Email notifications are OUT of scope — everything is visible in-app on refresh/navigation. (Mention in dashboard: "check back for updates".)
- All contact reveals must come from RLS-permitted queries (mutual peer_connections row / accepted intro_request), not client-side filtering. If a reveal needs data RLS can't express, add a narrow `security definer` function in `0003_…` rather than using the service key in the app.
- npm; no commits; docs/ untouched. `npm run build` + lint must pass.

## Acceptance
- Full peer path works with two accounts (orchestrator will e2e-test with admin-generated sessions): A interested → B interested → A connect → B connect → both see contact emails; one-sided shows pending only.
- Full owner path: A submits project, B requests intro, A accepts → mutual contact reveal; decline path shows neutral message.
- Anon users still see interest counts and a working sign-in CTA; no profile/contact data leaks to anon or non-connected users (verify with the publishable-key client).
