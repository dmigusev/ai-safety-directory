# AI Safety Project Directory

One searchable home for AI safety projects, open problems, and the people who want to work on them.

**Live demo:** https://ai-safety-directory-lilac.vercel.app (currently read-only: it runs off the bundled dataset, see below)

Built in one day for the BlueDot hackathon, July 2026.

## Why

Information about how to contribute to AI safety is scattered across dozens of websites, Airtables, Google Docs and forum posts. Projects seeking collaborators can't be found; promising ideas sit unclaimed in blog posts. This directory aggregates them into one searchable, filterable place and adds a privacy-conscious way for interested people to find each other.

## What it does

- **Public directory** — browse, search and filter 70 real projects and ideas by safety area, project type, required skills and stage; no account needed.
- **Two first-class opportunity types** — projects *seeking collaborators* vs ideas *open for anyone to pick up*.
- **Passwordless accounts** — magic-link sign-in, onboarding form, profiles with visibility levels including semi-anonymous.
- **Hybrid connection flow** — on owner-registered projects, expressing interest sends your profile for the owner to accept or decline; on aggregated (ownerless) projects, interested people see each other semi-anonymised and contact details are revealed only after **mutual opt-in**.
- **Privacy enforced in the database** — Postgres row-level security; contact reveals happen only through narrow `security definer` functions, not application code.

## The dataset

[`seed/projects.json`](seed/projects.json) — 70 projects/ideas extracted from public sources in July 2026, each with source link, attribution and last-updated date:

| Source | Entries |
|---|---|
| [AISafety.com volunteer projects](https://www.aisafety.com/projects) | 34 |
| [Apollo Research mech-interp project ideas](https://www.lesswrong.com/posts/KfkpgXdgRheSRWDy8/a-list-of-45-mech-interp-project-ideas-from-apollo-research) | 15 |
| [Orphaned policies in AI governance](https://www.lesswrong.com/posts/wFKZmvfRfNn24HNHp/orphaned-policies-post-5-of-7-on-ai-governance) | 11 |
| [Ten AI safety projects I'd like people to work on](https://www.lesswrong.com/posts/vxA2BnCPTaPfnJjti/ten-ai-safety-projects-i-d-like-people-to-work-on) | 10 |

All data comes from public pages and is attributed; descriptions are paraphrased. If you own one of these projects and want a correction or removal, open an issue.

`npm run seed:validate` checks the dataset against the schema.

## Stack

Next.js 16 (App Router) · Supabase (Postgres + RLS + auth) · shadcn/ui · Vercel.

## Running it

```bash
npm install
cp .env.example .env.local   # fill in your Supabase project's URL + keys
npm run dev
```

With placeholder env values the app runs read-only from the bundled dataset. For the full experience (auth, profiles, connections):

1. Create a free [Supabase](https://supabase.com) project and put its URL, publishable key and secret key in `.env.local`.
2. Run the migrations in `supabase/migrations/` (in order) in the Supabase SQL editor.
3. `npm run seed` to load the dataset.
4. `npm run login-link -- you@example.com` mints a passwordless sign-in link without sending email (dev/demo tool; uses the secret key).

The hosted demo's database was a free-tier project that has since been reclaimed, which is why the demo runs in fallback mode.

## How it was built

Planned and orchestrated by Claude (Anthropic), implemented by Codex (OpenAI) from per-phase task briefs in [`docs/tasks/`](docs/tasks/) — kept as a record of the build process.
