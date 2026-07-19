import {
  ArrowRightIcon,
  DatabaseIcon,
  FolderPlusIcon,
  SearchIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FALLBACK_SOURCE_NAMES } from "@/lib/fallback-data";
import { getProjectStats } from "@/lib/queries";
import { cn } from "@/lib/utils";

const valueProps = [
  {
    title: "Discover",
    description:
      "Search a structured directory of projects and ideas, with the original source kept in view.",
    icon: SearchIcon,
  },
  {
    title: "Match",
    description:
      "Express interest and connect with potential collaborators through mutual opt-in.",
    icon: UsersIcon,
  },
  {
    title: "Contribute",
    description:
      "Submit active work, share a promising idea, or step forward to claim an open project.",
    icon: FolderPlusIcon,
  },
];

export default async function Home() {
  const stats = await getProjectStats();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
            <div className="max-w-4xl">
              <div className="mb-6 flex w-fit items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
                <DatabaseIcon className="size-3.5 text-teal-700 dark:text-teal-300" />
                A public, source-aware directory
              </div>
              <h1 className="max-w-4xl text-4xl leading-[1.08] font-semibold tracking-[-0.035em] sm:text-6xl lg:text-7xl">
                AI Safety Project Directory
              </h1>
              <p className="mt-7 max-w-3xl text-lg leading-8 text-muted-foreground sm:text-xl">
                Find AI safety projects, promising ideas, and collaborators in
                one place—work that is currently fragmented across websites,
                Airtables, and shared documents.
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
                Sign in
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b bg-muted/30" aria-label="Directory statistics">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
            <Stat value={stats.projects} label="Projects" />
            <Stat value={stats.ideas} label="Ideas up for grabs" />
            <Stat value={stats.safetyAreas} label="Safety areas" />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-teal-700 uppercase dark:text-teal-300">
              A shared research resource
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">
              From scattered listings to useful connections
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {valueProps.map((item) => (
              <Card key={item.title} className="gap-5 bg-background py-6">
                <CardHeader className="gap-5 px-6">
                  <div className="flex size-10 items-center justify-center rounded-lg border bg-muted/50 text-teal-800 dark:text-teal-200">
                    <item.icon className="size-5" />
                  </div>
                  <CardTitle className="text-xl font-semibold">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-6 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted/25">
        <div className="mx-auto max-w-7xl space-y-3 px-5 py-8 text-sm text-muted-foreground sm:px-8">
          <p>
            Data aggregated from public sources with attribution. Corrections:{" "}
            <a
              className="font-medium text-foreground underline underline-offset-4"
              href="mailto:corrections@aisafety.directory"
            >
              corrections@aisafety.directory
            </a>
            .
          </p>
          <p className="text-xs leading-5">
            Sources: {FALLBACK_SOURCE_NAMES.join(" · ")}
          </p>
        </div>
      </footer>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-6 sm:block sm:px-8 sm:first:pl-0 sm:last:pr-0">
      <strong className="text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </strong>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
