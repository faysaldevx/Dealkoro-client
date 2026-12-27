"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useApi } from "@/hooks/use-api";
import { formatDateTime, shortId, taka } from "@/lib/format";
import type { OrderDetail } from "@/lib/types";

export default function ReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, error, loading, reload } = useApi<OrderDetail>(`/orders/${id}`);
  if (loading) return <Skeleton className="h-96" />;
  if (error || !order) return <ErrorState message={error ?? ""} onRetry={reload} />;
  if (order.paymentStatus !== "paid" || !order.payment) return <ErrorState message="Receipts are available for paid orders only." />;

  const rows = [
    ["Receipt for", order.buyerId ? `${order.buyerId.name} (${order.buyerId.email})` : "Former member"],
    ["Seller", order.sellerId?.businessName || order.sellerId?.name || "Former seller"],
    ["Order", shortId(order._id)],
    ["Paid", order.payment.paidAt ? formatDateTime(order.payment.paidAt) : ""],
    ["Method", "Card, through Stripe"],
    ["Transaction", order.payment.transactionId ?? ""],
    ["Deliver to", `${order.shippingAddress.fullName}, ${order.shippingAddress.address}, ${order.shippingAddress.city}`],
  ];
  return (
    <div className="mx-auto max-w-2xl">
      <div className="no-print mb-5 flex items-center justify-between">
        <Link href={`/dashboard/user/orders/${id}`} className="font-semibold text-leaf hover:underline">Back to order</Link>
        <Button onClick={() => window.print()}><Download className="size-4.5" aria-hidden /> Download PDF</Button>
      </div>
      <article className="rounded-card bg-white p-8 shadow-card print:shadow-none">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-5"><Logo /><h1 className="text-2xl font-bold">Receipt</h1></div>
        <dl className="mt-6 grid gap-2.5">
          {rows.map(([label, value]) => <div key={label} className="grid gap-x-4 sm:grid-cols-[8rem_1fr]"><dt className="text-muted">{label}</dt><dd className="break-words">{value}</dd></div>)}
        </dl>
        <table className="mt-7 w-full">
          <thead className="border-y border-line text-left text-sm text-muted"><tr><th className="py-2">Item</th><th className="py-2 text-right">Amount</th></tr></thead>
          <tbody><tr><td className="py-3">{order.listingSnapshot.title}</td><td className="py-3 text-right tabular-nums">{taka(order.amount)}</td></tr></tbody>
          <tfoot className="border-t-2 border-ink font-display text-xl font-bold"><tr><td className="py-3">Total paid</td><td className="py-3 text-right tabular-nums">{taka(order.amount)}</td></tr></tfoot>
        </table>
      </article>
    </div>
  );
}
