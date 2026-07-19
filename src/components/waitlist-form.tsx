"use client";

import { CheckCircle2Icon } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

import { joinWaitlist } from "@/app/waitlist/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const INITIAL_STATE: Parameters<typeof joinWaitlist>[0] = {};

const INTEREST_OPTIONS = [
  "Find a project to join",
  "Find collaborators for my project",
  "Browse open problems and ideas",
  "Just curious",
];

export function WaitlistForm() {
  const [state, formAction, isPending] = useActionState(
    joinWaitlist,
    INITIAL_STATE,
  );

  if (state.status === "success") {
    return (
      <div role="status" className="px-1 py-4 text-center sm:px-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
          <CheckCircle2Icon className="size-6" aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight">
          You’re on the list
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
          Thanks for your interest. We’ll let you know when the platform opens
          up.
        </p>
        <Link
          href="/projects"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "mt-6 h-10 px-4",
          )}
        >
          Browse projects in the meantime
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="you@example.com"
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
          className="h-11"
        />
        <FieldError id="email-error" message={state.fieldErrors?.email} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="interest">What would you use it for?</Label>
          <span className="text-xs text-muted-foreground">Optional</span>
        </div>
        <select
          id="interest"
          name="interest"
          defaultValue=""
          aria-invalid={Boolean(state.fieldErrors?.interest)}
          aria-describedby={
            state.fieldErrors?.interest ? "interest-error" : undefined
          }
          className="h-11 w-full rounded-lg border border-input bg-background px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm dark:bg-input/30"
        >
          <option value="">Select an option</option>
          {INTEREST_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <FieldError
          id="interest-error"
          message={state.fieldErrors?.interest}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="note">Anything else?</Label>
          <span className="text-xs text-muted-foreground">Optional</span>
        </div>
        <Textarea
          id="note"
          name="note"
          rows={2}
          maxLength={500}
          placeholder="A quick note, idea, or question"
          aria-invalid={Boolean(state.fieldErrors?.note)}
          aria-describedby={state.fieldErrors?.note ? "note-error" : undefined}
          className="min-h-16 resize-none"
        />
        <FieldError id="note-error" message={state.fieldErrors?.note} />
      </div>

      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          {state.message}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full"
        disabled={isPending}
      >
        {isPending ? "Joining…" : "Join the waitlist"}
      </Button>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} role="alert" className="text-xs text-destructive">
      {message}
    </p>
  ) : null;
}
