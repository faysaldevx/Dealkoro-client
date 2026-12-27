import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import { Suspense } from "react";
import { ListingFilters, SortSelect } from "@/components/listing/filters";
import { ListingCard, ListingGridSkeleton } from "@/components/listing/listing-card";
import { PageHeader } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { serverGet, tryGet } from "@/lib/server-api";
import type { Category, Listing } from "@/lib/types";

export const metadata: Metadata = { title: "Browse listings" };

const ALLOWED = ["search", "category", "condition", "location", "minPrice", "maxPrice", "sort", "page"];

async function Results({ query }: { query: string }) {
  const result = await serverGet<Listing[]>(`/listings?${query}`).catch((err: Error) => err);
  if (result instanceof Error) return <ErrorState message={result.message} />;
  const { data, meta } = result;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted" role="status">{meta?.total ?? 0} {meta?.total === 1 ? "listing" : "listings"} found</p>
        <SortSelect />
      </div>
      {data.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((listing, i) => <ListingCard key={listing._id} listing={listing} priority={i < 3} />)}
        </div>
      ) : (
        <EmptyState icon={SearchX} title="Nothing matches these filters" action={<ButtonLink href="/listings" variant="outline">Clear filters</ButtonLink>}>
          Try a shorter keyword, a wider price range or another location.
        </EmptyState>
      )}
      <Pagination meta={meta} />
    </>
  );
}

export default async function ListingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = new URLSearchParams({ limit: "12" });
  for (const key of ALLOWED) {
    const value = params[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  const categories = await tryGet<Category[]>("/categories");

  return (
    <>
      <PageHeader title="Browse listings" text="Reviewed second-hand and new items from verified sellers." />
      <div className="container-page grid gap-7 pt-8 lg:grid-cols-[17rem_1fr]">
        <ListingFilters categories={categories?.data ?? []} />
        <section aria-label="Results">
          <Suspense key={query.toString()} fallback={<ListingGridSkeleton count={6} />}>
            <Results query={query.toString()} />
          </Suspense>
        </section>
      </div>
    </>
  );
}
