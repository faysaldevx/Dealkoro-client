import type { Metadata } from "next";
import { PageHeader } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { tryGet } from "@/lib/server-api";
import type { Category, Listing } from "@/lib/types";

export const metadata: Metadata = { title: "About us" };

const CHECKS = [
  ["We check the seller", "Sellers send an identity or business document. It is visible to our admins only."],
  ["We check the listing", "Photos, price and description are reviewed before buyers see them. Edited listings are reviewed again."],
  ["We check the payment", "An order is confirmed only after Stripe tells our server that the full amount was paid."],
  ["Buyers check the result", "Once an order is delivered, the buyer can rate the seller. One order, one review."],
];

export default async function AboutPage() {
  const [listings, categories] = await Promise.all([tryGet<Listing[]>("/listings?limit=1"), tryGet<Category[]>("/categories")]);
  return (
    <>
      <PageHeader title="Good things deserve a second owner" text="Bechedaw is a community marketplace for buying and selling across Bangladesh." />
      <div className="container-page grid gap-12 pt-12 lg:grid-cols-2">
        <div className="max-w-prose space-y-4 text-lg">
          <p>“বেচে দাও” means “sell it off”. It is what you say when the old phone sits in a drawer, the baby cot is outgrown, or the bicycle has not left the balcony in a year.</p>
          <p>Selling online often means strangers bargaining at midnight, and buying means hoping the photos are real. We built Bechedaw to make both sides calmer: known sellers, reviewed listings and a payment you can trace.</p>
          {listings?.meta && categories && (
            <p className="font-semibold">Right now there are {listings.meta.total} live listings in {categories.data.length} categories.</p>
          )}
          <div className="flex flex-wrap gap-3 pt-3">
            <ButtonLink href="/listings">Browse listings</ButtonLink>
            <ButtonLink href="/become-a-seller" variant="outline">Become a seller</ButtonLink>
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold">How we keep it fair</h2>
          <dl className="mt-4 divide-y divide-line">
            {CHECKS.map(([title, text]) => (
              <div key={title} className="py-4">
                <dt className="font-display text-xl font-semibold">{title}</dt>
                <dd className="text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}
