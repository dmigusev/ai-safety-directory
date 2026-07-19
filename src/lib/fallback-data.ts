import seedProjects from "../../seed/projects.json";

import type { Project } from "@/lib/types";

type SeedProject = Omit<Project, "id" | "created_at" | "updated_at">;

// Demo-only data path: remove this module and the fallback branches in
// queries.ts once every environment has a populated Supabase projects table.
const typedSeed = seedProjects as unknown as SeedProject[];

export const FALLBACK_PROJECTS: Project[] = typedSeed.map((project, index) => ({
  ...project,
  id: `seed-${String(index + 1).padStart(3, "0")}`,
  created_at: `${project.last_updated ?? "2026-01-01"}T00:00:00.000Z`,
  updated_at: `${project.last_updated ?? "2026-01-01"}T00:00:00.000Z`,
}));

export const FALLBACK_SOURCE_NAMES = [
  ...new Set(
    FALLBACK_PROJECTS.map((project) => project.source_name).filter(
      (source): source is string => Boolean(source),
    ),
  ),
].sort((a, b) => a.localeCompare(b));

export function getFallbackProject(id: string) {
  return FALLBACK_PROJECTS.find((project) => project.id === id) ?? null;
}

export function getFallbackStats() {
  return {
    projects: FALLBACK_PROJECTS.length,
    seekingContributors: FALLBACK_PROJECTS.filter(
      (project) => project.project_type === "seeking_collaborators",
    ).length,
    ideas: FALLBACK_PROJECTS.filter(
      (project) => project.project_type === "idea_up_for_grabs",
    ).length,
    safetyAreas: new Set(
      FALLBACK_PROJECTS.map((project) => project.safety_area).filter(Boolean),
    ).size,
  };
}
