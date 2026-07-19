"use client";

import Link from "next/link";
import { useActionState } from "react";

import { submitProject } from "@/app/projects/new/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  COMPENSATION_TYPES,
  PROFILE_SKILLS,
  SAFETY_AREAS,
  STAGES,
  TIME_COMMITMENTS,
} from "@/lib/constants";
import type { SubmitProjectState } from "@/lib/types";

const INITIAL_STATE: SubmitProjectState = {};

export function ProjectSubmissionForm() {
  const [state, formAction, isPending] = useActionState(
    submitProject,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="space-y-7">
      <FormSection
        title="Project overview"
        description="Give potential collaborators a clear, concise picture of the project."
      >
        <Field label="Project name" htmlFor="name" error={state.fieldErrors?.name}>
          <Input
            id="name"
            name="name"
            required
            maxLength={160}
            className="h-10"
            aria-invalid={Boolean(state.fieldErrors?.name)}
          />
        </Field>
        <Field
          label="Short summary"
          htmlFor="summary"
          error={state.fieldErrors?.summary}
          hint="Up to 300 characters"
        >
          <Textarea
            id="summary"
            name="summary"
            required
            maxLength={300}
            rows={3}
            aria-invalid={Boolean(state.fieldErrors?.summary)}
            placeholder="What is the project trying to accomplish?"
          />
        </Field>
        <Field
          label="Description"
          htmlFor="description"
          error={state.fieldErrors?.description}
        >
          <Textarea
            id="description"
            name="description"
            required
            maxLength={5_000}
            rows={8}
            aria-invalid={Boolean(state.fieldErrors?.description)}
            placeholder="Describe the work, current priorities, and what a collaborator could contribute."
          />
        </Field>
      </FormSection>

      <FormSection
        title="Project details"
        description="These fields help members find work that fits their interests and availability."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            id="safety_area"
            label="Safety area"
            options={SAFETY_AREAS}
            error={state.fieldErrors?.safetyArea}
          />
          <SelectField
            id="project_type"
            label="Project type"
            options={[
              { value: "seeking_collaborators", label: "Seeking collaborators" },
              { value: "idea_up_for_grabs", label: "Idea up for grabs" },
            ]}
            error={state.fieldErrors?.projectType}
          />
          <SelectField
            id="stage"
            label="Stage"
            options={STAGES}
            error={state.fieldErrors?.stage}
          />
          <SelectField
            id="time_commitment"
            label="Time commitment"
            options={TIME_COMMITMENTS}
            error={state.fieldErrors?.timeCommitment}
          />
          <Field
            label="Location"
            htmlFor="location"
            error={state.fieldErrors?.location}
          >
            <Input
              id="location"
              name="location"
              required
              maxLength={120}
              defaultValue="Remote"
              className="h-10"
              aria-invalid={Boolean(state.fieldErrors?.location)}
            />
          </Field>
          <SelectField
            id="compensation"
            label="Compensation"
            options={COMPENSATION_TYPES}
            error={state.fieldErrors?.compensation}
          />
        </div>
      </FormSection>

      <FormSection
        title="Skills needed"
        description="Select at least one skill. Members will see these on the project listing."
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {PROFILE_SKILLS.map((skill) => (
            <label
              key={skill}
              className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm hover:bg-muted/40"
            >
              <Checkbox name="skills_needed" value={skill} />
              <span>{skill}</span>
            </label>
          ))}
        </div>
        <FieldError message={state.fieldErrors?.skillsNeeded} />
      </FormSection>

      {state.message ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/dashboard"
          className="text-center text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          Cancel
        </Link>
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "Submitting…" : "Submit project"}
        </Button>
      </div>
    </form>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-5 sm:p-6">
      <div className="mb-6 border-b pb-5">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-4">
        <Label htmlFor={htmlFor}>{label}</Label>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
      <FieldError message={error} />
    </div>
  );
}

function SelectField({
  id,
  label,
  options,
  error,
}: {
  id: string;
  label: string;
  options:
    | readonly string[]
    | readonly { value: string; label: string }[];
  error?: string;
}) {
  return (
    <Field label={label} htmlFor={id} error={error}>
      <select
        id={id}
        name={id}
        required
        defaultValue=""
        aria-invalid={Boolean(error)}
        className="h-10 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
      >
        <option value="" disabled>
          Select {label.toLocaleLowerCase()}
        </option>
        {options.map((option) => {
          const value = typeof option === "string" ? option : option.value;
          const optionLabel =
            typeof option === "string" ? humanize(option) : option.label;
          return (
            <option key={value} value={value}>
              {optionLabel}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-xs text-destructive">
      {message}
    </p>
  ) : null;
}

function humanize(value: string) {
  return value
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (character) => character.toLocaleUpperCase());
}
