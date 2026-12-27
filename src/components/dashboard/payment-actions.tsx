"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

// Pay for, or cancel, an order that is still waiting for payment.
export function PaymentActions({ orderId, onCancelled }: { orderId: string; onCancelled: () => void }) {
  const { busy, run } = useAction();
  return (
    <>
      <Button
        loading={busy === "retry"}
        onClick={() => run("retry", () => api.post<{ url: string }>(`/payments/orders/${orderId}/retry`), (res) => window.location.assign(res.data.url))}
      >
        Complete payment
      </Button>
      <ConfirmDialog
        trigger={<Button variant="dangerOutline">Cancel order</Button>}
        title="Cancel this order?"
        description="The item goes back on sale for everyone. You have not been charged."
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        onConfirm={() => run("cancel", () => api.post(`/orders/${orderId}/cancel`), onCancelled)}
      />
    </>
  );
}
