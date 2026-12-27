import { MessagePage } from "@/components/site/message-page";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <MessagePage tag="404" title="This page has moved on" text="The listing may have been removed, or the link is wrong. There is plenty more to look at.">
      <ButtonLink href="/listings">Browse listings</ButtonLink>
      <ButtonLink href="/" variant="outline">Back to home</ButtonLink>
    </MessagePage>
  );
}
