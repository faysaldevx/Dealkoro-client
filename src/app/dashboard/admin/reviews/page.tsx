"use client";

import { Star } from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterBar, FilterSelect } from "@/components/dashboard/filter-bar";
import { PageTitle } from "@/components/dashboard/page-title";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Stars } from "@/components/ui/stars";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";

export default function AdminReviewsPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<Review[]>(`/reviews/admin/all?${query}`);
  const { run } = useAction();
  return (
    <>
      <PageTitle title="Reviews" text="Remove reviews that are abusive or fraudulent." />
      <FilterBar><FilterSelect name="rating" label="Any rating" options={[["5", "5 stars"], ["4", "4 stars"], ["3", "3 stars"], ["2", "2 stars"], ["1", "1 star"]]} /></FilterBar>
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Star, title: "No reviews here" }}
        columns={[
          { header: "Review", className: "md:w-2/5", cell: (r) => <><Stars value={r.rating} /><p className="wrap-anywhere">{r.comment}</p></> },
          { header: "Buyer", cell: (r) => r.reviewerId?.name ?? "Former member" },
          { header: "Seller", cell: (r) => r.sellerId?.businessName || r.sellerId?.name || "Former seller" },
          { header: "Item", cell: (r) => r.listingId?.title ?? "Removed item" },
          { header: "Date", cell: (r) => formatDate(r.createdAt) },
          { header: "Actions", className: "md:text-right", cell: (r) => <ConfirmDialog trigger={<Button size="sm" variant="dangerOutline">Remove</Button>} title="Remove this review?" description="It is deleted for good and no longer counts toward the seller’s rating." confirmLabel="Remove review" onConfirm={() => run(r._id, () => api.delete(`/reviews/admin/${r._id}`), reload)} /> },
        ]}
      />
    </>
  );
}
