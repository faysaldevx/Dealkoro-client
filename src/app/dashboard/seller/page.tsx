import { PageTitle } from "@/components/dashboard/page-title";
import { SellerApplicationPanel } from "@/components/dashboard/seller-application";
import { requireUser } from "@/lib/session";
import { SellerOverview } from "./seller-overview";

export default async function SellerDashboard() {
  const user = await requireUser("/dashboard/seller", ["seller"]);
  if (user.sellerStatus === "approved") return <SellerOverview />;
  return (
    <div className="max-w-2xl">
      <PageTitle
        title={user.sellerStatus === "rejected" ? "Your seller account is not active" : "Your seller account is waiting for approval"}
        text="You cannot create listings yet. Send us your business details and document so an admin can verify you."
      />
      <SellerApplicationPanel />
    </div>
  );
}
