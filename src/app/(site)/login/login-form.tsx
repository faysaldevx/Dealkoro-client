"use client";

import Link from "next/link";
import { useState } from "react";
import { GoogleButton } from "@/components/site/auth-card";
import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/field";
import { forgetToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export function LoginForm({ next, google, initialError }: { next: string; google: boolean; initialError?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(undefined);
    const { error: failed } = await authClient.signIn.email({ email: String(form.get("email")).trim(), password: String(form.get("password")) });
    if (failed) {
      setError(failed.message ?? "We could not log you in. Please try again.");
      setBusy(false);
      return;
    }
    forgetToken();
    // A full load makes every layout pick up the new session.
    window.location.assign(next);
  };

  return (
    <>
      <form className="grid gap-4" onSubmit={submit}>
        {error && <p role="alert" className="rounded-lg bg-brick-tint px-4 py-3 text-brick">{error}</p>}
        <Input label="Email" name="email" type="email" required autoComplete="email" />
        <PasswordInput label="Password" name="password" required autoComplete="current-password" />
        <Button type="submit" loading={busy}>Log in</Button>
      </form>
      {google && <GoogleButton next={next} />}
      <p className="mt-6 text-center text-muted">
        New here? <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-leaf hover:underline">Create an account</Link>
      </p>
    </>
  );
}
