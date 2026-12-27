import type { Metadata } from "next";
import { PageHeader } from "@/components/site/section";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contact" };

const FAQ = [
  ["My payment went through but the order says pending", "Open the order from My orders. We check with Stripe again every time you open it. If it still says pending after a few minutes, send us the order number."],
  ["How do I get a refund?", "Open the order and choose Request refund. You can do this up to 7 days after delivery. An admin reviews each request."],
  ["How long does seller approval take?", "It depends on how many applications are waiting. You get a notification as soon as an admin has decided."],
];

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" text="Questions about an order, a listing or your seller account? Write to us." />
      <div className="container-page grid gap-12 pt-10 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />
        <section>
          <h2 className="text-2xl font-bold">Common questions</h2>
          <div className="mt-3 divide-y divide-line">
            {FAQ.map(([question, answer]) => (
              <details key={question} className="group py-4">
                <summary className="font-semibold marker:text-leaf">{question}</summary>
                <p className="mt-2 text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
