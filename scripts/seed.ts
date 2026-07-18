import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

interface ProjectSeed {
  name: string;
  summary: string;
  description: string;
  tags: string[];
  safety_area: string;
  project_type: "seeking_collaborators" | "idea_up_for_grabs";
  stage: string;
  skills_needed: string[];
  time_commitment: string | null;
  location: string;
  compensation: string | null;
  source_url: string;
  source_name: string;
  suggested_by: string;
  owner_id: null;
  verification_status: "unverified";
  last_updated: string;
}

config({ path: resolve(process.cwd(), ".env.local") });

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.",
    );
  }

  const seedPath = resolve(process.cwd(), "seed/projects.json");
  const projects = JSON.parse(
    await readFile(seedPath, "utf8"),
  ) as ProjectSeed[];
  const sourceNames = [...new Set(projects.map((project) => project.source_name))];

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: existingRows, error: existingRowsError } = await supabase
    .from("projects")
    .select("name, source_name")
    .in("source_name", sourceNames);

  if (existingRowsError) {
    throw new Error(`Could not inspect existing projects: ${existingRowsError.message}`);
  }

  const existingKeys = new Set(
    existingRows.map((project) => `${project.name}\u0000${project.source_name}`),
  );
  const inserted = projects.filter(
    (project) => !existingKeys.has(`${project.name}\u0000${project.source_name}`),
  ).length;
  const updated = projects.length - inserted;

  const { data: upsertedRows, error: upsertError } = await supabase
    .from("projects")
    .upsert(projects, { onConflict: "name,source_name" })
    .select("id");

  if (upsertError) {
    throw new Error(`Could not seed projects: ${upsertError.message}`);
  }

  console.log(
    `Seed complete: ${upsertedRows.length} processed (${inserted} inserted, ${updated} updated).`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
