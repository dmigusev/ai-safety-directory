import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
  COMPENSATION_TYPES,
  SAFETY_AREAS,
  STAGES,
  TIME_COMMITMENTS,
} from "../src/lib/constants";

const PROJECT_FIELDS = [
  "compensation",
  "description",
  "last_updated",
  "location",
  "name",
  "owner_id",
  "project_type",
  "safety_area",
  "skills_needed",
  "source_name",
  "source_url",
  "stage",
  "suggested_by",
  "summary",
  "tags",
  "time_commitment",
  "verification_status",
] as const;

const SAFETY_AREA_VALUES: ReadonlySet<string> = new Set(SAFETY_AREAS);
const PROJECT_TYPES = new Set(["seeking_collaborators", "idea_up_for_grabs"]);
const STAGE_VALUES: ReadonlySet<string> = new Set(STAGES);
const TIME_COMMITMENT_VALUES: ReadonlySet<string> = new Set(TIME_COMMITMENTS);
const COMPENSATION_VALUES: ReadonlySet<string> = new Set(COMPENSATION_TYPES);
const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isNonEmptyString);
}

function isHttpUrl(value: unknown): value is string {
  if (!isNonEmptyString(value)) return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function validateEntry(
  entry: unknown,
  index: number,
  errors: string[],
  seedKeys: Set<string>,
) {
  const label = `Entry ${index + 1}`;

  if (!isRecord(entry)) {
    errors.push(`${label} must be an object.`);
    return;
  }

  const actualFields = Object.keys(entry).sort();
  const expectedFields = [...PROJECT_FIELDS].sort();
  if (actualFields.join("|") !== expectedFields.join("|")) {
    errors.push(`${label} does not have exactly the projects seed fields.`);
  }

  for (const field of [
    "name",
    "summary",
    "description",
    "location",
    "source_name",
    "suggested_by",
  ]) {
    if (!isNonEmptyString(entry[field])) {
      errors.push(`${label}.${field} must be a non-empty string.`);
    }
  }

  if (!isStringArray(entry.tags) || entry.tags.length < 2 || entry.tags.length > 5) {
    errors.push(`${label}.tags must contain 2-5 non-empty strings.`);
  } else if (entry.tags.some((tag) => tag !== tag.toLowerCase())) {
    errors.push(`${label}.tags must be lowercase.`);
  }

  if (!isStringArray(entry.skills_needed)) {
    errors.push(`${label}.skills_needed must be an array of non-empty strings.`);
  }
  if (!SAFETY_AREA_VALUES.has(String(entry.safety_area))) {
    errors.push(`${label}.safety_area is not an allowed value.`);
  }
  if (!PROJECT_TYPES.has(String(entry.project_type))) {
    errors.push(`${label}.project_type violates the database check constraint.`);
  }
  if (!STAGE_VALUES.has(String(entry.stage))) {
    errors.push(`${label}.stage is not an allowed application value.`);
  }
  if (
    entry.time_commitment !== null &&
    !TIME_COMMITMENT_VALUES.has(String(entry.time_commitment))
  ) {
    errors.push(`${label}.time_commitment is not null or an allowed value.`);
  }
  if (
    entry.compensation !== null &&
    !COMPENSATION_VALUES.has(String(entry.compensation))
  ) {
    errors.push(`${label}.compensation is not null or an allowed value.`);
  }
  if (!isHttpUrl(entry.source_url)) {
    errors.push(`${label}.source_url must be a valid HTTP(S) URL.`);
  }
  if (entry.owner_id !== null) {
    errors.push(`${label}.owner_id must be null for seeded rows.`);
  }
  if (entry.verification_status !== "unverified") {
    errors.push(`${label}.verification_status must be unverified.`);
  }
  if (!isIsoDate(entry.last_updated)) {
    errors.push(`${label}.last_updated must be a real ISO date (YYYY-MM-DD).`);
  }
  if (EMAIL_PATTERN.test(JSON.stringify(entry))) {
    errors.push(`${label} contains an email address.`);
  }

  if (isNonEmptyString(entry.name) && isNonEmptyString(entry.source_name)) {
    const seedKey = `${entry.name}\u0000${entry.source_name}`;
    if (seedKeys.has(seedKey)) {
      errors.push(`${label} duplicates the (name, source_name) seed key.`);
    }
    seedKeys.add(seedKey);
  }
}

async function main() {
  const seedPath = resolve(process.cwd(), "seed/projects.json");
  const parsed: unknown = JSON.parse(await readFile(seedPath, "utf8"));
  const errors: string[] = [];

  if (!Array.isArray(parsed)) {
    throw new Error("seed/projects.json must contain a JSON array.");
  }
  if (parsed.length < 50) {
    errors.push(`Expected at least 50 entries; found ${parsed.length}.`);
  }

  const seedKeys = new Set<string>();
  parsed.forEach((entry, index) => validateEntry(entry, index, errors, seedKeys));

  const sources = new Set(
    parsed
      .filter(isRecord)
      .map((entry) => entry.source_name)
      .filter(isNonEmptyString),
  );
  if (sources.size < 3) {
    errors.push(`Expected at least 3 distinct sources; found ${sources.size}.`);
  }

  if (errors.length > 0) {
    console.error(`Seed validation failed with ${errors.length} error(s):`);
    errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
    return;
  }

  console.log(
    `Seed validation passed: ${parsed.length} projects from ${sources.size} sources.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
