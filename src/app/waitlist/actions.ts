"use server";

import { createClient } from "@/lib/supabase/server";

const INTEREST_OPTIONS = new Set([
  "Find a project to join",
  "Find collaborators for my project",
  "Browse open problems and ideas",
  "Just curious",
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUCCESS_STATE = { status: "success" as const };

type WaitlistFormState = {
  status?: "success" | "error";
  message?: string;
  fieldErrors?: {
    email?: string;
    interest?: string;
    note?: string;
  };
};

export async function joinWaitlist(
  _previousState: WaitlistFormState,
  formData: FormData,
): Promise<WaitlistFormState> {
  const email = textValue(formData, "email").trim().toLocaleLowerCase();
  const interest = textValue(formData, "interest").trim();
  const note = textValue(formData, "note").trim();
  const fieldErrors: WaitlistFormState["fieldErrors"] = {};

  if (!email) {
    fieldErrors.email = "Enter your email address.";
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }

  if (interest && !INTEREST_OPTIONS.has(interest)) {
    fieldErrors.interest = "Choose one of the listed options.";
  }

  if (note.length > 500) {
    fieldErrors.note = "Keep your note to 500 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("waitlist_signups").insert({
      email,
      interest: interest || null,
      note: note || null,
    });

    if (!error || error.code === "23505") return SUCCESS_STATE;
  } catch {
    // The same generic state below covers thrown network errors.
  }

  return {
    status: "error",
    message: "We couldn’t add you right now. Check your connection and try again.",
  };
}

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
