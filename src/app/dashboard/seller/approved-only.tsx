import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

// Pending and rejected sellers are sent back to their application status.
export async function ApprovedOnly({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard/seller", ["seller"]);
  if (user.sellerStatus !== "approved") redirect("/dashboard/seller");
  return children;
}
