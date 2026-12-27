import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/feedback";
import { conditionLabel, taka } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { WishlistButton } from "./wishlist-button";

export function ListingCard({ listing, priority }: { listing: Listing; priority?: boolean }) {
  const href = `/listings/${listing._id}`;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card bg-white shadow-card">
      <div className="relative aspect-4/3 overflow-hidden bg-line/50">
        <Image
          src={listing.images[0]} alt="" fill priority={priority}
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="price-tag absolute bottom-3 left-3 text-lg">{taka(listing.price)}</span>
        {!listing.isAvailable && (
          <span className="absolute top-3 left-3 rounded-md bg-ink px-2 py-0.5 text-sm font-semibold text-white">
            {listing.status === "sold" ? "Sold" : "On hold"}
          </span>
        )}
      </div>
      <WishlistButton listingId={listing._id} className="absolute top-3 right-3 z-10" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm text-muted">
          {listing.categoryId?.name ?? "Other"}, <span className="lowercase">{conditionLabel(listing.condition)}</span>
        </p>
        <h3 className="mt-1 line-clamp-1 text-lg leading-snug font-semibold">
          <Link href={href} className="after:absolute after:inset-0">{listing.title}</Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[0.95rem] text-muted">{listing.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
            <MapPin className="size-4 shrink-0" aria-hidden /> <span className="truncate">{listing.location}</span>
          </span>
          <span className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold group-hover:border-leaf group-hover:bg-leaf group-hover:text-white" aria-hidden>
            View details
          </span>
        </div>
      </div>
    </article>
  );
}

export const ListingGrid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>
);

export const ListingGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div role="status" aria-label="Loading listings">
    <ListingGrid>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-card bg-white shadow-card">
          <Skeleton className="aspect-4/3 rounded-none" />
          <div className="grid gap-2.5 p-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-10" />
            <Skeleton className="mt-2 h-8" />
          </div>
        </div>
      ))}
    </ListingGrid>
  </div>
);
