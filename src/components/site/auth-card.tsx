"use client";

import { FcGoogle } from "react-icons/fc";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function AuthCard({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="container-page grid max-w-lg pt-12">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-1 text-lg text-muted">{text}</p>
      <div className="mt-7 rounded-card bg-white p-6 shadow-card sm:p-8">{children}</div>
    </div>
  );
}

export function GoogleButton({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or</div>
      <Button
        variant="outline" className="w-full" loading={busy}
        onClick={async () => {
          setBusy(true);
          const { error } = await authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: "/login" });
          if (error) {
            toast.error(error.message ?? "Google sign-in is not available right now.");
            setBusy(false);
          }
        }}
      >
        <FcGoogle className="size-5" aria-hidden /> Continue with Google
      </Button>
    </>
  );
}
