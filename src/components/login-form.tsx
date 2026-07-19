"use client";

import { MailCheckIcon } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

interface LoginFormProps {
  nextPath: string;
  initialError?: string;
  googleEnabled: boolean;
}

const RESEND_COOLDOWN_SECONDS = 30;

export function LoginForm({
  nextPath,
  initialError,
  googleEnabled,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState(initialError ?? "");
  const [isSending, setIsSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setInterval(() => {
      setCooldown((remaining) => Math.max(0, remaining - 1));
    }, 1_000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  function callbackUrl() {
    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", nextPath);
    return callback.toString();
  }

  async function sendMagicLink(address: string) {
    setError("");
    setIsSending(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: address,
      options: {
        emailRedirectTo: callbackUrl(),
      },
    });

    setIsSending(false);

    if (authError) {
      setError(friendlyAuthError(authError.message, authError.status));
      return;
    }

    setSentTo(address);
    setCooldown(RESEND_COOLDOWN_SECONDS);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address) return;
    await sendMagicLink(address);
  }

  async function continueWithGoogle() {
    setError("");
    setIsSending(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl() },
    });

    if (authError) {
      setError(friendlyAuthError(authError.message, authError.status));
      setIsSending(false);
    }
  }

  if (sentTo) {
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
          <MailCheckIcon className="size-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Check your email
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            We sent a sign-in link to{" "}
            <strong className="font-medium text-foreground">{sentTo}</strong>.
            It may take a minute to arrive.
          </p>
        </div>

        {error ? <ErrorMessage message={error} /> : null}

        <div className="space-y-3">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isSending || cooldown > 0}
            onClick={() => sendMagicLink(sentTo)}
          >
            {isSending
              ? "Sending…"
              : cooldown > 0
                ? `Resend in ${cooldown}s`
                : "Resend magic link"}
          </Button>
          <button
            type="button"
            className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={() => {
              setSentTo(null);
              setCooldown(0);
              setError("");
            }}
          >
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Join or sign in
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Enter your email and we’ll send you a sign-in link. New here? The
          same link creates your account. No password needed.
        </p>
      </div>

      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            autoFocus
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10"
          />
        </div>

        {error ? <ErrorMessage message={error} /> : null}

        <Button type="submit" className="h-10 w-full" disabled={isSending}>
          {isSending ? "Sending…" : "Send magic link"}
        </Button>
      </form>

      {googleEnabled ? (
        <div className="mt-5">
          <div className="relative mb-5 text-center text-xs text-muted-foreground before:absolute before:top-1/2 before:left-0 before:w-full before:border-t">
            <span className="relative bg-card px-2">or</span>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-10 w-full"
            disabled={isSending}
            onClick={continueWithGoogle}
          >
            Continue with Google
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-left text-sm text-destructive"
    >
      {message}
    </p>
  );
}

function friendlyAuthError(message: string, status?: number) {
  if (
    status === 429 ||
    /rate.?limit|too many requests|email.*limit|after \d+ seconds/i.test(message)
  ) {
    return "You’ve requested several links recently. Please wait a minute, then try again.";
  }

  return "We couldn’t send a sign-in link. Please check the address and try again.";
}
