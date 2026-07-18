import { createBrowserClient } from "@supabase/ssr";

const placeholderUrl = "https://placeholder.supabase.co";
const placeholderKey = "placeholder-key";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? placeholderUrl,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? placeholderKey,
  );
}
