import type { Json, Profile, ProfileVisibility } from "@/lib/types";

export interface ProfileLinks {
  personal_site: string;
  github: string;
  linkedin: string;
  other: string;
}

export interface ProfileEditorValues {
  displayName: string;
  bio: string;
  skills: string[];
  safetyInterests: string[];
  availabilityHours: number | null;
  links: ProfileLinks;
  contactEmail: string;
  visibility: ProfileVisibility;
}

export interface SaveProfileState {
  message?: string;
  fieldErrors?: Partial<
    Record<
      | "displayName"
      | "bio"
      | "skills"
      | "safetyInterests"
      | "availabilityHours"
      | "links"
      | "contactEmail"
      | "visibility",
      string
    >
  >;
}

export const INITIAL_SAVE_PROFILE_STATE: SaveProfileState = {};

export function profileToEditorValues(
  profile: Profile | null,
  authEmail: string,
): ProfileEditorValues {
  return {
    displayName: profile?.display_name?.trim() ?? "",
    bio: profile?.bio ?? "",
    skills: profile?.skills ?? [],
    safetyInterests: decodeSafetyInterests(profile?.safety_interests),
    availabilityHours: profile?.availability_hrs_wk ?? null,
    links: decodeProfileLinks(profile?.links),
    contactEmail: profile?.contact_email ?? authEmail,
    visibility: profile?.visibility ?? "semi_anon",
  };
}

export function decodeSafetyInterests(value: string | null | undefined) {
  if (!value) return [];
  return uniqueValues(value.split("\n"));
}

export function encodeSafetyInterests(values: string[]) {
  return uniqueValues(values).join("\n") || null;
}

export function decodeProfileLinks(value: Json | undefined): ProfileLinks {
  const links =
    value && typeof value === "object" && !Array.isArray(value) ? value : {};

  return {
    personal_site: stringValue(links.personal_site),
    github: stringValue(links.github),
    linkedin: stringValue(links.linkedin),
    other: stringValue(links.other),
  };
}

function stringValue(value: Json | undefined) {
  return typeof value === "string" ? value : "";
}

function uniqueValues(values: string[]) {
  const seen = new Set<string>();

  return values.flatMap((value) => {
    const cleaned = value.trim().replace(/\s+/g, " ");
    const key = cleaned.toLocaleLowerCase();
    if (!cleaned || seen.has(key)) return [];
    seen.add(key);
    return [cleaned];
  });
}
