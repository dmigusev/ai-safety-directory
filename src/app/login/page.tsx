import type { Metadata } from "next";
import Link from "next/link";

import { AccountBenefits } from "@/components/account-benefits";
import { LoginForm } from "@/components/login-form";
import { Card, CardContent } from "@/components/ui/card";
import { safeNextPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Join or sign in | AI Safety Project Directory",
  description: "Join or sign in to the AI Safety Project Directory.",
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next, "/dashboard");
  const initialError = firstValue(params.error);

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/25 px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 block text-center text-sm font-semibold tracking-tight"
        >
          AI Safety Project Directory
        </Link>
        <Card className="py-7">
          <CardContent className="px-7">
            <LoginForm
              nextPath={nextPath}
              initialError={initialError}
              googleEnabled={
                process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === "true"
              }
            />
            <section className="mt-7 border-t pt-6" aria-labelledby="account-benefits-heading">
              <h2 id="account-benefits-heading" className="text-sm font-semibold">
                With a free account
              </h2>
              <AccountBenefits className="mt-3" />
            </section>
          </CardContent>
        </Card>
        <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
          By continuing, you agree to use the directory responsibly and respect
          other members’ privacy.
        </p>
      </div>
    </main>
  );
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
