import { requireUser } from "@/lib/session";

export default async function PaymentLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/dashboard");
  return children;
}
