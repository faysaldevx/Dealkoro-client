import type { Metadata } from "next";
import { CancelledCheckout } from "./cancelled-checkout";

export const metadata: Metadata = { title: "Checkout cancelled" };

export default async function PaymentCancelPage({ searchParams }: { searchParams: Promise<{ order_id?: string }> }) {
  const { order_id } = await searchParams;
  return <CancelledCheckout orderId={typeof order_id === "string" && /^[a-f\d]{24}$/i.test(order_id) ? order_id : null} />;
}
