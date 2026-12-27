"use client";

import { Heart } from "lucide-react";
import { ListingCard, ListingGridSkeleton } from "@/components/listing/listing-card";
import { useWishlist, WishlistProvider } from "@/components/listing/wishlist-provider";
import { PageTitle } from "@/components/dashboard/page-title";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { useApi } from "@/hooks/use-api";
import { authClient } from "@/lib/auth-client";
import type { Listing, SessionUser } from "@/lib/types";

function Saved() {
  const { data, error, loading, reload } = useApi<Listing[]>("/wishlist");
  const { saved, ready } = useWishlist();
  if (loading || !ready) return <ListingGridSkeleton count={4} />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const items = data.filter((listing) => saved.has(listing._id));
  if (!items.length) return <EmptyState icon={Heart} title="Nothing saved yet" action={<ButtonLink href="/listings" variant="outline">Browse listings</ButtonLink>}>Tap the heart on a listing to keep it here.</EmptyState>;
  return <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map((listing) => <ListingCard key={listing._id} listing={listing} />)}</div>;
}

export default function WishlistPage() {
  const { data } = authClient.useSession();
  return (
    <WishlistProvider user={(data?.user as unknown as SessionUser) ?? null}>
      <PageTitle title="Wishlist" />
      <Saved />
    </WishlistProvider>
  );
}
