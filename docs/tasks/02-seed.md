# Task 02: Seed the project database with real data

Phase 2 of the AI Safety Project Directory MVP. Phase 1 scaffolded a Next.js app with a Supabase schema (`supabase/migrations/0001_init.sql` — see the `projects` table there; match its columns and check constraints exactly, including allowed values for `project_type`, `verification_status`).

## Goal

Produce `seed/projects.json` — an array of **at least 50 real AI safety projects/ideas** extracted from public sources — plus `scripts/seed.ts` to upsert them into Supabase.

## Sources (fetch these yourself; you have network access)

1. **https://www.aisafety.com/projects** — ~34 volunteer projects, server-rendered HTML. Fields available: name, 1–3 sentence description, contact person, status (Active / Paused / Seeking owner), sometimes a website link.
   - Map status: Active/Paused → `project_type: "seeking_collaborators"` (stage `active`/`paused`); "Seeking owner" → `project_type: "idea_up_for_grabs"` (stage `idea`).
   - `suggested_by` = the listed contact person's name. Do NOT include contact emails in the seed data.
   - `source_name`: "AISafety.com volunteer projects", `source_url`: https://www.aisafety.com/projects (or per-project website when it exists — keep the directory URL in source_url and put the project website in a `description` mention or the summary).
2. **https://www.lesswrong.com/posts/KfkpgXdgRheSRWDy8/a-list-of-45-mech-interp-project-ideas-from-apollo-research** — pick the ~15 clearest ideas → `idea_up_for_grabs`, safety_area "Interpretability", suggested_by "Apollo Research (Lee Sharkey et al.)".
3. **https://www.lesswrong.com/posts/vxA2BnCPTaPfnJjti/ten-ai-safety-projects-i-d-like-people-to-work-on** — 10 ideas → `idea_up_for_grabs`, suggested_by the post author.
4. **https://www.lesswrong.com/posts/wFKZmvfRfNn24HNHp/orphaned-policies-post-5-of-7-on-ai-governance** — ~11 orphaned policy ideas → `idea_up_for_grabs`, safety_area "Governance & policy".
5. (Optional, if easily parseable) **https://www.lesswrong.com/posts/RRxhzshdpneyTzKfq/recent-redwood-research-project-proposals** — → `idea_up_for_grabs`, safety_area "AI control".

If LessWrong HTML is hard to fetch directly, use its GraphQL API (https://www.lesswrong.com/graphql, standard ForumMagnum single-post query by _id from the URL) or the GreaterWrong mirror (https://www.greaterwrong.com/posts/<id>/<slug>).

## Extraction rules

- Write clean, faithful summaries (1–2 sentences, `summary`) and fuller `description` (2–6 sentences) in your own words based on the source text — do not fabricate details not present in the source.
- Classify `safety_area` using the values in `src/lib/constants.ts` (SAFETY_AREAS); same for `stage`, `time_commitment` (use null when unknown), `compensation` (mostly "volunteer" for these sources; null when unknown).
- `tags`: 2–5 lowercase topical tags per project.
- `skills_needed`: infer conservatively (e.g. "ML engineering", "Python", "policy analysis", "technical writing"); empty array when unclear.
- Every entry MUST have: `source_url` (deep link to the exact source page), `source_name`, `verification_status: "unverified"`, `last_updated` (the source page's stated update/publish date, ISO date).
- `owner_id`: null for all seeded rows. `location`: "remote" unless stated otherwise.

## Deliverables

1. `seed/projects.json` — the extracted array (fields exactly matching the `projects` table columns, minus id/created_at/updated_at).
2. `scripts/seed.ts` — reads the JSON, upserts into Supabase via `@supabase/supabase-js` using `SUPABASE_SERVICE_ROLE_KEY` + `NEXT_PUBLIC_SUPABASE_URL` from `.env.local` (load with `dotenv`). Upsert keyed on `(name, source_name)` — add a unique index migration `supabase/migrations/0002_seed_support.sql` for that if needed. Print a summary (inserted/updated counts). Add npm script `"seed": "tsx scripts/seed.ts"` (add `tsx` + `dotenv` as devDependencies).
3. Do NOT run the seed against a live database (no credentials exist yet). Validate instead with a `scripts/validate-seed.ts` (npm script `"seed:validate"`) that checks every entry against the schema constraints (allowed enum values, required fields, valid URLs, ≥50 entries) and run THAT.

## Constraints

- npm; do not commit; keep docs/ untouched.
- Be a polite scraper: plain GET requests, no hammering (sequential fetches are fine).

## Acceptance

- `npm run seed:validate` passes with ≥50 entries from ≥3 distinct sources.
- `npm run build` and `npm run lint` still pass.
- Spot-check honesty: summaries must correspond to actual entries on the source pages.
