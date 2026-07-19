"use client";

import {
  CheckCircle2Icon,
  ClockIcon,
  MailIcon,
  SendIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import {
  expressInterest,
  requestPeerConnection,
  withdrawInterest,
} from "@/app/interests/actions";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProjectInterestData } from "@/lib/collaboration";
import type { CollaborationActionState } from "@/lib/types";
import { cn } from "@/lib/utils";

interface InterestPanelProps {
  projectId: string;
  projectName: string;
  ownerless: boolean;
  data: ProjectInterestData;
}

type CollaborationAction = (
  state: CollaborationActionState,
  formData: FormData,
) => Promise<CollaborationActionState>;

export function InterestPanel({
  projectId,
  projectName,
  ownerless,
  data,
}: InterestPanelProps) {
  const otherInterestCount = Math.max(0, data.interestCount - 1);

  return (
    <Card className="gap-5 py-5">
      <CardHeader className="px-5">
        <CardTitle className="text-lg font-semibold">
          {data.isInterested ? "Your interest" : "Interested in this project?"}
        </CardTitle>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <UsersIcon className="size-3.5" />
          {interestCountLabel(data.interestCount)}
        </p>
      </CardHeader>
      <CardContent className="space-y-4 px-5">
        {!data.currentUserId ? (
          <SignedOutState projectId={projectId} ownerless={ownerless} />
        ) : data.isOwner ? (
          <OwnerState />
        ) : !data.isInterested ? (
          <NotInterestedState projectId={projectId} ownerless={ownerless} />
        ) : ownerless ? (
          <PeerState
            projectId={projectId}
            projectName={projectName}
            otherInterestCount={otherInterestCount}
            data={data}
          />
        ) : (
          <IntroductionState projectId={projectId} data={data} />
        )}
      </CardContent>
    </Card>
  );
}

function SignedOutState({
  projectId,
  ownerless,
}: {
  projectId: string;
  ownerless: boolean;
}) {
  return (
    <>
      <Link
        href={`/login?next=${encodeURIComponent(`/projects/${projectId}`)}`}
        className={cn(buttonVariants({ size: "lg" }), "w-full")}
      >
        Sign in to express interest
      </Link>
      <p className="text-xs leading-5 text-muted-foreground">
        {ownerless
          ? "Expressing interest lets you meet other members interested in this project."
          : "Expressing interest sends an introduction request to the project owner."}
      </p>
    </>
  );
}

function OwnerState() {
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-muted/30 p-4">
        <p className="font-medium">You own this project.</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Review introduction requests from your dashboard.
        </p>
      </div>
      <Link
        href="/dashboard"
        className={cn(buttonVariants({ variant: "outline" }), "w-full")}
      >
        View dashboard
      </Link>
    </div>
  );
}

function NotInterestedState({
  projectId,
  ownerless,
}: {
  projectId: string;
  ownerless: boolean;
}) {
  return (
    <div className="space-y-3">
      <CollaborationForm
        action={expressInterest.bind(null, projectId)}
        label={ownerless ? "Express interest" : "Request an introduction"}
        pendingLabel="Saving…"
        className="w-full"
        size="lg"
      />
      <p className="text-xs leading-5 text-muted-foreground">
        {ownerless
          ? "You’ll see semi-anonymous profiles of other interested members and can opt into connections."
          : "The owner will review your profile before contact details are shared."}
      </p>
    </div>
  );
}

function PeerState({
  projectId,
  projectName,
  otherInterestCount,
  data,
}: {
  projectId: string;
  projectName: string;
  otherInterestCount: number;
  data: ProjectInterestData;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">
        <p className="font-medium text-teal-950 dark:text-teal-100">
          You’re interested. {otherPeopleLabel(otherInterestCount)} too.
        </p>
        <p className="mt-1 text-xs leading-5 text-teal-900/75 dark:text-teal-100/70">
          Connect with someone below. Contact details appear only after both of
          you opt in.
        </p>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Fellow-interested members</h3>
        {data.fellows.length > 0 ? (
          <ul
            className="mt-3 max-h-[32rem] space-y-3 overflow-y-auto pr-1"
            aria-label={`People interested in ${projectName}`}
          >
            {data.fellows.map((fellow) => (
              <li key={fellow.id} className="rounded-lg border p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {fellow.display_name ?? "Anonymous"}
                    </p>
                    {fellow.availability_hrs_wk !== null ? (
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <ClockIcon className="size-3" />
                        {fellow.availability_hrs_wk} hrs/week available
                      </p>
                    ) : null}
                  </div>
                  {fellow.state === "connected" ? (
                    <CheckCircle2Icon className="size-4 shrink-0 text-teal-700 dark:text-teal-300" />
                  ) : null}
                </div>

                <ProfileTags
                  values={[
                    ...(fellow.skills ?? []),
                    ...splitInterests(fellow.safety_interests),
                  ]}
                />

                <div className="mt-3 border-t pt-3">
                  {fellow.state === "connected" ? (
                    <ConnectedContact contact={fellow.contact} />
                  ) : fellow.state === "requested" ? (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <SendIcon className="size-3.5" />
                      Connection requested
                    </p>
                  ) : (
                    <CollaborationForm
                      action={requestPeerConnection.bind(
                        null,
                        projectId,
                        fellow.id,
                      )}
                      label="Connect"
                      pendingLabel="Connecting…"
                      variant="outline"
                      size="sm"
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            You’re the first interested member. Check back as others join.
          </p>
        )}
      </div>

      <WithdrawForm projectId={projectId} />
    </div>
  );
}

function IntroductionState({
  projectId,
  data,
}: {
  projectId: string;
  data: ProjectInterestData;
}) {
  return (
    <div className="space-y-4">
      {data.introStatus === "accepted" && data.ownerContact ? (
        <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">
          <p className="font-medium text-teal-950 dark:text-teal-100">
            Introduction accepted — reach out!
          </p>
          <div className="mt-3">
            <ConnectedContact contact={data.ownerContact} />
          </div>
        </div>
      ) : data.introStatus === "accepted" ? (
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="font-medium">Introduction accepted.</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            The owner has not added a contact email yet. Check back for updates.
          </p>
        </div>
      ) : data.introStatus === "declined" ? (
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="font-medium">An introduction isn’t available right now.</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Thanks for your interest in this project.
          </p>
        </div>
      ) : data.introStatus === "pending" ? (
        <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">
          <p className="font-medium text-teal-950 dark:text-teal-100">
            Introduction requested — the project owner will review your profile.
          </p>
          <p className="mt-1 text-xs leading-5 text-teal-900/75 dark:text-teal-100/70">
            Check back here or on your dashboard for updates.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm leading-6 text-muted-foreground">
            Your interest is saved. Send the introduction request to the owner.
          </p>
          <CollaborationForm
            action={expressInterest.bind(null, projectId)}
            label="Request introduction"
            pendingLabel="Requesting…"
            className="w-full"
          />
        </div>
      )}

      <WithdrawForm projectId={projectId} />
    </div>
  );
}

function ConnectedContact({
  contact,
}: {
  contact: ProjectInterestData["ownerContact"];
}) {
  if (!contact) return null;

  return (
    <div className="text-xs">
      <p className="font-medium text-teal-800 dark:text-teal-200">
        You’re connected — reach out!
      </p>
      <p className="mt-1.5 font-medium text-foreground">
        {contact.display_name}
      </p>
      {contact.contact_email ? (
        <a
          href={`mailto:${contact.contact_email}`}
          className="mt-1.5 inline-flex max-w-full items-center gap-1.5 break-all font-medium underline underline-offset-4"
        >
          <MailIcon className="size-3.5 shrink-0" />
          {contact.contact_email}
        </a>
      ) : (
        <p className="mt-1.5 text-muted-foreground">
          This member has not added a contact email yet.
        </p>
      )}
    </div>
  );
}

function ProfileTags({ values }: { values: string[] }) {
  const tags = Array.from(new Set(values.filter(Boolean))).slice(0, 5);
  if (tags.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {tags.map((value) => (
        <Badge key={value} variant="secondary" className="font-normal">
          {value}
        </Badge>
      ))}
    </div>
  );
}

function WithdrawForm({ projectId }: { projectId: string }) {
  return (
    <div className="border-t pt-3">
      <CollaborationForm
        action={withdrawInterest.bind(null, projectId)}
        label="Withdraw interest"
        pendingLabel="Withdrawing…"
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
      />
    </div>
  );
}

function CollaborationForm({
  action,
  label,
  pendingLabel,
  variant = "default",
  size = "default",
  className,
}: {
  action: CollaborationAction;
  label: string;
  pendingLabel: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const router = useRouter();

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [router, state.ok, state.revision]);

  return (
    <form action={formAction} className="space-y-2">
      <Button
        type="submit"
        variant={variant}
        size={size}
        disabled={isPending}
        className={className}
      >
        {isPending ? pendingLabel : label}
      </Button>
      {state.error ? (
        <p role="alert" className="text-xs leading-5 text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

function splitInterests(value: string | null) {
  return value?.split("\n").map((interest) => interest.trim()) ?? [];
}

function interestCountLabel(count: number) {
  if (count === 0) return "No members interested yet";
  return `${count} ${count === 1 ? "member is" : "members are"} interested`;
}

function otherPeopleLabel(count: number) {
  if (count === 0) return "No other people are";
  return `${count} other ${count === 1 ? "person is" : "people are"}`;
}
