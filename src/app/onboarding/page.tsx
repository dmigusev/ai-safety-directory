import type { Metadata } from "next";

import { ProfileForm } from "@/components/profile-form";
import { SiteHeader } from "@/components/site-header";
import { safeNextPath } from "@/lib/navigation";
import { requireCurrentProfile } from "@/lib/profile-data";
import { profileToEditorValues } from "@/lib/profile-values";

export const metadata: Metadata = {
  title: "Set up your profile | AI Safety Project Directory",
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next, "/dashboard");
  const returnTo = `/onboarding?next=${encodeURIComponent(nextPath)}`;
  const { user, profile } = await requireCurrentProfile(returnTo);

  return (
    <div className="min-h-screen bg-muted/15">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-9 max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-teal-700 uppercase dark:text-teal-300">
            Welcome to the directory
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Set up your profile
          </h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            Share as much or as little as you like. A display name is the only
            required field, and everything can be changed later.
          </p>
        </div>
        <ProfileForm
          initialValues={profileToEditorValues(profile, user.email ?? "")}
          nextPath={nextPath}
          mode="onboarding"
        />
      </main>
    </div>
  );
}
