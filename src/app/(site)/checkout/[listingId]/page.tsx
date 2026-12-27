import type { Metadata } from "next";
import { MessagePage } from "@/components/site/message-page";
import { ButtonLink } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/server-api";
import { requireUser } from "@/lib/session";
import type { ListingDetail } from "@/lib/types";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params;
  const user = await requireUser(`/checkout/${listingId}`, ["user", "seller"]);
  const listing = await serverGet<ListingDetail>(`/listings/${encodeURIComponent(listingId)}`).then((r) => r.data).catch((err) => {
    if (err instanceof ApiError && [400, 404].includes(err.status)) return null;
    throw err;
  });
  if (!listing || !["approved", "active"].includes(listing.status) || listing.sellerId?._id === user.id) {
    return (
      <MessagePage tag="Sorry" title="This item cannot be bought" text="It may have been sold or removed, or it is your own listing.">
        <ButtonLink href="/listings">Browse listings</ButtonLink>
      </MessagePage>
    );
  }
  return <CheckoutForm listing={listing} />;
}
