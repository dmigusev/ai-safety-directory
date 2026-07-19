"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { safeNextPath } from "@/lib/navigation";
import {
  encodeSafetyInterests,
  type ProfileLinks,
  type SaveProfileState,
} from "@/lib/profile-values";
import { createClient } from "@/lib/supabase/server";
import type { ProfileVisibility } from "@/lib/types";

const VISIBILITIES: ProfileVisibility[] = [
  "public",
  "members",
  "semi_anon",
];

export async function saveProfile(
  _previousState: SaveProfileState,
  formData: FormData,
): Promise<SaveProfileState> {
  const nextPath = safeNextPath(textValue(formData, "next"), "/profile");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);

  const displayName = textValue(formData, "display_name").trim();
  const bio = textValue(formData, "bio").trim();
  const skills = listValues(formData, "skills");
  const safetyInterests = listValues(formData, "safety_interests");
  const availabilityRaw = textValue(formData, "availability_hrs_wk").trim();
  const contactEmail = textValue(formData, "contact_email").trim();
  const visibility = textValue(formData, "visibility") as ProfileVisibility;
  const links: ProfileLinks = {
    personal_site: textValue(formData, "personal_site").trim(),
    github: textValue(formData, "github").trim(),
    linkedin: textValue(formData, "linkedin").trim(),
    other: textValue(formData, "other").trim(),
  };

  const fieldErrors: SaveProfileState["fieldErrors"] = {};

  if (!displayName) fieldErrors.displayName = "Enter a display name.";
  else if (displayName.length > 100) {
    fieldErrors.displayName = "Keep your display name to 100 characters.";
  }

  if (bio.length > 500) fieldErrors.bio = "Keep your bio to 500 characters.";
  if (skills.length > 20 || skills.some((value) => value.length > 80)) {
    fieldErrors.skills = "Choose up to 20 skills, each under 80 characters.";
  }
  if (
    safetyInterests.length > 20 ||
    safetyInterests.some((value) => value.length > 80)
  ) {
    fieldErrors.safetyInterests =
      "Choose up to 20 interests, each under 80 characters.";
  }

  const availabilityHours = availabilityRaw
    ? Number(availabilityRaw)
    : null;
  if (
    availabilityHours !== null &&
    (!Number.isInteger(availabilityHours) ||
      availabilityHours < 0 ||
      availabilityHours > 168)
  ) {
    fieldErrors.availabilityHours =
      "Enter a whole number between 0 and 168.";
  }

  if (contactEmail && !isEmail(contactEmail)) {
    fieldErrors.contactEmail = "Enter a valid email address.";
  }
  if (!VISIBILITIES.includes(visibility)) {
    fieldErrors.visibility = "Choose a profile visibility.";
  }
  if (
    [links.personal_site, links.github, links.linkedin].some(
      (value) => value && !isHttpUrl(value),
    )
  ) {
    fieldErrors.links = "Links must start with http:// or https://.";
  }
  if (links.other.length > 2_000) {
    fieldErrors.links = "Keep project and link notes to 2,000 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const compactLinks = Object.fromEntries(
    Object.entries(links).filter(([, value]) => value),
  );

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      display_name: displayName,
      bio: bio || null,
      skills,
      safety_interests: encodeSafetyInterests(safetyInterests),
      availability_hrs_wk: availabilityHours,
      links: compactLinks,
      contact_email: contactEmail || null,
      visibility,
    },
    { onConflict: "id" },
  );

  if (error) {
    return {
      message:
        "We couldn’t save your profile right now. Your entries are still here—please try again.",
    };
  }

  revalidatePath("/profile");
  redirect(nextPath);
}

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function listValues(formData: FormData, key: string) {
  const seen = new Set<string>();

  return formData.getAll(key).flatMap((entry) => {
    if (typeof entry !== "string") return [];
    const value = entry.trim().replace(/\s+/g, " ");
    const normalized = value.toLocaleLowerCase();
    if (!value || seen.has(normalized)) return [];
    seen.add(normalized);
    return [value];
  });
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
