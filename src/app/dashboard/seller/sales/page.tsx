"use client";

import { Truck } from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterBar, FilterSelect } from "@/components/dashboard/filter-bar";
import { ItemCell } from "@/components/dashboard/order-list";
import { PageTitle } from "@/components/dashboard/page-title";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { api } from "@/lib/api";
import { formatDate, shortId, taka } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function SalesPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<Order[]>(`/orders/sales?${query}`);
  const { run } = useAction();
  return (
    <>
      <PageTitle title="My sales" text="Orders appear here once the payment is verified." />
      <FilterBar><FilterSelect name="status" label="All statuses" options={[["confirmed", "Ready to ship"], ["shipped", "Shipped"], ["delivered", "Delivered"], ["refunded", "Refunded"]]} /></FilterBar>
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Truck, title: "No sales here yet", text: "When a buyer pays for one of your listings, you will see their address here." }}
        columns={[
          { header: "Item", cell: (o) => <ItemCell title={o.listingSnapshot.title} image={o.listingSnapshot.image} sub={`${shortId(o._id)}, ${formatDate(o.createdAt)}`} /> },
          { header: "Buyer", cell: (o) => <><p className="font-semibold">{o.buyerId?.name ?? "Former member"}</p><p className="truncate text-sm text-muted">{o.buyerId?.email}</p></> },
          {
            header: "Ship to",
            cell: (o) => (
              <div className="text-sm">
                <p>{o.shippingAddress.fullName}, {o.shippingAddress.phone}</p>
                <p className="text-muted">{o.shippingAddress.address}, {o.shippingAddress.city}</p>
                {o.shippingAddress.note && <p className="text-muted">Note: {o.shippingAddress.note}</p>}
              </div>
            ),
          },
          { header: "Amount", cell: (o) => <strong className="tabular-nums">{taka(o.amount)}</strong> },
          { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} /> },
          {
            header: "Order", className: "md:text-right",
            cell: (o) => o.status === "confirmed" ? (
              <ConfirmDialog
                destructive={false} trigger={<Button size="sm">Mark as shipped</Button>}
                title="Mark as shipped?" description="The buyer is notified that the item is on its way." confirmLabel="Yes, it is shipped"
                onConfirm={() => run(o._id, () => api.patch(`/orders/${o._id}/ship`), reload)}
              />
            ) : o.status === "shipped" ? (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <StatusBadge status={o.status} />
                <ConfirmDialog
                  destructive={false} trigger={<Button size="sm" variant="outline">Mark as delivered</Button>}
                  title="Was the item delivered?" description="Confirm only once the buyer has the item. The buyer is notified." confirmLabel="Yes, it was delivered"
                  onConfirm={() => run(o._id, () => api.patch(`/orders/${o._id}/sale-delivered`), reload)}
                />
              </div>
            ) : <StatusBadge status={o.status} />,
          },
        ]}
      />
    </>
  );
}
