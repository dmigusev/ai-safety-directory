import Link from "next/link";

import { AccountMenu } from "@/components/account-menu";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let displayName = user?.email?.split("@")[0] ?? "Member";

  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .limit(1)
      .returns<{ display_name: string | null }[]>();
    displayName = data?.[0]?.display_name?.trim() || displayName;
  }

  return (
    <header className="border-b bg-background/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight sm:text-base"
        >
          <span className="sm:hidden">AI Safety Directory</span>
          <span className="hidden sm:inline">AI Safety Project Directory</span>
        </Link>
        <nav className="flex items-center gap-1" aria-label="Primary navigation">
          <Link
            href="/projects"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Browse
          </Link>
          {user ? (
            <>
              <Link
                href="/projects/new"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "hidden sm:inline-flex",
                )}
              >
                Submit a project
              </Link>
              <AccountMenu
                displayName={displayName}
                email={user.email ?? "Signed-in member"}
              />
            </>
          ) : (
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
              )}
            >
              <span className="sm:hidden">Join / sign in</span>
              <span className="hidden sm:inline">Join or sign in</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
