import {
  ArrowRightIcon,
  ClockIcon,
  MailIcon,
  PlusIcon,
  UsersIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { IntroReviewButtons } from "@/components/intro-review-buttons";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getDashboardData,
  type DashboardInterest,
} from "@/lib/collaboration";
import { formatDate } from "@/lib/format";
import type { IntroRequestStatus, MemberProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard | AI Safety Project Directory",
};

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="min-h-screen bg-muted/15">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-teal-700 uppercase dark:text-teal-300">
              Collaboration hub
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Dashboard
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
              Track introductions and mutual connections here. There are no
              email notifications yet, so check back for updates.
            </p>
          </div>
          <Link
            href="/projects/new"
            className={cn(buttonVariants({ size: "lg" }), "shrink-0")}
          >
            <PlusIcon />
            Submit a project
          </Link>
        </div>

        <div className="mt-10 space-y-12">
          <DashboardSection
            title="Your interests"
            description="Projects where you’ve expressed interest."
          >
            {data.interests.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {data.interests.map((interest) => (
                  <InterestCard key={interest.project.id} interest={interest} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No interests yet"
                description="Browse the directory and express interest in a project to start meeting collaborators."
                href="/projects"
                linkLabel="Browse projects"
              />
            )}
          </DashboardSection>

          <DashboardSection
            title="Your projects"
            description="Review people who have requested an introduction."
          >
            {data.ownedProjects.length > 0 ? (
              <div className="space-y-5">
                {data.ownedProjects.map(({ project, requests }) => (
                  <Card key={project.id} className="gap-0 py-0">
                    <CardHeader className="border-b px-5 py-5 sm:px-6">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <CardTitle className="text-lg font-semibold">
                            <Link
                              href={`/projects/${project.id}`}
                              className="hover:underline hover:underline-offset-4"
                            >
                              {project.name}
                            </Link>
                          </CardTitle>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {requests.length === 0
                              ? "No pending requests"
                              : `${requests.length} pending ${requests.length === 1 ? "request" : "requests"}`}
                          </p>
                        </div>
                        <Link
                          href={`/projects/${project.id}`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "sm" }),
                            "self-start",
                          )}
                        >
                          View project <ArrowRightIcon />
                        </Link>
                      </div>
                    </CardHeader>
                    <CardContent className="px-5 py-5 sm:px-6">
                      {requests.length > 0 ? (
                        <ul className="divide-y">
                          {requests.map((request) => (
                            <li
                              key={request.id}
                              className="py-5 first:pt-0 last:pb-0"
                            >
                              <RequesterPreview profile={request.requester} />
                              <div className="mt-4 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-xs text-muted-foreground">
                                  Requested {formatDate(request.createdAt)}
                                </p>
                                <IntroReviewButtons requestId={request.id} />
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm leading-6 text-muted-foreground">
                          New introduction requests will appear here. Check back
                          for updates.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No submitted projects"
                description="Submit a project to receive and review introduction requests from interested members."
                href="/projects/new"
                linkLabel="Submit a project"
              />
            )}
          </DashboardSection>

          <DashboardSection
            title="Connections"
            description="Contact details appear only for mutual peer connections and accepted introductions."
          >
            {data.connections.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {data.connections.map(({ contact, project }) => (
                  <Card
                    key={`${contact.connection_type}-${contact.project_id}-${contact.contact_user_id}`}
                    className="gap-3"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <CardTitle className="text-lg font-semibold">
                            {contact.display_name}
                          </CardTitle>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {contact.connection_type === "peer"
                              ? "Mutual peer connection"
                              : "Accepted introduction"}
                          </p>
                        </div>
                        <UsersIcon className="size-4 text-teal-700 dark:text-teal-300" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {contact.contact_email ? (
                        <a
                          href={`mailto:${contact.contact_email}`}
                          className="inline-flex max-w-full items-center gap-2 break-all text-sm font-medium underline underline-offset-4"
                        >
                          <MailIcon className="size-4 shrink-0" />
                          {contact.contact_email}
                        </a>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          No contact email has been added yet.
                        </p>
                      )}
                      {project ? (
                        <p className="border-t pt-3 text-xs text-muted-foreground">
                          Connected through{" "}
                          <Link
                            href={`/projects/${project.id}`}
                            className="font-medium text-foreground hover:underline hover:underline-offset-4"
                          >
                            {project.name}
                          </Link>
                        </p>
                      ) : null}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No mutual connections yet"
                description="Accepted introductions and peer connections where both people opt in will appear here."
                href="/projects"
                linkLabel="Explore projects"
              />
            )}
          </DashboardSection>
        </div>
      </main>
    </div>
  );
}

function DashboardSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${title.toLowerCase().replaceAll(" ", "-")}-heading`}>
      <div className="mb-5 border-b pb-4">
        <h2
          id={`${title.toLowerCase().replaceAll(" ", "-")}-heading`}
          className="text-xl font-semibold tracking-tight"
        >
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function InterestCard({ interest }: { interest: DashboardInterest }) {
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          <Link
            href={`/projects/${interest.project.id}`}
            className="hover:underline hover:underline-offset-4"
          >
            {interest.project.name}
          </Link>
        </CardTitle>
        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
          {interest.project.summary ?? "No project summary has been added."}
        </p>
      </CardHeader>
      <CardContent>
        <InterestStatus interest={interest} />
        <Link
          href={`/projects/${interest.project.id}`}
          className="mt-4 inline-flex items-center gap-1 text-xs font-medium hover:underline hover:underline-offset-4"
        >
          View project <ArrowRightIcon className="size-3" />
        </Link>
      </CardContent>
    </Card>
  );
}

function InterestStatus({ interest }: { interest: DashboardInterest }) {
  if (interest.project.owner_id) {
    return <IntroStatus status={interest.introStatus} />;
  }

  if (
    interest.mutualConnections === 0 &&
    interest.requestedConnections === 0
  ) {
    return (
      <p className="text-sm text-muted-foreground">
        Interested — no connection requests sent yet.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {interest.mutualConnections > 0 ? (
        <Badge variant="secondary">
          {interest.mutualConnections}{" "}
          {interest.mutualConnections === 1 ? "connection" : "connections"}
        </Badge>
      ) : null}
      {interest.requestedConnections > 0 ? (
        <Badge variant="outline">
          {interest.requestedConnections}{" "}
          {interest.requestedConnections === 1
            ? "request pending"
            : "requests pending"}
        </Badge>
      ) : null}
    </div>
  );
}

function IntroStatus({ status }: { status: IntroRequestStatus | null }) {
  if (status === "accepted") {
    return <Badge variant="secondary">Introduction accepted</Badge>;
  }
  if (status === "declined") {
    return (
      <p className="text-sm text-muted-foreground">
        An introduction isn’t available right now.
      </p>
    );
  }
  if (status === "pending") {
    return <Badge variant="outline">Introduction pending</Badge>;
  }
  return <p className="text-sm text-muted-foreground">Interest saved.</p>;
}

function RequesterPreview({ profile }: { profile: MemberProfile }) {
  const tags = [
    ...(profile.skills ?? []),
    ...(profile.safety_interests?.split("\n") ?? []),
  ]
    .map((value) => value.trim())
    .filter(Boolean)
    .slice(0, 8);

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">{profile.display_name ?? "Anonymous"}</p>
          {profile.bio ? (
            <p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {profile.bio}
            </p>
          ) : null}
        </div>
        <Badge variant="outline" className="shrink-0">
          {profile.visibility === "semi_anon"
            ? "Semi-anonymous"
            : profile.visibility === "members"
              ? "Members profile"
              : "Public profile"}
        </Badge>
      </div>
      {tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}
      {profile.availability_hrs_wk !== null ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <ClockIcon className="size-3.5" />
          {profile.availability_hrs_wk} hrs/week available
        </p>
      ) : null}
    </div>
  );
}

function EmptyState({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="rounded-xl border border-dashed bg-card px-6 py-9 text-center">
      <h3 className="font-semibold">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      <Link
        href={href}
        className={cn(buttonVariants({ variant: "outline" }), "mt-4")}
      >
        {linkLabel}
      </Link>
    </div>
  );
}
