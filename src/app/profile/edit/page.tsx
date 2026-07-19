import type { Metadata } from "next";

import { ProfileForm } from "@/components/profile-form";
import { SiteHeader } from "@/components/site-header";
import { safeNextPath } from "@/lib/navigation";
import { requireCurrentProfile } from "@/lib/profile-data";
import { profileToEditorValues } from "@/lib/profile-values";

export const metadata: Metadata = {
  title: "Edit profile | AI Safety Project Directory",
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function EditProfilePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next, "/profile");
  const { user, profile } = await requireCurrentProfile("/profile/edit");

  return (
    <div className="min-h-screen bg-muted/15">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-9 max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Edit your profile
          </h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            Update how you appear to visitors, members, and connections.
          </p>
        </div>
        <ProfileForm
          initialValues={profileToEditorValues(profile, user.email ?? "")}
          nextPath={nextPath}
          mode="edit"
        />
      </main>
    </div>
  );
}
