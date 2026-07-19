"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import { reviewIntroduction } from "@/app/interests/actions";
import { Button } from "@/components/ui/button";
import type { CollaborationActionState } from "@/lib/types";

export function IntroReviewButtons({ requestId }: { requestId: string }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      <ReviewForm requestId={requestId} decision="accepted" />
      <ReviewForm requestId={requestId} decision="declined" />
    </div>
  );
}

function ReviewForm({
  requestId,
  decision,
}: {
  requestId: string;
  decision: "accepted" | "declined";
}) {
  const action = reviewIntroduction.bind(null, requestId, decision);
  const [state, formAction, isPending] = useActionState<
    CollaborationActionState,
    FormData
  >(action, {});
  const router = useRouter();

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [router, state.ok, state.revision]);

  return (
    <form action={formAction} className="space-y-1.5">
      <Button
        type="submit"
        size="sm"
        variant={decision === "accepted" ? "default" : "outline"}
        disabled={isPending}
      >
        {isPending
          ? decision === "accepted"
            ? "Accepting…"
            : "Declining…"
          : decision === "accepted"
            ? "Accept"
            : "Decline"}
      </Button>
      {state.error ? (
        <p role="alert" className="max-w-56 text-xs text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
