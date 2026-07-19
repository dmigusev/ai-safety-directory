import {
  BookmarkIcon,
  CircleDollarSignIcon,
  ClockIcon,
  ExternalLinkIcon,
  MapPinIcon,
  TagIcon,
  WrenchIcon,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectBadges } from "@/components/project-badges";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatLabel } from "@/lib/format";
import { getProjectById } from "@/lib/queries";
import { cn } from "@/lib/utils";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SEED_ID_PATTERN = /^seed-\d{3}$/;

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id) && !SEED_ID_PATTERN.test(id)) notFound();

  const result = await getProjectById(id);
  if (!result.project && result.definitivelyMissing) notFound();

  if (!result.project) {
    return (
      <div className="min-h-screen bg-muted/15">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
          <h1 className="text-2xl font-semibold">Project temporarily unavailable</h1>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-muted-foreground">
            The project database is still connecting. Please try this page again
            soon, or browse the bundled directory in the meantime.
          </p>
          <Link
            href="/projects"
            className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
          >
            Browse projects
          </Link>
        </main>
      </div>
    );
  }

  const project = result.project;

  return (
    <div className="min-h-screen bg-muted/15">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <Link
          href="/projects"
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          ← Back to projects
        </Link>

        {result.usingFallback ? (
          <div className="mt-6 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-100">
            This project is shown from the bundled directory while the live
            database connects.
          </div>
        ) : null}

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <article className="min-w-0">
            <header className="border-b pb-8">
              <ProjectBadges project={project} showVerification />
              <h1 className="mt-5 max-w-4xl text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
                {project.name}
              </h1>
              {project.summary ? (
                <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">
                  {project.summary}
                </p>
              ) : null}
            </header>

            <section className="py-8">
              <h2 className="text-xl font-semibold tracking-tight">
                About this project
              </h2>
              <div className="mt-4 max-w-3xl whitespace-pre-line text-base leading-8 text-foreground/85">
                {project.description ?? "A full description has not been added yet."}
              </div>
            </section>

            <dl className="grid gap-4 border-t py-8 sm:grid-cols-2">
              <DetailField icon={WrenchIcon} label="Skills needed">
                {project.skills_needed.length > 0
                  ? project.skills_needed.join(", ")
                  : "Not specified"}
              </DetailField>
              <DetailField icon={ClockIcon} label="Time commitment">
                {project.time_commitment ?? "Not specified"}
              </DetailField>
              <DetailField icon={CircleDollarSignIcon} label="Compensation">
                {project.compensation
                  ? formatLabel(project.compensation)
                  : "Not specified"}
              </DetailField>
              <DetailField icon={MapPinIcon} label="Location">
                {formatLabel(project.location)}
              </DetailField>
            </dl>

            {project.tags.length > 0 ? (
              <section className="border-t py-8">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <TagIcon className="size-4 text-muted-foreground" />
                  Tags
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {formatLabel(tag)}
                    </Badge>
                  ))}
                </div>
              </section>
            ) : null}

            <section
              className="rounded-xl border border-teal-200 bg-teal-50/70 p-5 dark:border-teal-900 dark:bg-teal-950/30 sm:p-6"
              aria-labelledby="source-heading"
            >
              <p className="text-xs font-semibold tracking-widest text-teal-800 uppercase dark:text-teal-200">
                Source attribution
              </p>
              <h2 id="source-heading" className="mt-2 text-lg font-semibold">
                Listed from {project.source_name ?? "a public source"}
              </h2>
              <div className="mt-4 space-y-2 text-sm leading-6 text-muted-foreground">
                {project.source_url ? (
                  <p>
                    <a
                      href={project.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4"
                    >
                      View the original listing
                      <ExternalLinkIcon className="size-3.5" />
                    </a>
                  </p>
                ) : null}
                {project.suggested_by ? (
                  <p>Suggested by {project.suggested_by}</p>
                ) : null}
                <p>
                  Last updated{" "}
                  <time dateTime={project.last_updated ?? undefined}>
                    {formatDate(project.last_updated)}
                  </time>
                </p>
              </div>
            </section>
          </article>

          <aside className="lg:sticky lg:top-6" aria-label="Project actions">
            <Card className="gap-5 py-5">
              <CardHeader className="px-5">
                <CardTitle className="text-lg font-semibold">
                  Interested in this project?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-5">
                <Link
                  href={`/login?next=/projects/${project.id}`}
                  className={cn(buttonVariants({ size: "lg" }), "w-full")}
                >
                  Express interest
                </Link>
                <div className="group relative">
                  <button
                    type="button"
                    disabled
                    aria-describedby="save-coming-soon"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "w-full",
                    )}
                  >
                    <BookmarkIcon />
                    Save
                  </button>
                  <span
                    id="save-coming-soon"
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    Coming soon
                  </span>
                </div>
                {project.owner_id === null ? (
                  <p className="pt-2 text-xs leading-5 text-muted-foreground">
                    This project has no registered owner here yet — expressing
                    interest connects you with other interested people.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}

function DetailField({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <Icon className="size-4" />
        {label}
      </dt>
      <dd className="mt-2 text-sm leading-6">{children}</dd>
    </div>
  );
}
