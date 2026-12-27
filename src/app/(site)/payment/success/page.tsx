import type { Metadata } from "next";
import { PaymentResult } from "./payment-result";

export const metadata: Metadata = { title: "Payment status" };

export default async function PaymentSuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  return <PaymentResult sessionId={typeof session_id === "string" ? session_id : ""} />;
}
