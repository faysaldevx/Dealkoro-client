import { requireUser } from "@/lib/session";

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/dashboard/seller", ["seller"]);
  return children;
}
