"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  COMPENSATION_TYPES,
  SAFETY_AREAS,
  STAGES,
  TIME_COMMITMENTS,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type {
  Project,
  ProjectType,
  SubmitProjectState,
} from "@/lib/types";

const PROJECT_TYPES: ProjectType[] = [
  "seeking_collaborators",
  "idea_up_for_grabs",
];

export async function submitProject(
  _previousState: SubmitProjectState,
  formData: FormData,
): Promise<SubmitProjectState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/projects/new");

  const name = textValue(formData, "name").trim();
  const summary = textValue(formData, "summary").trim();
  const description = textValue(formData, "description").trim();
  const safetyArea = textValue(formData, "safety_area");
  const projectType = textValue(formData, "project_type") as ProjectType;
  const stage = textValue(formData, "stage");
  const skillsNeeded = listValues(formData, "skills_needed");
  const timeCommitment = textValue(formData, "time_commitment");
  const rawLocation = textValue(formData, "location").trim();
  const location = rawLocation.toLocaleLowerCase() === "remote"
    ? "remote"
    : rawLocation;
  const compensation = textValue(formData, "compensation");
  const fieldErrors: SubmitProjectState["fieldErrors"] = {};

  if (!name) fieldErrors.name = "Enter a project name.";
  else if (name.length > 160) {
    fieldErrors.name = "Keep the project name to 160 characters.";
  }
  if (!summary) fieldErrors.summary = "Add a short project summary.";
  else if (summary.length > 300) {
    fieldErrors.summary = "Keep the summary to 300 characters.";
  }
  if (!description) {
    fieldErrors.description = "Describe the project and the help you need.";
  } else if (description.length > 5_000) {
    fieldErrors.description = "Keep the description to 5,000 characters.";
  }
  if (!includesValue(SAFETY_AREAS, safetyArea)) {
    fieldErrors.safetyArea = "Choose a safety area.";
  }
  if (!PROJECT_TYPES.includes(projectType)) {
    fieldErrors.projectType = "Choose a project type.";
  }
  if (!includesValue(STAGES, stage)) fieldErrors.stage = "Choose a stage.";
  if (
    skillsNeeded.length === 0 ||
    skillsNeeded.length > 12 ||
    skillsNeeded.some((skill) => skill.length > 80)
  ) {
    fieldErrors.skillsNeeded = "Choose between 1 and 12 needed skills.";
  }
  if (!includesValue(TIME_COMMITMENTS, timeCommitment)) {
    fieldErrors.timeCommitment = "Choose a time commitment.";
  }
  if (!location) fieldErrors.location = "Enter a location or Remote.";
  else if (location.length > 120) {
    fieldErrors.location = "Keep the location to 120 characters.";
  }
  if (!includesValue(COMPENSATION_TYPES, compensation)) {
    fieldErrors.compensation = "Choose a compensation type.";
  }

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const { data, error } = await supabase
    .from("projects")
    .insert({
      name,
      summary,
      description,
      safety_area: safetyArea,
      project_type: projectType,
      stage,
      skills_needed: skillsNeeded,
      time_commitment: timeCommitment,
      location,
      compensation,
      owner_id: user.id,
      source_name: "Submitted on this platform",
      verification_status: "unverified",
      last_updated: new Date().toISOString().slice(0, 10),
    })
    .select("id")
    .single<Pick<Project, "id">>();

  if (error || !data) {
    return {
      message: "We couldn’t submit this project. Please try again.",
    };
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  redirect(`/projects/${data.id}`);
}

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function listValues(formData: FormData, key: string) {
  return Array.from(
    new Set(
      formData
        .getAll(key)
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  );
}

function includesValue(values: readonly string[], value: string) {
  return values.includes(value);
}
