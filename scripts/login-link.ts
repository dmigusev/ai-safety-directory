/**
 * Mint a passwordless sign-in link for any email — no email sent, no rate limit.
 * Requires SUPABASE_SERVICE_ROLE_KEY (dev/demo tool; never ship this to users).
 *
 *   npm run login-link -- someone@example.com            # local (localhost:3000)
 *   npm run login-link -- someone@example.com --prod     # production site
 *   npm run login-link -- someone@example.com --next /dashboard
 */
import { config } from "dotenv";

config({ path: ".env.local" });

const PROD_ORIGIN = "https://ai-safety-directory-lilac.vercel.app";

const args = process.argv.slice(2).filter((a) => a !== "--");
const email = args.find((a) => !a.startsWith("--"));
const nextPath = args.includes("--next")
  ? args[args.indexOf("--next") + 1]
  : "/dashboard";
const origin = args.includes("--prod") ? PROD_ORIGIN : "http://localhost:3000";

if (!email) {
  console.error("usage: npm run login-link -- <email> [--prod] [--next /path]");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

async function main() {
  const res = await fetch(`${url}/auth/v1/admin/generate_link`, {
    method: "POST",
    headers: {
      apikey: serviceKey!,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ type: "magiclink", email }),
  });

  const body = (await res.json()) as {
    hashed_token?: string;
    verification_type?: string;
    msg?: string;
    error?: string;
  };
  if (!res.ok || !body.hashed_token) {
    console.error("generate_link failed:", body.msg ?? body.error ?? res.status);
    process.exit(1);
  }

  // New users get a "signup"-type token, existing users "magiclink" — the
  // verify call fails with otp_expired if the type doesn't match.
  const otpType = body.verification_type ?? "magiclink";
  const link = `${origin}/auth/callback?token_hash=${body.hashed_token}&type=${otpType}&next=${encodeURIComponent(nextPath)}`;
  console.log(`\nSign-in link for ${email} (valid ~1h, single use):\n\n${link}\n`);
}

main();
