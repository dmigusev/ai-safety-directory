import type { Metadata } from "next";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { WaitlistForm } from "@/components/waitlist-form";

export const metadata: Metadata = {
  title: "Join the waitlist | AI Safety Project Directory",
  description: "Join the AI Safety Project Directory early-access waitlist.",
};

export default function WaitlistPage() {
  return (
    <main className="flex min-h-screen items-start justify-center bg-muted/25 px-5 py-8 sm:items-center sm:py-12">
      <div className="w-full max-w-lg">
        <Link
          href="/"
          className="mb-6 block text-center text-sm font-semibold tracking-tight"
        >
          AI Safety Project Directory
        </Link>

        <Card className="gap-0 py-0">
          <div className="border-b px-5 py-6 text-center sm:px-7">
            <p className="text-xs font-semibold tracking-widest text-teal-700 uppercase dark:text-teal-300">
              Early access
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Want in? Join the waitlist
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Get early access when the platform opens up—and help shape what
              gets built.
            </p>
          </div>
          <CardContent className="px-5 py-6 sm:px-7">
            <WaitlistForm />
          </CardContent>
        </Card>

        <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
          No account needed. We’ll only use your email for waitlist updates.
        </p>
      </div>
    </main>
  );
}
