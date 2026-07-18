import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const placeholderUrl = "https://placeholder.supabase.co";
const placeholderKey = "placeholder-key";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? placeholderUrl,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? placeholderKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // This validates the token and refreshes it when necessary. Keep this call
  // immediately after client creation so Server Components receive the update.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
