import "server-only";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { connectDb } from "./db";
import type { Role, SellerStatus, SessionUser } from "./types";

// Skips the cookie cache, so an approval or a ban shows up on the next page load.
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const requestHeaders = await headers();
  await connectDb();
  const session = await auth.api.getSession({ headers: requestHeaders, query: { disableCookieCache: true } });
  if (!session) return null;
  const { id, name, email, image, role, sellerStatus, isBanned } = session.user;
  return {
    id,
    name,
    email,
    image: image ?? "",
    role: (role ?? "user") as Role,
    sellerStatus: (sellerStatus ?? null) as SellerStatus | null,
    isBanned: Boolean(isBanned),
  };
});

// For public pages, which must stay up even when the session lookup fails.
export const getOptionalUser = () =>
  getSessionUser().catch((err) => {
    unstable_rethrow(err);
    console.error("Session lookup failed:", err?.message);
    return null;
  });

export const getServerToken = cache(async (): Promise<string | null> => {
  if (!(await getSessionUser())) return null;
  const result = await auth.api.getToken({ headers: await headers() });
  return result?.token ?? null;
});

export async function requireUser(next: string, roles?: Role[]): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (user.isBanned) redirect("/unauthorized?reason=suspended");
  if (roles && !roles.includes(user.role)) redirect("/unauthorized");
  return user;
}
