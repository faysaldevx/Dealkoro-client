"use client";

import { MessagePage } from "@/components/site/message-page";
import { Button, ButtonLink } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <MessagePage tag="Oops" title="Something went wrong" text="The page could not be loaded. You are still logged in, and nothing was lost.">
      <Button onClick={reset}>Try again</Button>
      <ButtonLink href="/" variant="outline">Back to home</ButtonLink>
    </MessagePage>
  );
}
