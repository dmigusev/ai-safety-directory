import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const placeholderUrl = "https://placeholder.supabase.co";
const placeholderKey = "placeholder-key";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? placeholderUrl,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? placeholderKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Components cannot write cookies. The middleware refreshes
            // the browser session, so this is safe to ignore there.
          }
        },
      },
    },
  );
}
