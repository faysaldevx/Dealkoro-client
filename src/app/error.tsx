"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { MessagePage } from "@/components/site/message-page";
import { Button, ButtonLink } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  // The page is fetched again as well, because a reset alone keeps the failed server result.
  const retry = () => startTransition(() => { router.refresh(); reset(); });
  return (
    <MessagePage tag="Oops" title="Something went wrong" text="The page could not be loaded. You are still logged in, and nothing was lost.">
      <Button onClick={retry}>Try again</Button>
      <ButtonLink href="/" variant="outline">Back to home</ButtonLink>
    </MessagePage>
  );
}
