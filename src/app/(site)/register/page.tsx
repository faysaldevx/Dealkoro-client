import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/site/auth-card";
import { safeNext } from "@/lib/safe-next";
import { getSessionUser } from "@/lib/session";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string; type?: string }> }) {
  const { next, type } = await searchParams;
  const target = safeNext(next);
  if (await getSessionUser().catch(() => null)) redirect(target);
  return (
    <AuthCard title="Create your account" text="It takes a minute. You can become a seller later too.">
      <RegisterForm next={target} google={Boolean(process.env.GOOGLE_CLIENT_ID)} initialType={type === "seller" ? "seller" : "buyer"} />
    </AuthCard>
  );
}
