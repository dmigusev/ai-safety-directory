import { LogOutIcon, PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { signOut } from "@/app/auth/actions";
import { ProfilePreview } from "@/components/profile-preview";
import { SiteHeader } from "@/components/site-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { requireCurrentProfile } from "@/lib/profile-data";
import { profileToEditorValues } from "@/lib/profile-values";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Your profile | AI Safety Project Directory",
};

export default async function ProfilePage() {
  const { user, profile } = await requireCurrentProfile("/profile");
  const previewProfile = profileToEditorValues(profile, user.email ?? "");

  return (
    <div className="min-h-screen bg-muted/15">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Your profile
            </h1>
            <p className="mt-3 leading-7 text-muted-foreground">
              Preview exactly what each type of viewer can see.
            </p>
          </div>
          <Link
            href="/profile/edit"
            className={cn(buttonVariants({ variant: "outline" }), "h-9")}
          >
            <PencilIcon />
            Edit profile
          </Link>
        </div>

        <ProfilePreview profile={previewProfile} />

        <form action={signOut} className="mt-8 border-t pt-6">
          <Button type="submit" variant="ghost" className="text-muted-foreground">
            <LogOutIcon />
            Sign out
          </Button>
        </form>
      </main>
    </div>
  );
}
