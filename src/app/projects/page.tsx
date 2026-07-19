import { SearchIcon, XIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { FilterSidebar } from "@/components/filter-sidebar";
import { ProjectCard } from "@/components/project-card";
import { SiteHeader } from "@/components/site-header";
import { SortSelect } from "@/components/sort-select";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COMPENSATION_TYPES, SAFETY_AREAS, STAGES } from "@/lib/constants";
import { formatLabel, formatProjectType } from "@/lib/format";
import {
  getProjectFilterOptions,
  listProjects,
  type LocationFilter,
  type ProjectListFilters,
} from "@/lib/queries";
import type { ProjectType } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Browse projects | AI Safety Project Directory",
  description: "Search AI safety projects and open project ideas.",
};

type RawSearchParams = Record<string, string | string[] | undefined>;

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const rawParams = await searchParams;
  const filters = parseFilters(rawParams);
  const [result, filterOptions] = await Promise.all([
    listProjects(filters),
    getProjectFilterOptions(),
  ]);
  const queryString = serializeFilters({ ...filters, page: result.page });
  const chips = activeFilterChips(filters);
  const totalPages = Math.ceil(result.total / result.pageSize);

  return (
    <div className="min-h-screen bg-muted/15">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-9 max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Browse projects
          </h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            Explore active work and open ideas across technical safety,
            governance, field-building, and adjacent areas.
          </p>
        </div>

        <form action="/projects" className="mb-6 flex max-w-3xl gap-2">
          {hiddenSearchFields(filters)}
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="Search names, summaries, and descriptions"
              aria-label="Search projects"
              className="h-10 bg-background pl-9"
            />
          </div>
          <button className={cn(buttonVariants(), "h-10 px-4")} type="submit">
            Search
          </button>
        </form>

        {result.usingFallback ? (
          <div className="mb-6 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-100">
            Showing bundled directory data while the live database connects.
          </div>
        ) : null}

        <div className="grid gap-7 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
          <FilterSidebar
            filters={{ ...filters, page: result.page }}
            options={filterOptions}
            queryString={queryString}
            activeCount={chips.length}
          />

          <section aria-label="Project results" className="min-w-0">
            <div className="mb-5 flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                <span className="font-semibold text-foreground tabular-nums">
                  {result.total}
                </span>{" "}
                {result.total === 1 ? "project" : "projects"}
              </p>
              <SortSelect value={filters.sort} queryString={queryString} />
            </div>

            {chips.length > 0 ? (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                  <Badge
                    key={`${chip.key}-${chip.value}`}
                    variant="outline"
                    className="h-7 gap-1 bg-background pr-1"
                    render={
                      <Link href={removeFilter(queryString, chip.key, chip.value)} />
                    }
                  >
                    {chip.label}
                    <XIcon aria-hidden="true" />
                    <span className="sr-only">Remove {chip.label} filter</span>
                  </Badge>
                ))}
                <Link
                  href="/projects"
                  className="px-1 text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                  Clear all
                </Link>
              </div>
            ) : null}

            {result.projects.length > 0 ? (
              <div className="grid gap-4">
                {result.projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border bg-card px-6 py-14 text-center">
                <h2 className="text-lg font-semibold">No matching projects</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Try a broader search or remove a filter.
                  {result.databaseUnavailable
                    ? " The live database is connecting soon, so these results currently use the bundled directory."
                    : ""}
                </p>
                <Link
                  href="/projects"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "mt-5",
                  )}
                >
                  Reset filters
                </Link>
              </div>
            )}

            {totalPages > 1 ? (
              <nav
                className="mt-7 flex items-center justify-between border-t pt-5"
                aria-label="Project result pages"
              >
                {result.page > 1 ? (
                  <Link
                    href={pageHref(queryString, result.page - 1)}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Previous
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-sm text-muted-foreground tabular-nums">
                  Page {result.page} of {totalPages}
                </span>
                {result.page < totalPages ? (
                  <Link
                    href={pageHref(queryString, result.page + 1)}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Next
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            ) : null}
          </section>
        </div>
      </main>
    </div>
  );
}

function values(raw: string | string[] | undefined) {
  return (Array.isArray(raw) ? raw : raw ? [raw] : []).filter(Boolean);
}

function parseFilters(raw: RawSearchParams): ProjectListFilters {
  const projectType = values(raw.project_type)[0];
  const location = values(raw.location)[0];
  const sort = values(raw.sort)[0];
  const parsedPage = Number.parseInt(values(raw.page)[0] ?? "1", 10);

  return {
    q: values(raw.q)[0]?.trim() ?? "",
    safetyAreas: values(raw.safety_area).filter((area) =>
      (SAFETY_AREAS as readonly string[]).includes(area),
    ),
    projectType: ["seeking_collaborators", "idea_up_for_grabs"].includes(
      projectType,
    )
      ? (projectType as ProjectType)
      : null,
    stages: values(raw.stage).filter((stage) =>
      (STAGES as readonly string[]).includes(stage),
    ),
    location: ["remote", "other"].includes(location)
      ? (location as LocationFilter)
      : null,
    compensation: values(raw.compensation).filter((compensation) =>
      (COMPENSATION_TYPES as readonly string[]).includes(compensation),
    ),
    sort: sort === "name" ? "name" : "newest",
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
  };
}

function serializeFilters(filters: ProjectListFilters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  filters.safetyAreas.forEach((area) => params.append("safety_area", area));
  if (filters.projectType) params.set("project_type", filters.projectType);
  filters.stages.forEach((stage) => params.append("stage", stage));
  if (filters.location) params.set("location", filters.location);
  filters.compensation.forEach((value) =>
    params.append("compensation", value),
  );
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

function hiddenSearchFields(filters: ProjectListFilters) {
  const params = new URLSearchParams(serializeFilters(filters));
  params.delete("q");
  params.delete("page");

  return Array.from(params.entries()).map(([name, value], index) => (
    <input key={`${name}-${value}-${index}`} type="hidden" name={name} value={value} />
  ));
}

function activeFilterChips(filters: ProjectListFilters) {
  const chips: { key: string; value: string; label: string }[] = [];
  if (filters.q) chips.push({ key: "q", value: filters.q, label: `“${filters.q}”` });
  filters.safetyAreas.forEach((value) =>
    chips.push({ key: "safety_area", value, label: value }),
  );
  if (filters.projectType) {
    chips.push({
      key: "project_type",
      value: filters.projectType,
      label: formatProjectType(filters.projectType),
    });
  }
  filters.stages.forEach((value) =>
    chips.push({ key: "stage", value, label: formatLabel(value) }),
  );
  if (filters.location) {
    chips.push({
      key: "location",
      value: filters.location,
      label: formatLabel(filters.location),
    });
  }
  filters.compensation.forEach((value) =>
    chips.push({ key: "compensation", value, label: formatLabel(value) }),
  );
  return chips;
}

function removeFilter(queryString: string, key: string, value: string) {
  const params = new URLSearchParams(queryString);
  params.delete("page");
  const remaining = params.getAll(key).filter((item) => item !== value);
  params.delete(key);
  remaining.forEach((item) => params.append(key, item));
  const query = params.toString();
  return query ? `/projects?${query}` : "/projects";
}

function pageHref(queryString: string, page: number) {
  const params = new URLSearchParams(queryString);
  if (page <= 1) params.delete("page");
  else params.set("page", String(page));
  return `/projects?${params.toString()}`;
}
