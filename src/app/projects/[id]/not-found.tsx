import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ProjectNotFound() {
  return (
    <div className="min-h-screen bg-muted/15">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
        <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">
          404
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Project not found
        </h1>
        <p className="mx-auto mt-3 max-w-lg leading-7 text-muted-foreground">
          This listing may have moved or may no longer be part of the public
          directory.
        </p>
        <Link
          href="/projects"
          className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
        >
          Browse all projects
        </Link>
      </main>
    </div>
  );
}
