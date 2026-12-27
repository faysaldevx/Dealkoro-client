"use client";

import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

export function Newsletter() {
  const { busy, run } = useAction();
  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        run("newsletter", () => api.post("/messages/newsletter", { email: new FormData(form).get("email") }, { auth: false }), () => form.reset());
      }}
    >
      <input
        name="email" type="email" required aria-label="Email address" placeholder="you@example.com"
        className="h-11 w-full min-w-0 rounded-lg border border-white/25 bg-white/10 px-3.5 text-white placeholder:text-white/60 focus:border-marigold focus:outline-none"
      />
      <Button type="submit" variant="accent" loading={busy === "newsletter"}>Subscribe</Button>
    </form>
  );
}
