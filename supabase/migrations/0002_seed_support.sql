-- Stable conflict target for idempotent project seed imports.

create unique index projects_name_source_name_seed_key
on public.projects (name, source_name);
