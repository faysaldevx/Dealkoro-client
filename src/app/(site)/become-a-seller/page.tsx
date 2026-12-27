import type { Metadata } from "next";
import { SellerApplicationPanel } from "@/components/dashboard/seller-application";
import { PageHeader } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Become a seller" };

const STEPS = [
  ["Apply", "Tell us your business name and what you sell, and upload your NID or a business document."],
  ["Get approved", "An admin reviews your application. You get a notification either way."],
  ["List your items", "Add photos, a price and an honest description. We review each listing before it goes live."],
  ["Ship and get reviewed", "You see the order once payment is verified. Ship it, and the buyer can rate you after delivery."],
];

export default async function BecomeSellerPage() {
  const user = await getSessionUser().catch(() => null);
  const isApproved = user?.role === "seller" && user.sellerStatus === "approved";
  return (
    <>
      <PageHeader title="Sell on Bechedaw" text="Turn unused things into cash. Listing is free." />
      <div className="container-page grid gap-12 pt-10 lg:grid-cols-[1fr_1.2fr]">
        <ol className="space-y-7">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span className="price-tag h-9 shrink-0 text-lg">{i + 1}</span>
              <div><h2 className="text-xl font-semibold">{title}</h2><p className="text-muted">{text}</p></div>
            </li>
          ))}
        </ol>
        {!user ? (
          <div className="self-start rounded-card bg-white p-6 shadow-card">
            <h2 className="text-2xl font-bold">Start with an account</h2>
            <p className="mt-2 text-muted">Register as a seller, or log in and apply from your buyer account.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/register?type=seller">Register as a seller</ButtonLink>
              <ButtonLink href="/login?next=/become-a-seller" variant="outline">Log in</ButtonLink>
            </div>
          </div>
        ) : isApproved ? (
          <div className="self-start rounded-card bg-white p-6 shadow-card">
            <h2 className="text-2xl font-bold">You are an approved seller</h2>
            <p className="mt-2 text-muted">Everything is ready. Add your next listing.</p>
            <ButtonLink href="/dashboard/seller/listings/create" className="mt-5">Create a listing</ButtonLink>
          </div>
        ) : user.role === "admin" ? (
          <div className="self-start rounded-card bg-white p-6 shadow-card">
            <h2 className="text-2xl font-bold">You are signed in as an admin</h2>
            <p className="mt-2 text-muted">Admins review applications instead of submitting them.</p>
            <ButtonLink href="/dashboard/admin/sellers" className="mt-5">Review applications</ButtonLink>
          </div>
        ) : (
          <SellerApplicationPanel />
        )}
      </div>
    </>
  );
}
