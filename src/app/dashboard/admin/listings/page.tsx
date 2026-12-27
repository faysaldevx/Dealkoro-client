"use client";

import { Star, Tags, Trash2 } from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterBar, FilterSearch, FilterSelect } from "@/components/dashboard/filter-bar";
import { ItemCell } from "@/components/dashboard/order-list";
import { PageTitle } from "@/components/dashboard/page-title";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import { CONDITIONS, taka } from "@/lib/format";
import type { Category, Listing } from "@/lib/types";

export default function AdminListingsPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<Listing[]>(`/listings/admin/all?${query}`);
  const categories = useApi<Category[]>("/categories/all");
  const { busy, run } = useAction();
  const moderate = (id: string, status: "approved" | "rejected") => run(id, () => api.patch(`/listings/admin/${id}/status`, { status }), reload);

  return (
    <>
      <PageTitle title="Listings" />
      <FilterBar>
        <FilterSearch placeholder="Search listings" />
        <FilterSelect name="status" label="All statuses" options={[["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["sold", "Sold"]]} />
        <FilterSelect name="category" label="All categories" options={(categories.data ?? []).map((c) => [c._id, c.name])} />
        <FilterSelect name="condition" label="Any condition" options={CONDITIONS.map((c) => [c.value, c.label])} />
        <FilterSelect name="sort" label="Newest first" options={[["popular", "Most viewed"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"]]} />
      </FilterBar>
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Tags, title: "No listings match" }}
        columns={[
          { header: "Listing", cell: (l) => <ItemCell title={l.title} image={l.images[0]} sub={`${l.categoryId?.name ?? "No category"}, ${l.location}`} href={`/listings/${l._id}`} /> },
          { header: "Seller", cell: (l) => l.sellerId?.businessName || l.sellerId?.name || "Former seller" },
          { header: "Price", cell: (l) => <strong className="tabular-nums">{taka(l.price)}</strong> },
          { header: "Views", cell: (l) => <span className="tabular-nums">{l.views}</span> },
          { header: "Status", cell: (l) => <StatusBadge status={l.status} /> },
          {
            header: "Actions", className: "md:text-right",
            cell: (l) => l.status === "sold" ? <span className="text-sm text-muted">Completed</span> : (
              <div className="flex justify-end gap-2 max-md:flex-wrap">
                {["pending", "rejected"].includes(l.status) && <Button size="sm" loading={busy === l._id} onClick={() => moderate(l._id, "approved")}>Approve</Button>}
                {["approved", "active"].includes(l.status) && (
                  <Button
                    size="sm" variant="outline" aria-pressed={l.isFeatured}
                    onClick={() => run(l._id, () => api.patch(`/listings/admin/${l._id}/featured`, { isFeatured: !l.isFeatured }), reload)}
                  >
                    <Star className={cn("size-4", l.isFeatured && "fill-marigold text-marigold")} /> {l.isFeatured ? "Unfeature" : "Feature"}
                  </Button>
                )}
                {l.status !== "rejected" && (
                  <ConfirmDialog trigger={<Button size="sm" variant="dangerOutline">Reject</Button>} title="Reject this listing?" description="Buyers will not see it. The seller is notified and can edit it." confirmLabel="Reject listing" onConfirm={() => moderate(l._id, "rejected")} />
                )}
                <ConfirmDialog
                  trigger={<Button size="sm" variant="dangerOutline" aria-label={`Remove ${l.title}`}><Trash2 className="size-4" /></Button>}
                  title="Remove this listing?" description={`“${l.title}” is taken off the site for good and the seller is notified.`} confirmLabel="Remove listing"
                  onConfirm={() => run(l._id, () => api.delete(`/listings/admin/${l._id}`), reload)}
                />
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
