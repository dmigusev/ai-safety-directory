import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";

import { safeNextPath } from "@/lib/navigation";
import { createClient } from "@/lib/supabase/server";

const CALLBACK_ERROR =
  "We couldn’t sign you in. The link may have expired—please request a new one.";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const otpType = requestUrl.searchParams.get("type") as EmailOtpType | null;
  const nextPath = safeNextPath(
    requestUrl.searchParams.get("next"),
    "/dashboard",
  );

  if (!code && !tokenHash) return loginErrorRedirect(requestUrl, nextPath);

  const supabase = await createClient();
  // token_hash links (verifyOtp) need no PKCE cookie, so they also work when
  // opened in a different browser than the one that requested them.
  const { data, error } = tokenHash
    ? await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: otpType ?? "magiclink",
      })
    : await supabase.auth.exchangeCodeForSession(code as string);

  if (error || !data.user) return loginErrorRedirect(requestUrl, nextPath);

  const { data: profiles } = await supabase
    .from("profiles")
    .select("skills, safety_interests, bio")
    .eq("id", data.user.id)
    .limit(1)
    .returns<
      {
        skills: string[] | null;
        safety_interests: string | null;
        bio: string | null;
      }[]
    >();

  const profile = profiles?.[0];
  const isIncomplete =
    !profile ||
    ((!profile.skills || profile.skills.length === 0) &&
      !profile.safety_interests?.trim() &&
      !profile.bio?.trim());

  if (isIncomplete) {
    const onboardingUrl = new URL("/onboarding", requestUrl.origin);
    onboardingUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(onboardingUrl);
  }

  return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
}

function loginErrorRedirect(requestUrl: URL, nextPath: string) {
  const loginUrl = new URL("/login", requestUrl.origin);
  loginUrl.searchParams.set("error", CALLBACK_ERROR);
  loginUrl.searchParams.set("next", nextPath);
  return NextResponse.redirect(loginUrl);
}
