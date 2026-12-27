"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/cn";
import { useWishlist } from "./wishlist-provider";

export function WishlistButton({ listingId, className, withLabel }: { listingId: string; className?: string; withLabel?: boolean }) {
  const { saved, toggle, enabled } = useWishlist();
  if (!enabled) return null;
  const isSaved = saved.has(listingId);
  const label = isSaved ? "Remove from wishlist" : "Save to wishlist";
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isSaved}
      onClick={() => toggle(listingId)}
      className={cn(
        "grid place-items-center bg-white hover:text-brick",
        withLabel ? "h-11 grid-flow-col gap-2 rounded-lg border border-line px-5 font-semibold" : "size-10 rounded-full shadow-card",
        className,
      )}
    >
      <Heart className={cn("size-5", isSaved && "fill-brick text-brick")} aria-hidden />
      {withLabel && (isSaved ? "Saved" : "Save")}
    </button>
  );
}
