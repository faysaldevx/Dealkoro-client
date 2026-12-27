import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/site/auth-card";
import { safeNext } from "@/lib/safe-next";
import { getSessionUser } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const target = safeNext(next);
  const user = await getSessionUser().catch(() => null);
  if (user && !user.isBanned) redirect(target);
  return (
    <AuthCard title="Welcome back" text="Log in to buy, sell and follow your orders.">
      <LoginForm next={target} google={Boolean(process.env.GOOGLE_CLIENT_ID)} initialError={error ? "Google sign-in did not complete. Please try again." : undefined} />
    </AuthCard>
  );
}
