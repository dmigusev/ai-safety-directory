# Task 06: Final polish — landing rework, auth clarity, honest filters

Final phase of the AI Safety Project Directory MVP, driven by user-testing feedback. Everything is presentation-layer: **no schema changes, no new dependencies, no changes to RLS/queries' security behaviour.** All existing routes and flows must keep working (`npm run build`, `npm run lint`, seed validation untouched).

## 1. Landing page rework (highest priority)

Problem: the landing page is text + aggregate numbers; it doesn't demonstrate the product or state the benefit.

- **Headline/copy rewrite** — lead with user benefit, not the data-fragmentation backstory. The product helps people: find active AI safety projects seeking contributors; discover open problems and research ideas they can pick up; connect with potential collaborators. Keep the fragmentation point to one short supporting line at most. Aim for concrete, unhyped language (research-community tone, British or neutral English, no marketing fluff).
- **Featured projects section** — show ~6 real project cards (reuse `ProjectCard`) directly on the landing page: mix of `seeking_collaborators` and `idea_up_for_grabs` across different safety areas (deterministic server-side selection is fine, e.g. curated variety rather than random). Each links to its detail page. Below: prominent "Browse all N projects" → /projects.
- **Metric reframing** — replace "ideas up for grabs" phrasing with e.g. "N open project ideas"; metrics should read as opportunities ("N projects seeking contributors", "N open project ideas", "N safety areas covered"). Keep the stats strip but make each stat link into the pre-filtered /projects view.

## 2. Authentication clarity

- Header: replace bare "Sign in" with copy that serves newcomers too — either combined "Join or sign in" (single link to /login) or "Sign up" primary + "Sign in" secondary going to the same flow.
- /login page: make explicit that one flow covers both cases — e.g. heading "Join or sign in", helper text "Enter your email and we'll send you a sign-in link. New here? The same link creates your account."
- Add a compact "With a free account" benefits list (login page, and a short strip on the landing page near a CTA): express interest in projects; connect with collaborators (mutual opt-in); submit your own project; appear in the collaborator pool.
- Where the UI gates an action behind login (e.g. interest panel signed-out state), the button copy should state the benefit: "Sign in to express interest" is fine — check consistency across pages.

## 3. Honest filters + search affordance

- Filter options must reflect the actual dataset: derive each filter's options from the distinct values present in the projects table (server-side query, cached per request), instead of showing constants with zero matches (currently e.g. compensation "Paid" exists with no paid projects). Keep URL-param behaviour and the constants file for canonical labels/ordering — just intersect with what exists.
- If a filter would have fewer than 2 available options, hide that filter entirely.
- Search input: add a visible search button (icon button inside the input is fine) so it's clear how search triggers; keep Enter working. Do NOT implement search-as-you-type.
- Compensation on project detail pages: only render the row when the value is non-null.

## Constraints
- Reuse existing components/patterns; keep the visual language consistent (shadcn tokens, existing badge colours).
- npm; no commits; docs/ untouched; don't touch scripts/, supabase/, or auth logic.
- Must degrade gracefully with the seed-JSON fallback path (landing featured cards included).

## Acceptance
- `npm run build` + `npm run lint` pass.
- Landing shows 6 real, varied, clickable project cards + rewritten copy + linked stats.
- /login reads clearly for both new and returning users.
- No filter option yields zero results on the live dataset; search has a visible trigger.
- Mobile: landing and /projects still lay out cleanly (cards stack, filters collapse).
