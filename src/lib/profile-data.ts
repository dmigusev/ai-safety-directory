import "server-only";

import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export interface CurrentProfileData {
  user: User;
  profile: Profile | null;
}

export async function requireCurrentProfile(
  returnTo: string,
): Promise<CurrentProfileData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  }

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .limit(1)
    .returns<Profile[]>();

  return { user, profile: data?.[0] ?? null };
}
