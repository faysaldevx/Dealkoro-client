"use client";

import { Pencil, Tags, Trash2 } from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterBar, FilterSearch, FilterSelect } from "@/components/dashboard/filter-bar";
import { ItemCell } from "@/components/dashboard/order-list";
import { PageTitle } from "@/components/dashboard/page-title";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { api } from "@/lib/api";
import { taka } from "@/lib/format";
import type { SellerListing } from "@/lib/types";

export default function SellerListingsPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<SellerListing[]>(`/listings/mine?${query}`);
  const { run } = useAction();
  return (
    <>
      <PageTitle title="My listings" action={<ButtonLink href="/dashboard/seller/listings/create">Create listing</ButtonLink>} />
      <FilterBar>
        <FilterSearch placeholder="Search my listings" />
        <FilterSelect name="status" label="All statuses" options={[["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["sold", "Sold"]]} />
        <FilterSelect name="sort" label="Newest first" options={[["popular", "Most viewed"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"]]} />
      </FilterBar>
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Tags, title: "No listings here", text: "New listings are reviewed before buyers can see them." }}
        columns={[
          { header: "Listing", cell: (l) => <ItemCell title={l.title} image={l.images[0]} sub={l.categoryId?.name} href={`/listings/${l._id}`} /> },
          { header: "Price", cell: (l) => <strong className="tabular-nums">{taka(l.price)}</strong> },
          { header: "Status", cell: (l) => <StatusBadge status={l.status} /> },
          { header: "Views", cell: (l) => <span className="tabular-nums">{l.views}</span> },
          { header: "Sales", cell: (l) => <span className="tabular-nums">{l.sales.orders ? taka(l.sales.revenue) : "None"}</span> },
          {
            header: "Actions", className: "md:text-right",
            cell: (l) => l.status === "sold" ? <span className="text-sm text-muted">Completed</span> : (
              <div className="flex justify-end gap-2">
                <ButtonLink href={`/dashboard/seller/listings/${l._id}/edit`} variant="outline" size="icon" aria-label={`Edit ${l.title}`}><Pencil className="size-4" /></ButtonLink>
                <ConfirmDialog
                  trigger={<Button variant="dangerOutline" size="icon" aria-label={`Delete ${l.title}`}><Trash2 className="size-4" /></Button>}
                  title="Delete this listing?" description={`“${l.title}” will no longer be visible to buyers. This cannot be undone.`} confirmLabel="Delete listing"
                  onConfirm={() => run(l._id, () => api.delete(`/listings/${l._id}`), reload)}
                />
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
