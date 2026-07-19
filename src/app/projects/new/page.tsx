import type { Metadata } from "next";

import { ProjectSubmissionForm } from "@/components/project-submission-form";
import { SiteHeader } from "@/components/site-header";
import { requireCurrentProfile } from "@/lib/profile-data";

export const metadata: Metadata = {
  title: "Submit a project | AI Safety Project Directory",
};

export default async function NewProjectPage() {
  await requireCurrentProfile("/projects/new");

  return (
    <div className="min-h-screen bg-muted/15">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-9 max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-teal-700 uppercase dark:text-teal-300">
            Community submission
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Submit a project
          </h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            Add an owned project to the directory. Interested members can then
            request an introduction for you to review.
          </p>
        </div>
        <ProjectSubmissionForm />
      </main>
    </div>
  );
}
