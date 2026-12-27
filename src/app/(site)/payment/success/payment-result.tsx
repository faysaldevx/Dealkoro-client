"use client";

import { CircleAlert, CircleCheck, Clock3, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { api, ApiError, errorMessage } from "@/lib/api";
import { shortId, taka } from "@/lib/format";
import type { PaymentStatus } from "@/lib/types";

const MAX_CHECKS = 5;
const WAIT_MS = 3000;
// These will not change by asking again.
const PERMANENT = ["SESSION_NOT_FOUND", "PAYMENT_MISMATCH", "BAD_REQUEST", "NOT_FOUND", "ORDER_NOT_PAYABLE"];

type View = { status?: PaymentStatus; error?: string; canRecheck?: boolean; checking: boolean };

export function PaymentResult({ sessionId }: { sessionId: string }) {
  const [view, setView] = useState<View>({ checking: true });
  const [round, setRound] = useState(0);

  // Landing here proves nothing. The server asks Stripe, and this page only shows its answer.
  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const check = async (attempt: number) => {
      let next: View;
      try {
        const { data } = await api.post<PaymentStatus>("/payments/verify", { sessionId });
        next = { status: data, checking: !data.isFinal && attempt < MAX_CHECKS, canRecheck: !data.isFinal };
      } catch (err) {
        const permanent = err instanceof ApiError && PERMANENT.includes(err.code);
        next = { error: errorMessage(err), checking: !permanent && attempt < MAX_CHECKS, canRecheck: !permanent };
      }
      if (!active) return;
      setView(next);
      if (next.checking) timer = setTimeout(() => check(attempt + 1), WAIT_MS);
    };
    check(1);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [sessionId, round]);

  const { status, error, checking, canRecheck } = sessionId
    ? view
    : { status: undefined, error: "This link has no checkout session. Open your order to see its payment status.", checking: false, canRecheck: false };
  const isPaid = status?.paymentStatus === "paid";
  const Icon = isPaid ? CircleCheck : checking ? LoaderCircle : status?.isFinal || !canRecheck ? CircleAlert : Clock3;
  const title = isPaid ? "Payment successful"
    : checking ? "Checking your payment"
    : status?.paymentStatus === "refunded" ? "This order was refunded"
    : status?.isFinal ? "Payment not completed"
    : canRecheck ? "Payment not confirmed yet" : "We could not confirm this payment";
  const text = isPaid ? "Stripe has confirmed your payment and the seller has been notified."
    : checking ? "We are asking Stripe for the result. This usually takes a few seconds."
    : error ? error
    : status?.isFinal ? "No money was taken for this order."
    : "Stripe has not reported a completed payment. If you have paid, check again in a moment.";

  return (
    <div className="container-page max-w-xl pt-16">
      <div className="rounded-card bg-white p-8 text-center shadow-card" aria-live="polite" aria-busy={checking}>
        <Icon className={`mx-auto size-14 ${isPaid ? "text-leaf" : checking ? "animate-spin text-leaf" : "text-brick"}`} strokeWidth={1.5} aria-hidden />
        <h1 className="mt-4 text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-lg text-muted">{text}</p>
        {status && (
          <dl className="mt-6 grid gap-2.5 border-t border-line pt-5 text-left">
            {[
              ["Item", status.title], ["Order", shortId(status.orderId)], ["Amount", taka(status.amount)],
              ...(status.transactionId ? [["Transaction", status.transactionId]] : []),
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6"><dt className="text-muted">{label}</dt><dd className="text-right font-semibold break-all">{value}</dd></div>
            ))}
          </dl>
        )}
        {!checking && (
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {canRecheck && <Button onClick={() => { setView((v) => ({ ...v, checking: true })); setRound(round + 1); }}>Check again</Button>}
            {status ? <ButtonLink href={`/dashboard/user/orders/${status.orderId}`} variant={isPaid ? "primary" : "outline"}>View order</ButtonLink> : <ButtonLink href="/dashboard" variant="outline">Go to my dashboard</ButtonLink>}
            <ButtonLink href="/listings" variant="ghost">Keep browsing</ButtonLink>
          </div>
        )}
      </div>
    </div>
  );
}
