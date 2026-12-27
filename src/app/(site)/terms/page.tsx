import type { Metadata } from "next";
import { PageHeader } from "@/components/site/section";

export const metadata: Metadata = { title: "Terms" };

const TERMS = [
  ["This is a student project", "Bechedaw.com was built for coursework. Payments run in Stripe test mode, and no real goods or money change hands."],
  ["Accounts", "Give accurate details and keep your password private. We may suspend accounts that mislead others or break these terms."],
  ["Selling", "List only items you own and can hand over. Describe defects honestly. Stolen, counterfeit and illegal goods are not allowed. Every listing is reviewed, and we may reject or remove one."],
  ["Buying and payment", "Prices are in Bangladeshi taka. An item is held for you while you pay. The order is confirmed once Stripe reports the payment as complete."],
  ["Delivery and refunds", "The seller ships the item and you mark it delivered. You can request a refund up to 7 days after delivery. An admin reviews each request."],
  ["Reviews", "Reviews must describe your own order. We remove abusive or fraudulent reviews."],
  ["Your data", "We store your profile, orders and messages to run the service. Seller documents are visible to admins only. Card details go directly to Stripe and never reach our servers. Messages to the assistant are processed by Google Gemini, so do not share private information there."],
];

export default function TermsPage() {
  return (
    <>
      <PageHeader title="Terms of use" text="The short version of how Bechedaw works and what we expect from each other." />
      <div className="container-page max-w-3xl space-y-8 pt-10">
        {TERMS.map(([title, text]) => (
          <section key={title}>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="mt-1 text-lg text-muted">{text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
