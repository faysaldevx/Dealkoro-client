"use client";

import { ShoppingBag, Store } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { GoogleButton } from "@/components/site/auth-card";
import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/field";
import { AvatarPicker } from "@/components/ui/image-picker";
import { api, forgetToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { passwordProblem } from "@/lib/password";

const TYPES = [
  { value: "buyer", label: "Buy", hint: "Start right away", icon: ShoppingBag },
  { value: "seller", label: "Sell", hint: "Needs admin approval", icon: Store },
] as const;

export function RegisterForm({ next, google, initialType }: { next: string; google: boolean; initialType: "buyer" | "seller" }) {
  const [type, setType] = useState<"buyer" | "seller">(initialType);
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const problem = passwordProblem(password);
    setPasswordError(problem ?? "");
    if (problem) return;

    setBusy(true);
    setError("");
    const { error: failed } = await authClient.signUp.email({
      name: String(form.get("name")).trim(),
      email: String(form.get("email")).trim(),
      password,
      accountType: type,
    });
    if (failed) {
      setError(failed.message ?? "We could not create your account. Please try again.");
      setBusy(false);
      return;
    }
    forgetToken();
    if (photo) {
      // The account already exists, so a failed upload must not block sign-up.
      try {
        await api.patch("/auth/me", { profileImage: await api.uploadImage(photo) });
      } catch {
        toast.error("Your account is ready, but the photo could not be uploaded. Add it later from your profile.");
        await new Promise((resolve) => setTimeout(resolve, 1800));
      }
    }
    window.location.assign(type === "seller" ? "/dashboard/seller" : next);
  };

  return (
    <>
      <form className="grid gap-4" onSubmit={submit}>
        {error && <p role="alert" className="rounded-lg bg-brick-tint px-4 py-3 text-brick">{error}</p>}
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">I want to</legend>
          <div className="grid grid-cols-2 gap-3">
            {TYPES.map(({ value, label, hint, icon: Icon }) => (
              <label key={value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-3 has-checked:border-leaf has-checked:bg-leaf-tint has-focus-visible:outline-2 has-focus-visible:outline-leaf">
                <input type="radio" name="accountType" className="sr-only" checked={type === value} onChange={() => setType(value)} />
                <Icon className="size-6 shrink-0 text-leaf" aria-hidden />
                <span><span className="block leading-tight font-semibold">{label}</span><span className="text-sm text-muted">{hint}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <AvatarPicker file={photo} onPick={setPhoto} />
        <Input label="Full name" name="name" required minLength={2} maxLength={80} autoComplete="name" />
        <Input label="Email" name="email" type="email" required autoComplete="email" />
        <PasswordInput label="Password" name="password" required autoComplete="new-password" error={passwordError} hint="At least 6 characters, with an uppercase and a lowercase letter" />
        <Button type="submit" loading={busy}>Create account</Button>
      </form>
      {google && type === "buyer" && <GoogleButton next={next} />}
      <p className="mt-6 text-center text-muted">
        Already registered? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-leaf hover:underline">Log in</Link>
      </p>
    </>
  );
}
