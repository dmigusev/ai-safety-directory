import type { ProjectType } from "@/lib/types";

export function formatProjectType(projectType: ProjectType) {
  return projectType === "idea_up_for_grabs"
    ? "Idea up for grabs"
    : "Seeking collaborators";
}

export function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatDate(value: string | null) {
  if (!value) return "Date not provided";

  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(date.valueOf())) return value;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
