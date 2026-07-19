"use client";

import {
  ClockIcon,
  ExternalLinkIcon,
  LinkIcon,
  LockKeyholeIcon,
  MailIcon,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProfileEditorValues } from "@/lib/profile-values";

type PreviewLevel = "public" | "member" | "connection";

const PREVIEW_OPTIONS: { value: PreviewLevel; label: string }[] = [
  { value: "public", label: "Public visitor" },
  { value: "member", label: "Signed-in member" },
  { value: "connection", label: "Connection" },
];

export function ProfilePreview({ profile }: { profile: ProfileEditorValues }) {
  const [previewLevel, setPreviewLevel] = useState<PreviewLevel>("public");
  const showFullProfile = canViewFullProfile(
    profile.visibility,
    previewLevel,
  );
  const showContact = previewLevel === "connection";
  const displayName =
    profile.visibility === "semi_anon" && !showFullProfile
      ? anonymizeName(profile.displayName)
      : profile.displayName || "Anonymous";

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Viewing as
          </p>
          <div
            className="flex flex-wrap gap-1 rounded-lg bg-muted/60 p-1"
            role="group"
            aria-label="Profile preview level"
          >
            {PREVIEW_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={
                  previewLevel === option.value ? "secondary" : "ghost"
                }
                aria-pressed={previewLevel === option.value}
                onClick={() => setPreviewLevel(option.value)}
                className="shadow-none"
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          {previewDescription(profile.visibility, previewLevel)}
        </p>
      </div>

      <Card className="gap-0 py-0">
        <CardHeader className="border-b px-6 py-7 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {displayName}
              </CardTitle>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge variant="outline">
                  {visibilityLabel(profile.visibility)}
                </Badge>
                {profile.availabilityHours !== null ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ClockIcon className="size-3.5" />
                    {profile.availabilityHours} hrs/week
                  </span>
                ) : null}
              </div>
            </div>
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-100 text-base font-semibold text-teal-900 dark:bg-teal-950 dark:text-teal-100">
              {profileInitials(displayName)}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 px-6 py-7 sm:px-8">
          {showFullProfile ? (
            <ProfileSection title="About">
              {profile.bio ? (
                <p className="max-w-3xl whitespace-pre-wrap leading-7 text-muted-foreground">
                  {profile.bio}
                </p>
              ) : (
                <EmptyValue />
              )}
            </ProfileSection>
          ) : (
            <div className="flex gap-3 rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
              <LockKeyholeIcon className="mt-0.5 size-4 shrink-0" />
              <p>{hiddenProfileMessage(profile.visibility, previewLevel)}</p>
            </div>
          )}

          <div className="grid gap-8 sm:grid-cols-2">
            <ProfileSection title="Skills">
              <TagList values={profile.skills} />
            </ProfileSection>
            <ProfileSection title="AI safety interests">
              <TagList values={profile.safetyInterests} />
            </ProfileSection>
          </div>

          {showFullProfile ? (
            <ProfileSection title="Projects and links">
              <ProfileLinks profile={profile} />
            </ProfileSection>
          ) : null}

          <ProfileSection title="Contact">
            {showContact ? (
              profile.contactEmail ? (
                <a
                  href={`mailto:${profile.contactEmail}`}
                  className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
                >
                  <MailIcon className="size-4" />
                  {profile.contactEmail}
                </a>
              ) : (
                <EmptyValue />
              )
            ) : (
              <div className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
                <LockKeyholeIcon className="mt-1 size-4 shrink-0" />
                Contact email is revealed only after a mutual connection.
              </div>
            )}
          </ProfileSection>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function TagList({ values }: { values: string[] }) {
  return values.length > 0 ? (
    <div className="flex flex-wrap gap-2">
      {values.map((value) => (
        <Badge key={value} variant="secondary" className="font-normal">
          {value}
        </Badge>
      ))}
    </div>
  ) : (
    <EmptyValue />
  );
}

function ProfileLinks({ profile }: { profile: ProfileEditorValues }) {
  const links = [
    { label: "Personal website", value: profile.links.personal_site },
    { label: "GitHub", value: profile.links.github },
    { label: "LinkedIn", value: profile.links.linkedin },
  ].filter((link) => isHttpUrl(link.value));

  if (links.length === 0 && !profile.links.other) return <EmptyValue />;

  return (
    <div className="space-y-3">
      {links.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.value}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4"
            >
              <LinkIcon className="size-3.5" />
              {link.label}
              <ExternalLinkIcon className="size-3" />
            </a>
          ))}
        </div>
      ) : null}
      {profile.links.other ? (
        <p className="max-w-3xl whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
          {profile.links.other}
        </p>
      ) : null}
    </div>
  );
}

function EmptyValue() {
  return <p className="text-sm text-muted-foreground">Not added yet.</p>;
}

function canViewFullProfile(
  visibility: ProfileEditorValues["visibility"],
  previewLevel: PreviewLevel,
) {
  if (previewLevel === "connection") return true;
  if (visibility === "public") return true;
  return visibility === "members" && previewLevel === "member";
}

function previewDescription(
  visibility: ProfileEditorValues["visibility"],
  previewLevel: PreviewLevel,
) {
  if (previewLevel === "connection") {
    return "Connections see your full profile and contact email.";
  }
  if (visibility === "public") {
    return "Your full profile is visible at this level; contact email remains connection-only.";
  }
  if (visibility === "members" && previewLevel === "member") {
    return "Signed-in members see your full profile; contact email remains connection-only.";
  }
  if (visibility === "semi_anon") {
    return "This viewer sees the anonymised public profile: name, skills, interests, and availability.";
  }
  return "This viewer sees your public profile fields; full details are available after signing in.";
}

function hiddenProfileMessage(
  visibility: ProfileEditorValues["visibility"],
  previewLevel: PreviewLevel,
) {
  if (visibility === "members" && previewLevel === "public") {
    return "Your bio and links are hidden from public visitors. Signed-in members can see them.";
  }
  return "Your bio and links are hidden at this visibility level. Only the anonymised public fields are shown.";
}

function visibilityLabel(visibility: ProfileEditorValues["visibility"]) {
  if (visibility === "semi_anon") return "Semi-anonymous";
  return visibility === "members" ? "Members" : "Public";
}

function anonymizeName(displayName: string) {
  const parts = displayName.trim().replace(/\s+/g, " ").split(" ");
  if (!parts[0]) return "Anonymous";
  return parts[1] ? `${parts[0]} ${parts[1][0]}.` : parts[0];
}

function profileInitials(displayName: string) {
  const initials = displayName
    .replace(".", "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase())
    .join("");
  return initials || "?";
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}
