"use client";

import { Package } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { formatDate, shortId, taka } from "@/lib/format";
import type { Order } from "@/lib/types";
import { DataTable } from "./data-table";
import { FilterBar, FilterSelect } from "./filter-bar";
import { ItemCell } from "./order-list";
import { PageTitle } from "./page-title";

export const ORDER_STATUS_OPTIONS: [string, string][] = [
  ["pending", "Pending"], ["confirmed", "Confirmed"], ["shipped", "Shipped"], ["delivered", "Delivered"], ["cancelled", "Cancelled"], ["refunded", "Refunded"],
];

export function Purchases({ title }: { title: string }) {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<Order[]>(`/orders/mine?${query}`);
  return (
    <>
      <PageTitle title={title} />
      <FilterBar><FilterSelect name="status" label="All statuses" options={ORDER_STATUS_OPTIONS} /></FilterBar>
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Package, title: "No orders here", text: "Items you buy will show up in this list.", action: <ButtonLink href="/listings" variant="outline">Browse listings</ButtonLink> }}
        columns={[
          { header: "Item", cell: (o) => <ItemCell title={o.listingSnapshot.title} image={o.listingSnapshot.image} sub={`${shortId(o._id)}, ${formatDate(o.createdAt)}`} /> },
          { header: "Amount", cell: (o) => <strong className="tabular-nums">{taka(o.amount)}</strong> },
          { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} /> },
          { header: "Order", cell: (o) => <StatusBadge status={o.status} /> },
          {
            header: "Details", className: "md:text-right",
            cell: (o) => (
              <ButtonLink href={`/dashboard/user/orders/${o._id}`} variant={o.status === "delivered" && !o.isReviewed ? "accent" : "outline"} size="sm">
                {o.status === "pending" ? "Pay or cancel" : o.status === "delivered" && !o.isReviewed ? "Leave review" : "View"}
              </ButtonLink>
            ),
          },
        ]}
      />
    </>
  );
}
