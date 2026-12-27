"use client";

import { Package } from "lucide-react";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterBar, FilterDate, FilterSearch, FilterSelect } from "@/components/dashboard/filter-bar";
import { ItemCell } from "@/components/dashboard/order-list";
import { PageTitle } from "@/components/dashboard/page-title";
import { ORDER_STATUS_OPTIONS } from "@/components/dashboard/purchases";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useQueryParams } from "@/hooks/use-query-params";
import { api } from "@/lib/api";
import { formatDate, formatDateTime, shortId, taka } from "@/lib/format";
import type { Order, OrderDetail } from "@/lib/types";

function OrderDetails({ id, onChange }: { id: string; onChange: () => void }) {
  const { data: order, error, loading, reload } = useApi<OrderDetail>(`/orders/${id}`);
  const { run } = useAction();
  if (loading) return <Skeleton className="h-80" />;
  if (error || !order) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const resolve = (approve: boolean) => run("refund", () => api.post(`/orders/admin/${id}/refund`, { approve }), () => { reload(); onChange(); });
  const isRequested = order.refundRequest?.status === "requested";
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><ItemCell title={order.listingSnapshot.title} image={order.listingSnapshot.image} sub={shortId(order._id)} /><strong className="price-tag text-xl">{taka(order.amount)}</strong></div>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <div><dt className="text-sm text-muted">Buyer</dt><dd className="font-semibold">{order.buyerId?.name ?? "Former member"}</dd><dd className="text-sm break-all">{order.buyerId?.email}</dd></div>
        <div><dt className="text-sm text-muted">Seller</dt><dd className="font-semibold">{order.sellerId?.businessName || order.sellerId?.name || "Former seller"}</dd></div>
        <div><dt className="text-sm text-muted">Deliver to</dt><dd>{order.shippingAddress.fullName}, {order.shippingAddress.phone}<br />{order.shippingAddress.address}, {order.shippingAddress.city}</dd></div>
        <div><dt className="text-sm text-muted">Status</dt><dd className="mt-1 flex gap-1.5"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></dd></div>
        {order.payment?.transactionId && <div className="sm:col-span-2"><dt className="text-sm text-muted">Transaction</dt><dd className="text-sm break-all">{order.payment.transactionId}</dd></div>}
      </dl>
      <section>
        <h3 className="font-semibold">Timeline</h3>
        <ol className="mt-1 divide-y divide-line">{order.timeline.map((t) => <li key={`${t.status}-${t.at}`} className="flex justify-between gap-4 py-1.5"><span>{t.note || t.status}</span><time dateTime={t.at} className="shrink-0 text-sm text-muted">{formatDateTime(t.at)}</time></li>)}</ol>
      </section>
      {order.refundRequest?.status && (
        <section className="rounded-lg bg-marigold-tint p-4"><h3 className="font-semibold">Refund request <StatusBadge status={order.refundRequest.status === "approved" ? "refunded" : order.refundRequest.status} /></h3><p className="mt-1">{order.refundRequest.reason}</p></section>
      )}
      {order.paymentStatus === "paid" && (
        <div className="flex flex-wrap gap-3">
          <ConfirmDialog trigger={<Button variant="danger">Refund {taka(order.amount)}</Button>} title={`Refund ${taka(order.amount)}?`} description="Stripe returns the full amount to the buyer’s card. This cannot be undone." confirmLabel="Issue refund" onConfirm={() => resolve(true)} />
          {isRequested && <ConfirmDialog trigger={<Button variant="outline">Decline request</Button>} title="Decline this refund request?" description="The buyer is notified. You can still refund the order later." confirmLabel="Decline request" onConfirm={() => resolve(false)} />}
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  const { query } = useQueryParams();
  const { data, meta, error, loading, reload } = useApi<Order[]>(`/orders/admin/all?${query}`);
  const [viewing, setViewing] = useState<string | null>(null);
  return (
    <>
      <PageTitle title="Orders" />
      <FilterBar>
        <FilterSearch placeholder="Order number, name or email" />
        <FilterSelect name="status" label="All statuses" options={ORDER_STATUS_OPTIONS} />
        <FilterSelect name="paymentStatus" label="Any payment" options={[["unpaid", "Unpaid"], ["paid", "Paid"], ["failed", "Failed"], ["refunded", "Refunded"]]} />
        <FilterSelect name="refund" label="All orders" options={[["requested", "Refund requested"]]} />
        <FilterDate name="from" label="From" />
        <FilterDate name="to" label="To" />
      </FilterBar>
      <DataTable
        rows={data} meta={meta} error={error} loading={loading} onRetry={reload}
        empty={{ icon: Package, title: "No orders match" }}
        columns={[
          { header: "Order", cell: (o) => <ItemCell title={o.listingSnapshot.title} image={o.listingSnapshot.image} sub={`${shortId(o._id)}, ${formatDate(o.createdAt)}`} /> },
          { header: "Buyer", cell: (o) => <><p>{o.buyerId?.name ?? "Former member"}</p><p className="truncate text-sm text-muted">{o.buyerId?.email}</p></> },
          { header: "Seller", cell: (o) => o.sellerId?.businessName || o.sellerId?.name || "Former seller" },
          { header: "Amount", cell: (o) => <strong className="tabular-nums">{taka(o.amount)}</strong> },
          { header: "Status", cell: (o) => <div className="flex flex-wrap gap-1.5"><StatusBadge status={o.status} /><StatusBadge status={o.paymentStatus} />{o.refundRequest?.status === "requested" && <StatusBadge status="requested" />}</div> },
          { header: "Details", className: "md:text-right", cell: (o) => <Button size="sm" variant="outline" onClick={() => setViewing(o._id)}>View</Button> },
        ]}
      />
      <Dialog open={viewing !== null} onOpenChange={(open) => !open && setViewing(null)} title="Order details" className="max-w-2xl">
        {viewing && <OrderDetails id={viewing} onChange={reload} />}
      </Dialog>
    </>
  );
}
