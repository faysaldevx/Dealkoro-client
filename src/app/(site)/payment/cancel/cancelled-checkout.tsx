"use client";

import { PaymentActions } from "@/components/dashboard/payment-actions";
import { ButtonLink } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useApi } from "@/hooks/use-api";
import { shortId, taka } from "@/lib/format";
import type { PaymentStatus } from "@/lib/types";

export function CancelledCheckout({ orderId }: { orderId: string | null }) {
  const { data, error, loading, reload } = useApi<PaymentStatus>(orderId && `/payments/orders/${orderId}/status`);
  if (orderId && loading) return <div className="container-page max-w-xl pt-16"><Skeleton className="h-72" /></div>;
  if (orderId && error) return <div className="container-page max-w-xl pt-16"><ErrorState message={error} onRetry={reload} /></div>;

  const isPaid = data?.paymentStatus === "paid";
  const isOpen = data?.canRetry;
  return (
    <div className="container-page max-w-xl pt-16">
      <div className="rounded-card bg-white p-8 text-center shadow-card">
        <h1 className="text-3xl font-bold">{isPaid ? "This order is already paid" : isOpen ? "You left the payment page" : "Checkout cancelled"}</h1>
        <p className="mt-2 text-lg text-muted">
          {isPaid ? "Stripe has confirmed your payment. There is nothing left to do."
            : isOpen ? "You have not been charged. Your order is saved, so you can finish paying or cancel it."
            : "You have not been charged."}
        </p>
        {data && <p className="mt-5 border-t border-line pt-5">{data.title}, <strong>{taka(data.amount)}</strong> <span className="text-muted">({shortId(data.orderId)})</span></p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {data && isOpen && <PaymentActions orderId={data.orderId} onCancelled={reload} />}
          {isPaid && <ButtonLink href={`/dashboard/user/orders/${data.orderId}`}>View order</ButtonLink>}
          <ButtonLink href="/listings" variant="ghost">Keep browsing</ButtonLink>
        </div>
      </div>
    </div>
  );
}
