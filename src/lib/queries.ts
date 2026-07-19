import "server-only";

import {
  FALLBACK_PROJECTS,
  getFallbackProject,
  getFallbackStats,
} from "@/lib/fallback-data";
import { createClient } from "@/lib/supabase/server";
import type { Project, ProjectType } from "@/lib/types";

export const PROJECTS_PAGE_SIZE = 30;

export type ProjectSort = "newest" | "name";
export type LocationFilter = "remote" | "other";

export interface ProjectListFilters {
  q: string;
  safetyAreas: string[];
  projectType: ProjectType | null;
  stages: string[];
  location: LocationFilter | null;
  compensation: string[];
  sort: ProjectSort;
  page: number;
}

export interface ProjectListResult {
  projects: Project[];
  total: number;
  page: number;
  pageSize: number;
  usingFallback: boolean;
  databaseUnavailable: boolean;
}

export interface ProjectStats {
  projects: number;
  ideas: number;
  safetyAreas: number;
  usingFallback: boolean;
}

export interface ProjectDetailResult {
  project: Project | null;
  usingFallback: boolean;
  databaseUnavailable: boolean;
  definitivelyMissing: boolean;
}

function hasPlaceholderEnvironment() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.toLowerCase() ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.toLowerCase() ?? "";

  return (
    !url ||
    !key ||
    url.includes("placeholder") ||
    url.includes("your-project") ||
    key.includes("placeholder") ||
    key.includes("your-anon-key")
  );
}

function localMatches(project: Project, filters: ProjectListFilters) {
  if (filters.q) {
    const haystack = [project.name, project.summary, project.description]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase();

    if (!haystack.includes(filters.q.toLocaleLowerCase())) return false;
  }

  if (
    filters.safetyAreas.length > 0 &&
    (!project.safety_area || !filters.safetyAreas.includes(project.safety_area))
  ) {
    return false;
  }

  if (filters.projectType && project.project_type !== filters.projectType) {
    return false;
  }

  if (
    filters.stages.length > 0 &&
    (!project.stage || !filters.stages.includes(project.stage))
  ) {
    return false;
  }

  if (filters.location === "remote" && project.location !== "remote") {
    return false;
  }

  if (filters.location === "other" && project.location === "remote") {
    return false;
  }

  if (
    filters.compensation.length > 0 &&
    (!project.compensation ||
      !filters.compensation.includes(project.compensation))
  ) {
    return false;
  }

  return true;
}

function listFallback(
  filters: ProjectListFilters,
  databaseUnavailable: boolean,
): ProjectListResult {
  const matches = FALLBACK_PROJECTS.filter((project) =>
    localMatches(project, filters),
  ).sort((a, b) => {
    if (filters.sort === "name") return a.name.localeCompare(b.name);

    const byDate = (b.last_updated ?? "").localeCompare(a.last_updated ?? "");
    return byDate || a.name.localeCompare(b.name);
  });

  const maxPage = Math.max(1, Math.ceil(matches.length / PROJECTS_PAGE_SIZE));
  const page = Math.min(filters.page, maxPage);
  const from = (page - 1) * PROJECTS_PAGE_SIZE;

  return {
    projects: matches.slice(from, from + PROJECTS_PAGE_SIZE),
    total: matches.length,
    page,
    pageSize: PROJECTS_PAGE_SIZE,
    usingFallback: true,
    databaseUnavailable,
  };
}

function postgrestSearchTerm(value: string) {
  return value
    .trim()
    .replace(/[\\%_(),."']/g, " ")
    .replace(/\s+/g, "%");
}

export async function listProjects(
  filters: ProjectListFilters,
): Promise<ProjectListResult> {
  if (hasPlaceholderEnvironment()) return listFallback(filters, true);

  try {
    const supabase = await createClient();
    let query = supabase.from("projects").select("*", { count: "exact" });

    const search = postgrestSearchTerm(filters.q);
    if (search) {
      const pattern = `%${search}%`;
      query = query.or(
        `name.ilike.${pattern},summary.ilike.${pattern},description.ilike.${pattern}`,
      );
    }

    if (filters.safetyAreas.length > 0) {
      query = query.in("safety_area", filters.safetyAreas);
    }
    if (filters.projectType) {
      query = query.eq("project_type", filters.projectType);
    }
    if (filters.stages.length > 0) {
      query = query.in("stage", filters.stages);
    }
    if (filters.location === "remote") {
      query = query.eq("location", "remote");
    }
    if (filters.location === "other") {
      query = query.neq("location", "remote");
    }
    if (filters.compensation.length > 0) {
      query = query.in("compensation", filters.compensation);
    }

    query =
      filters.sort === "name"
        ? query.order("name", { ascending: true })
        : query
            .order("last_updated", { ascending: false, nullsFirst: false })
            .order("name", { ascending: true });

    const from = (filters.page - 1) * PROJECTS_PAGE_SIZE;
    const { data, count, error } = await query
      .range(from, from + PROJECTS_PAGE_SIZE - 1)
      .returns<Project[]>();

    if (error) return listFallback(filters, true);
    if (data.length === 0 && hasPlaceholderEnvironment()) {
      return listFallback(filters, false);
    }

    return {
      projects: data,
      total: count ?? data.length,
      page: filters.page,
      pageSize: PROJECTS_PAGE_SIZE,
      usingFallback: false,
      databaseUnavailable: false,
    };
  } catch {
    return listFallback(filters, true);
  }
}

export async function getProjectById(id: string): Promise<ProjectDetailResult> {
  if (hasPlaceholderEnvironment()) {
    return {
      project: getFallbackProject(id),
      usingFallback: true,
      databaseUnavailable: true,
      definitivelyMissing: getFallbackProject(id) === null,
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .limit(1)
      .returns<Project[]>();

    if (error) {
      return {
        project: getFallbackProject(id),
        usingFallback: true,
        databaseUnavailable: true,
        definitivelyMissing: id.startsWith("seed-") && !getFallbackProject(id),
      };
    }

    const project = data[0] ?? null;

    return {
      project,
      usingFallback: false,
      databaseUnavailable: false,
      definitivelyMissing: project === null,
    };
  } catch {
    return {
      project: getFallbackProject(id),
      usingFallback: true,
      databaseUnavailable: true,
      definitivelyMissing: id.startsWith("seed-") && !getFallbackProject(id),
    };
  }
}

export async function getProjectStats(): Promise<ProjectStats> {
  if (hasPlaceholderEnvironment()) {
    return { ...getFallbackStats(), usingFallback: true };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("project_type, safety_area")
      .returns<Pick<Project, "project_type" | "safety_area">[]>();

    if (error || data.length === 0) {
      return { ...getFallbackStats(), usingFallback: true };
    }

    return {
      projects: data.length,
      ideas: data.filter(
        (project) => project.project_type === "idea_up_for_grabs",
      ).length,
      safetyAreas: new Set(
        data.map((project) => project.safety_area).filter(Boolean),
      ).size,
      usingFallback: false,
    };
  } catch {
    return { ...getFallbackStats(), usingFallback: true };
  }
}
