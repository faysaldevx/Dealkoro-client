import { redirect } from "next/navigation";
import { PageTitle } from "@/components/dashboard/page-title";
import { SellerApplicationPanel } from "@/components/dashboard/seller-application";
import { requireUser } from "@/lib/session";

export default async function BecomeSellerDashboardPage() {
  const user = await requireUser("/dashboard/user/become-a-seller");
  if (user.role === "seller") redirect("/dashboard/seller");
  return (
    <div className="max-w-2xl">
      <PageTitle title="Become a seller" text="Apply once. After approval you can post listings and keep buying as before." />
      <SellerApplicationPanel />
    </div>
  );
}
