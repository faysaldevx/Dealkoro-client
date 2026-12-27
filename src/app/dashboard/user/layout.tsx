import { requireUser } from "@/lib/session";

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/dashboard/user", ["user", "seller"]);
  return children;
}
