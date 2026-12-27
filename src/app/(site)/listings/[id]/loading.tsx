import { Skeleton } from "@/components/ui/feedback";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading listing" className="container-page grid gap-8 pt-16 lg:grid-cols-[1.5fr_1fr]">
      <Skeleton className="aspect-4/3" />
      <Skeleton className="h-96" />
    </div>
  );
}
