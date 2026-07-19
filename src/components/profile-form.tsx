"use client";

import { PlusIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { KeyboardEvent, useActionState, useState } from "react";

import { saveProfile } from "@/app/profile/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PROFILE_SKILLS, SAFETY_AREAS } from "@/lib/constants";
import {
  INITIAL_SAVE_PROFILE_STATE,
  type ProfileEditorValues,
} from "@/lib/profile-values";
import type { ProfileVisibility } from "@/lib/types";

interface ProfileFormProps {
  initialValues: ProfileEditorValues;
  nextPath: string;
  mode: "onboarding" | "edit";
}

const VISIBILITY_OPTIONS: {
  value: ProfileVisibility;
  label: string;
  description: string;
}[] = [
  {
    value: "public",
    label: "Public",
    description: "Anyone can view your full profile.",
  },
  {
    value: "members",
    label: "Members",
    description: "Signed-in members can view your full profile.",
  },
  {
    value: "semi_anon",
    label: "Semi-anonymous",
    description:
      "Others see only an anonymised profile with your first name and last initial.",
  },
];

export function ProfileForm({
  initialValues,
  nextPath,
  mode,
}: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    saveProfile,
    INITIAL_SAVE_PROFILE_STATE,
  );
  const [skills, setSkills] = useState(initialValues.skills);
  const [safetyInterests, setSafetyInterests] = useState(
    initialValues.safetyInterests,
  );

  return (
    <form action={formAction} className="space-y-7">
      <input type="hidden" name="next" value={nextPath} />
      {skills.map((skill) => (
        <input key={skill} type="hidden" name="skills" value={skill} />
      ))}
      {safetyInterests.map((interest) => (
        <input
          key={interest}
          type="hidden"
          name="safety_interests"
          value={interest}
        />
      ))}

      <FormSection
        title="About you"
        description="Help potential collaborators understand your background and what you’d like to work on."
      >
        <div className="space-y-2">
          <Label htmlFor="display_name">Display name</Label>
          <Input
            id="display_name"
            name="display_name"
            required
            maxLength={100}
            autoComplete="name"
            defaultValue={initialValues.displayName}
            aria-invalid={Boolean(state.fieldErrors?.displayName)}
            className="h-10"
          />
          <FieldError message={state.fieldErrors?.displayName} />
        </div>

        <div className="space-y-2">
          <div className="flex items-end justify-between gap-4">
            <Label htmlFor="bio">Bio</Label>
            <span className="text-xs text-muted-foreground">
              Up to 500 characters
            </span>
          </div>
          <Textarea
            id="bio"
            name="bio"
            maxLength={500}
            rows={5}
            defaultValue={initialValues.bio}
            placeholder="A short introduction, your background, or the kind of collaboration you’re looking for."
            aria-invalid={Boolean(state.fieldErrors?.bio)}
            className="min-h-28"
          />
          <FieldError message={state.fieldErrors?.bio} />
        </div>
      </FormSection>

      <FormSection
        title="Skills"
        description="Select any that fit, then add your own if something is missing."
      >
        <MultiSelectField
          idPrefix="skills"
          options={PROFILE_SKILLS}
          selected={skills}
          onChange={setSkills}
          addLabel="Add another skill"
          placeholder="e.g. Mechanistic anomaly detection"
        />
        <FieldError message={state.fieldErrors?.skills} />
      </FormSection>

      <FormSection
        title="AI safety interests"
        description="Choose the areas you’re interested in exploring or contributing to."
      >
        <MultiSelectField
          idPrefix="safety-interests"
          options={SAFETY_AREAS}
          selected={safetyInterests}
          onChange={setSafetyInterests}
          addLabel="Add another interest"
          placeholder="e.g. Cooperative AI"
        />
        <FieldError message={state.fieldErrors?.safetyInterests} />
      </FormSection>

      <FormSection
        title="Projects and links"
        description="Share relevant work or places where members can learn more about you."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <LinkInput
            id="personal_site"
            label="Personal website"
            defaultValue={initialValues.links.personal_site}
            placeholder="https://example.com"
          />
          <LinkInput
            id="github"
            label="GitHub"
            defaultValue={initialValues.links.github}
            placeholder="https://github.com/you"
          />
          <LinkInput
            id="linkedin"
            label="LinkedIn"
            defaultValue={initialValues.links.linkedin}
            placeholder="https://linkedin.com/in/you"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="other">Other projects or links</Label>
          <Textarea
            id="other"
            name="other"
            rows={4}
            maxLength={2_000}
            defaultValue={initialValues.links.other}
            placeholder="List previous or current projects, papers, portfolios, or other links."
          />
        </div>
        <FieldError message={state.fieldErrors?.links} />
      </FormSection>

      <FormSection
        title="Availability and contact"
        description="Both fields are optional and can be updated whenever your circumstances change."
      >
        <div className="space-y-2">
          <Label htmlFor="availability_hrs_wk">
            Weekly availability (hours)
          </Label>
          <Input
            id="availability_hrs_wk"
            name="availability_hrs_wk"
            type="number"
            inputMode="numeric"
            min={0}
            max={168}
            step={1}
            defaultValue={initialValues.availabilityHours ?? ""}
            placeholder="e.g. 5"
            aria-invalid={Boolean(state.fieldErrors?.availabilityHours)}
            className="h-10 max-w-40"
          />
          <FieldError message={state.fieldErrors?.availabilityHours} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact_email">Contact email</Label>
          <Input
            id="contact_email"
            name="contact_email"
            type="email"
            autoComplete="email"
            maxLength={254}
            defaultValue={initialValues.contactEmail}
            aria-invalid={Boolean(state.fieldErrors?.contactEmail)}
            className="h-10"
          />
          <p className="text-xs leading-5 text-muted-foreground">
            Only revealed after a mutual connection. It can differ from your
            sign-in email.
          </p>
          <FieldError message={state.fieldErrors?.contactEmail} />
        </div>
      </FormSection>

      <FormSection
        title="Profile visibility"
        description="Choose who can see your full profile. You can preview every level from your profile page."
      >
        <fieldset className="grid gap-3">
          <legend className="sr-only">Profile visibility</legend>
          {VISIBILITY_OPTIONS.map((option) => (
            <label key={option.value} className="cursor-pointer">
              <input
                type="radio"
                name="visibility"
                value={option.value}
                defaultChecked={initialValues.visibility === option.value}
                className="peer sr-only"
              />
              <span className="flex gap-3 rounded-lg border p-4 transition-colors peer-checked:border-foreground peer-checked:bg-muted/40 peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border peer-checked:border-foreground">
                  <span className="size-2 rounded-full bg-foreground opacity-0 peer-checked:opacity-100" />
                </span>
                <span>
                  <span className="block text-sm font-medium">
                    {option.label}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                    {option.description}
                  </span>
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <FieldError message={state.fieldErrors?.visibility} />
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
        {mode === "onboarding" ? (
          <Link
            href={nextPath}
            className="text-center text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground sm:text-left"
          >
            Do this later
          </Link>
        ) : (
          <Link
            href="/profile"
            className="text-center text-sm font-medium text-muted-foreground hover:text-foreground sm:text-left"
          >
            Cancel
          </Link>
        )}
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending
            ? "Saving…"
            : mode === "onboarding"
              ? "Save and continue"
              : "Save profile"}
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

function MultiSelectField({
  idPrefix,
  options,
  selected,
  onChange,
  addLabel,
  placeholder,
}: {
  idPrefix: string;
  options: readonly string[];
  selected: string[];
  onChange: (values: string[]) => void;
  addLabel: string;
  placeholder: string;
}) {
  const [customValue, setCustomValue] = useState("");
  const [customError, setCustomError] = useState("");
  const standardOptions = new Set(options.map((option) => option.toLowerCase()));
  const customSelections = selected.filter(
    (value) => !standardOptions.has(value.toLowerCase()),
  );

  function toggle(value: string, checked: boolean) {
    if (checked) onChange(addUnique(selected, value));
    else onChange(selected.filter((item) => item !== value));
  }

  function addCustom() {
    const value = customValue.trim().replace(/\s+/g, " ");
    if (!value) return;
    if (value.length > 80) {
      setCustomError("Keep custom entries under 80 characters.");
      return;
    }
    if (selected.length >= 20) {
      setCustomError("You can add up to 20 entries.");
      return;
    }

    onChange(addUnique(selected, value));
    setCustomValue("");
    setCustomError("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    addCustom();
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
        {options.map((option, index) => {
          const id = `${idPrefix}-${index}`;
          return (
            <div key={option} className="flex items-start gap-2.5">
              <Checkbox
                id={id}
                checked={selected.includes(option)}
                onCheckedChange={(checked) => toggle(option, checked === true)}
                className="mt-0.5"
              />
              <Label htmlFor={id} className="leading-5 font-normal">
                {option}
              </Label>
            </div>
          );
        })}
      </div>

      {customSelections.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {customSelections.map((value) => (
            <span
              key={value}
              className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 py-1 pr-1.5 pl-2.5 text-xs font-medium"
            >
              {value}
              <button
                type="button"
                aria-label={`Remove ${value}`}
                className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                onClick={() => toggle(value, false)}
              >
                <XIcon className="size-3" />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <div>
        <Label htmlFor={`${idPrefix}-custom`} className="mb-2">
          {addLabel}
        </Label>
        <div className="flex gap-2">
          <Input
            id={`${idPrefix}-custom`}
            value={customValue}
            maxLength={80}
            placeholder={placeholder}
            onChange={(event) => setCustomValue(event.target.value)}
            onKeyDown={handleKeyDown}
            className="h-9"
          />
          <Button type="button" variant="outline" onClick={addCustom}>
            <PlusIcon />
            Add
          </Button>
        </div>
        <FieldError message={customError} />
      </div>
    </div>
  );
}

function LinkInput({
  id,
  label,
  defaultValue,
  placeholder,
}: {
  id: "personal_site" | "github" | "linkedin";
  label: string;
  defaultValue: string;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={id}
        type="url"
        inputMode="url"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="h-10"
      />
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="mt-2 text-xs text-destructive">
      {message}
    </p>
  ) : null;
}

function addUnique(values: string[], value: string) {
  const normalized = value.toLocaleLowerCase();
  if (values.some((item) => item.toLocaleLowerCase() === normalized)) {
    return values;
  }
  return [...values, value];
}
