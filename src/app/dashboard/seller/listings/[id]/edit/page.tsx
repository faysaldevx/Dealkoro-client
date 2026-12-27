"use client";

import { useParams } from "next/navigation";
import { ListingForm } from "@/components/dashboard/listing-form";
import { PageTitle } from "@/components/dashboard/page-title";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useApi } from "@/hooks/use-api";
import { authClient } from "@/lib/auth-client";
import type { Listing } from "@/lib/types";

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session, isPending } = authClient.useSession();
  const { data, error, loading, reload } = useApi<Listing>(`/listings/${id}`);
  if (loading || isPending) return <Skeleton className="h-[32rem] max-w-3xl" />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  if (data.sellerId?._id !== session?.user.id) return <ErrorState message="You can only edit your own listings." />;
  if (data.status === "sold") return <ErrorState message="A sold listing cannot be changed." />;
  return (
    <>
      <PageTitle title="Edit listing" />
      <ListingForm listing={data} />
    </>
  );
}
