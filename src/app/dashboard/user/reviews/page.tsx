"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { Stars } from "@/components/ui/stars";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";

export default function MyReviewsPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<Review[]>(`/reviews/mine?${query}`);
  return (
    <>
      <PageTitle title="My reviews" />
      {loading ? <Skeleton className="h-64" /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? (
        <EmptyState icon={Star} title="No reviews yet">Once an order is delivered, open it to leave a review.</EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-card bg-white shadow-card">
          {data.map((review) => (
            <li key={review._id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><Stars value={review.rating} /><span className="text-sm text-muted">{formatDate(review.createdAt)}</span></div>
              <Link href={`/dashboard/user/orders/${review.orderId}`} className="mt-1 block font-semibold hover:text-leaf hover:underline">{review.listingId?.title ?? "Removed item"}</Link>
              <p className="wrap-anywhere">{review.comment}</p>
              <p className="mt-1 text-sm text-muted">Seller: {review.sellerId?.businessName || review.sellerId?.name || "former seller"}</p>
            </li>
          ))}
        </ul>
      )}
      <Pagination meta={meta} />
    </>
  );
}
