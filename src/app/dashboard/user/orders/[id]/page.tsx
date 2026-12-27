"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { PaymentActions } from "@/components/dashboard/payment-actions";
import { Panel } from "@/components/dashboard/stats";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Textarea } from "@/components/ui/field";
import { StarInput, Stars } from "@/components/ui/stars";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { conditionLabel, formatDate, formatDateTime, shortId, taka } from "@/lib/format";
import type { OrderDetail } from "@/lib/types";

const REFUND_DAYS = 7;

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, error, loading, reload } = useApi<OrderDetail>(`/orders/${id}`);
  const { busy, run } = useAction();
  const [dialog, setDialog] = useState<"review" | "refund" | null>(null);
  const [rating, setRating] = useState(0);
  const [openedAt] = useState(() => Date.now());

  if (loading) return <Skeleton className="h-[32rem]" />;
  if (error || !order) return <ErrorState message={error ?? ""} onRetry={reload} />;

  const done = () => { setDialog(null); reload(); };
  const deliveredAt = order.timeline.findLast((t) => t.status === "delivered")?.at;
  const canRefund = order.paymentStatus === "paid" && !order.refundRequest?.status &&
    (!deliveredAt || openedAt - new Date(deliveredAt).getTime() < REFUND_DAYS * 864e5);
  const seller = order.sellerId;

  return (
    <>
      <PageTitle title={`Order ${shortId(order._id)}`} text={`Placed ${formatDate(order.createdAt)}`} action={<Link href="/dashboard/user/orders" className="font-semibold text-leaf hover:underline">All orders</Link>} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-6">
          <Panel title="Item">
            <div className="flex flex-wrap gap-4">
              <span className="relative h-28 w-37 shrink-0 overflow-hidden rounded-lg bg-line"><Image src={order.listingSnapshot.image} alt="" fill sizes="150px" className="object-cover" /></span>
              <div className="min-w-0 flex-1">
                <Link href={`/listings/${order.listingId}`} className="text-lg font-semibold hover:text-leaf hover:underline">{order.listingSnapshot.title}</Link>
                <p className="text-muted">{conditionLabel(order.listingSnapshot.condition)}, {order.listingSnapshot.location}</p>
                <p className="text-muted">Sold by {seller?.businessName || seller?.name || "a former seller"}</p>
                <p className="price-tag mt-2 text-xl">{taka(order.amount)}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-5 empty:hidden">
              {order.status === "pending" && <PaymentActions orderId={order._id} onCancelled={reload} />}
              {order.status === "shipped" && (
                <ConfirmDialog
                  destructive={false}
                  trigger={<Button>Mark as delivered</Button>}
                  title="Did the item arrive?" description="Confirm only once you have the item. This completes the order."
                  confirmLabel="Yes, I have it" cancelLabel="Not yet"
                  onConfirm={() => run("deliver", () => api.patch(`/orders/${id}/deliver`), reload)}
                />
              )}
              {order.status === "delivered" && !order.review && <Button variant="accent" onClick={() => setDialog("review")}>Leave a review</Button>}
              {order.paymentStatus === "paid" && <ButtonLink href={`/dashboard/user/orders/${id}/receipt`} variant="outline">Receipt</ButtonLink>}
              {canRefund && <Button variant="ghost" onClick={() => setDialog("refund")}>Request refund</Button>}
            </div>
          </Panel>
          {order.refundRequest?.status && (
            <Panel title="Refund request" action={<StatusBadge status={order.refundRequest.status === "approved" ? "refunded" : order.refundRequest.status} />}>
              <p className="text-muted">{order.refundRequest.reason}</p>
            </Panel>
          )}
          {order.review && <Panel title="Your review"><Stars value={order.review.rating} /><p className="mt-1">{order.review.comment}</p></Panel>}
          <Panel title="Delivery address">
            <address className="not-italic">
              <strong>{order.shippingAddress.fullName}</strong>, {order.shippingAddress.phone}<br />
              {order.shippingAddress.address}, {order.shippingAddress.city}
            </address>
            {order.shippingAddress.note && <p className="mt-2 text-muted">Note: {order.shippingAddress.note}</p>}
          </Panel>
        </div>

        <div className="grid gap-6">
          <Panel title="Payment" action={<StatusBadge status={order.paymentStatus} />}>
            <dl className="grid gap-2">
              <div className="flex justify-between gap-4"><dt className="text-muted">Amount</dt><dd className="font-semibold">{taka(order.amount)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Method</dt><dd>Card, through Stripe</dd></div>
              {order.payment?.paidAt && <div className="flex justify-between gap-4"><dt className="text-muted">Paid</dt><dd>{formatDateTime(order.payment.paidAt)}</dd></div>}
              {order.payment?.transactionId && <div><dt className="text-muted">Transaction</dt><dd className="text-sm break-all">{order.payment.transactionId}</dd></div>}
            </dl>
          </Panel>
          <Panel title="Timeline" action={<StatusBadge status={order.status} />}>
            <ol className="relative ml-3 grid gap-5 border-l-2 border-line pl-6">
              {order.timeline.map((step) => (
                <li key={`${step.status}-${step.at}`} className="relative">
                  <span className="absolute top-0.5 -left-[2.2rem] grid size-5 place-items-center rounded-full bg-leaf text-white"><Check className="size-3" strokeWidth={3} aria-hidden /></span>
                  <p className="leading-snug font-semibold">{step.note || step.status}</p>
                  <time dateTime={step.at} className="text-sm text-muted">{formatDateTime(step.at)}</time>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>

      <Dialog open={dialog === "review"} onOpenChange={(open) => !open && setDialog(null)} title="Review this order" description="You can write one review per order. It is shown on the seller’s listings.">
        <form className="grid gap-4" onSubmit={(event) => {
          event.preventDefault();
          const comment = new FormData(event.currentTarget).get("comment");
          run("review", () => api.post("/reviews", { orderId: id, rating, comment }), done);
        }}>
          <StarInput value={rating} onChange={setRating} />
          <Textarea label="Your experience" name="comment" required minLength={5} maxLength={1000} placeholder="Was the item as described? How was the seller?" />
          <Button type="submit" disabled={!rating} loading={busy === "review"}>Post review</Button>
        </form>
      </Dialog>
      <Dialog open={dialog === "refund"} onOpenChange={(open) => !open && setDialog(null)} title="Request a refund" description="An admin reviews your request. If approved, the money goes back to your card.">
        <form className="grid gap-4" onSubmit={(event) => {
          event.preventDefault();
          const reason = new FormData(event.currentTarget).get("reason");
          run("refund", () => api.post(`/orders/${id}/refund-request`, { reason }), done);
        }}>
          <Textarea label="What went wrong?" name="reason" required minLength={10} maxLength={500} />
          <Button type="submit" loading={busy === "refund"}>Send request</Button>
        </form>
      </Dialog>
    </>
  );
}
