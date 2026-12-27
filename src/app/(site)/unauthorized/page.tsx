import type { Metadata } from "next";
import { MessagePage } from "@/components/site/message-page";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "No access" };

export default async function UnauthorizedPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const suspended = (await searchParams).reason === "suspended";
  return (
    <MessagePage
      tag="403"
      title={suspended ? "Your account is suspended" : "This page is not for your account"}
      text={suspended ? "An admin has suspended this account. If you think this is a mistake, write to us." : "Your account does not have access to this area. Your own dashboard has everything you can do."}
    >
      {suspended ? <ButtonLink href="/contact">Contact us</ButtonLink> : <ButtonLink href="/dashboard">Go to my dashboard</ButtonLink>}
      <ButtonLink href="/" variant="outline">Back to home</ButtonLink>
    </MessagePage>
  );
}
