# Task 03: Public pages — landing, project browse, project detail

Phase 3 of the AI Safety Project Directory MVP. Phases 1–2 delivered: Next.js 16 + shadcn/ui scaffold, Supabase clients (`src/lib/supabase/`), schema (`supabase/migrations/0001_init.sql`), types + constants (`src/lib/types.ts`, `src/lib/constants.ts`), and `seed/projects.json`. The live database may still be unreachable (placeholder env) — every page must degrade gracefully to a friendly empty state, never crash.

## Pages

### 1. Landing page `/`
Replace the placeholder. Sections:
- Hero: name "AI Safety Project Directory", tagline about finding AI safety projects, ideas, and collaborators in one place (currently fragmented across websites, Airtables, and docs). Primary CTA "Browse projects" → `/projects`; secondary "Sign in" → `/login` (stub link is fine, page comes in phase 4).
- Live stats strip (server-rendered from DB, fallback to seed JSON counts if DB unreachable): N projects, N ideas up for grabs, N safety areas.
- Three value-prop cards: "Discover" (searchable database with sources), "Match" (express interest, connect with mutual opt-in), "Contribute" (submit or claim projects).
- Footer: "Data aggregated from public sources with attribution. Corrections: <mailto stub>". Include source names.

Design: clean, credible, understated — a research-community tool, not a startup splash. Dark-mode friendly (shadcn tokens). No stock imagery, no emoji soup. Subtle accent colour is fine.

### 2. Browse `/projects`
Server component driven by `searchParams` (all filters shareable via URL):
- Text search `q` — matches name/summary/description (Postgres `ilike` on name/summary OR `textSearch` if simple).
- Filters (shadcn Select / checkbox groups in a left sidebar on desktop, collapsible on mobile): safety_area, project_type (radio: all / seeking collaborators / ideas up for grabs), stage, location (remote/other), compensation. Multi-select where natural.
- Result list: Cards showing name, summary (2-line clamp), badges (safety_area, project_type — visually distinct colours for the two types, stage), source_name, skills_needed (up to 3 + "+n"), last_updated. Whole card links to `/projects/[id]`.
- Count of results + active-filter chips with clear-all.
- Sort: newest last_updated first (default), name A–Z.
- Pagination or "load more" if >30 results (simple `range()` paging is fine).
- Empty state: friendly message + reset-filters button; if DB unreachable, note "database connecting soon".

### 3. Detail `/projects/[id]`
- Header: name, project_type + verification_status + stage badges, safety_area.
- Body: full description, skills_needed, time_commitment, compensation, location, tags.
- Source attribution box: "Listed from <source_name>" linking `source_url`, suggested_by, last_updated. This must be prominent — data provenance is a core product value.
- CTA panel (right side / bottom on mobile): "Express interest" button → for now links to `/login?next=/projects/[id]` (real flow in phase 5); "Save" disabled with tooltip "coming soon". If project has no owner (`owner_id` null) show note: "This project has no registered owner here yet — expressing interest connects you with other interested people."
- 404 handling via `notFound()` for bad ids.

## Implementation notes
- Server components + direct Supabase queries (anon client) — no client-side data fetching except filter UI interactivity.
- Shared `ProjectCard`, `ProjectBadges`, `FilterSidebar` components in `src/components/`.
- A `src/lib/queries.ts` module with typed query builders (list with filters, get by id, stats) so later phases reuse them.
- **Fallback**: `src/lib/fallback-data.ts` reads `seed/projects.json` (static import) and is used when the Supabase query errors or returns zero rows AND env is placeholder — so the demo works even before the DB is live. Make the fallback path obvious and easy to delete later.
- Keep Tailwind styling consistent with shadcn conventions; responsive (sidebar collapses, cards stack).

## Constraints
- npm; no commits; docs/ untouched. Do not touch auth/middleware behaviour.

## Acceptance
- `npm run build` + `npm run lint` pass.
- With placeholder env: `/`, `/projects`, `/projects/[id]` all render with fallback seed data; search + filters + sort work over the fallback data; deep links like `/projects?safety_area=Interpretability&project_type=idea_up_for_grabs&q=probe` filter correctly.
- Detail page shows correct attribution for at least 3 spot-checked seed entries.
