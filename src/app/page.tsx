import { ArrowRightIcon, SearchIcon } from "lucide-react";
import Link from "next/link";

import { AccountBenefits } from "@/components/account-benefits";
import { ProjectCard } from "@/components/project-card";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { FALLBACK_SOURCE_NAMES } from "@/lib/fallback-data";
import { getFeaturedProjects, getProjectStats } from "@/lib/queries";
import { cn } from "@/lib/utils";

export default async function Home() {
  const [stats, featuredProjects] = await Promise.all([
    getProjectStats(),
    getFeaturedProjects(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-end">
            <div className="max-w-4xl">
              <div className="mb-6 flex w-fit items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
                <SearchIcon className="size-3.5 text-teal-700 dark:text-teal-300" />
                Open projects and research ideas
              </div>
              <h1 className="max-w-4xl text-4xl leading-[1.08] font-semibold tracking-[-0.035em] sm:text-6xl lg:text-7xl">
                Find an AI safety project you can contribute to
              </h1>
              <p className="mt-7 max-w-3xl text-lg leading-8 text-muted-foreground sm:text-xl">
                Browse active projects seeking contributors, discover open
                problems and research ideas you could pick up, and connect with
                potential collaborators.
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
                Public listings are brought together in one place with their
                original sources kept in view.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/projects"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 justify-between px-4",
                )}
              >
                Browse projects
                <ArrowRightIcon />
              </Link>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11",
                )}
              >
                Join or sign in
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b bg-muted/30" aria-label="Directory statistics">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
            <Stat
              href="/projects?project_type=seeking_collaborators"
              value={stats.seekingContributors}
              label="projects seeking contributors"
            />
            <Stat
              href="/projects?project_type=idea_up_for_grabs"
              value={stats.ideas}
              label="open project ideas"
            />
            <Stat
              href="/projects"
              value={stats.safetyAreas}
              label="safety areas covered"
            />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-teal-700 uppercase dark:text-teal-300">
                Current opportunities
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                A selection from the directory
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                Active work and open ideas across several areas of AI safety.
              </p>
            </div>
            <Link
              href="/projects"
              className="hidden text-sm font-medium underline underline-offset-4 hover:text-muted-foreground sm:inline-flex"
            >
              View the full directory
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          <div className="mt-9 flex justify-center">
            <Link
              href="/projects"
              className={cn(buttonVariants({ size: "lg" }), "min-w-56")}
            >
              Browse all {stats.projects} projects
              <ArrowRightIcon />
            </Link>
          </div>
        </section>

        <section className="border-t bg-muted/25">
          <div className="mx-auto grid max-w-7xl gap-7 px-5 py-12 sm:px-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-widest text-teal-700 uppercase dark:text-teal-300">
                With a free account
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                Take part in the directory
              </h2>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "mt-5",
                )}
              >
                Join or sign in
              </Link>
            </div>
            <AccountBenefits className="sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-6" />
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted/25">
        <div className="mx-auto max-w-7xl space-y-3 px-5 py-8 text-sm text-muted-foreground sm:px-8">
          <p>
            Data aggregated from public sources with attribution. Corrections
            and removal requests:{" "}
            <a
              className="font-medium text-foreground underline underline-offset-4"
              href="https://github.com/dmigusev/ai-safety-directory/issues"
            >
              open an issue on GitHub
            </a>
            .
          </p>
          <p>
            <Link
              href="/waitlist"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Join the waitlist
            </Link>
          </p>
          <p className="text-xs leading-5">
            Sources: {FALLBACK_SOURCE_NAMES.join(" · ")}
          </p>
        </div>
      </footer>
    </div>
  );
}

function Stat({
  href,
  value,
  label,
}: {
  href: string;
  value: number;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-baseline justify-between gap-4 py-6 transition-colors hover:text-teal-800 sm:block sm:px-8 sm:first:pl-0 sm:last:pr-0 dark:hover:text-teal-200"
    >
      <strong className="text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </strong>
      <p className="mt-1 text-sm text-muted-foreground group-hover:text-current">
        {label}
      </p>
    </Link>
  );
}
