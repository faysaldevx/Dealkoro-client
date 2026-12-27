"use client";

import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

export function ContactForm() {
  const { busy, run } = useAction();
  return (
    <form
      className="grid gap-4 rounded-card bg-white p-6 shadow-card sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        run("contact", () => api.post("/messages/contact", Object.fromEntries(new FormData(form)), { auth: false }), () => form.reset());
      }}
    >
      <Input label="Your name" name="name" required minLength={2} maxLength={80} autoComplete="name" />
      <Input label="Email" name="email" type="email" required autoComplete="email" />
      <div className="sm:col-span-2"><Input label="Subject" name="subject" required minLength={3} maxLength={120} /></div>
      <div className="sm:col-span-2"><Textarea label="Message" name="message" rows={6} required minLength={10} maxLength={2000} hint="For an order problem, include the order number." /></div>
      <Button type="submit" loading={busy === "contact"} className="justify-self-start">Send message</Button>
    </form>
  );
}
