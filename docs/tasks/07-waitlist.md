# Task 07: Waitlist page for post-demo interest capture

Small, self-contained addition to the AI Safety Project Directory. A QR code shown at the end of a demo will point at `/waitlist`. Goal: measure real interest with minimum friction. **No auth, no emails sent.**

## Build

### 1. Migration `supabase/migrations/0004_waitlist.sql`
- Table `waitlist_signups`: id uuid PK default gen_random_uuid(), email text not null, interest text null, note text null, created_at timestamptz default now(). Unique index on lower(email).
- RLS: enable. INSERT allowed for `anon` and `authenticated` (with check: email present). **No SELECT/UPDATE/DELETE policies for anyone** — reads happen only via service role outside the app.
- Grant insert on the table to anon, authenticated (and usage on nothing else).

### 2. `/waitlist` page
- No auth required. Compact, mobile-first (most visitors arrive by scanning a QR with a phone).
- Heading like "Want in? Join the waitlist", one line of copy: early access when the platform opens up + shape what gets built.
- Form: email (required), "What would you use it for?" (optional select: Find a project to join / Find collaborators for my project / Browse open problems and ideas / Just curious), optional free-text note (1–2 lines).
- Submit via server action/route handler using the anon client. Duplicate email (unique violation) must show the same friendly success state as a fresh insert ("You're on the list") — no information leak, no error.
- Success state: confirmation + links to browse `/projects` meanwhile.
- Basic validation (email format), graceful error state on network failure.

### 3. Discreet links
- Footer: "Join the waitlist" link.
- Do NOT change the main auth flow or primary CTAs — waitlist is supplementary.

## Constraints
- Reuse existing form components/styling. npm; no commits; docs/ untouched; nothing else modified.
- `npm run build` + `npm run lint` pass.

## Acceptance
- Anonymous POST inserts a row; duplicate email shows success without a second row; anon/authenticated clients cannot SELECT from the table (verify against schema logic).
- Page renders cleanly at phone width.
