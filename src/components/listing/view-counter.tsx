"use client";

import { useEffect } from "react";
import { api } from "@/lib/api";

// Counts one view per listing per browser session.
export function ViewCounter({ listingId }: { listingId: string }) {
  useEffect(() => {
    const key = `viewed:${listingId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    api.post(`/listings/${listingId}/view`, undefined, { auth: false }).catch(() => {});
  }, [listingId]);
  return null;
}
