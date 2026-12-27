"use client";

import { Package } from "lucide-react";
import Link from "next/link";
import { RecentOrders } from "@/components/dashboard/order-list";
import { PageTitle } from "@/components/dashboard/page-title";
import { Panel, Stats } from "@/components/dashboard/stats";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { Stars } from "@/components/ui/stars";
import { useApi } from "@/hooks/use-api";
import { taka } from "@/lib/format";
import type { Order, Review } from "@/lib/types";

type Overview = { totals: { totalOrders: number; totalSpent: number; wishlistCount: number }; recentOrders: Order[]; recentReviews: Review[] };

export default function BuyerDashboard() {
  const { data, error, loading, reload } = useApi<Overview>("/dashboard/user");
  if (loading) return <Skeleton className="h-96" />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  return (
    <>
      <PageTitle title="Overview" action={<ButtonLink href="/listings">Browse listings</ButtonLink>} />
      <Stats
        lead={{ label: "Total spent", value: taka(data.totals.totalSpent) }}
        items={[
          { label: "Orders", value: data.totals.totalOrders, href: "/dashboard/user/orders" },
          { label: "Wishlist", value: data.totals.wishlistCount, href: "/dashboard/user/wishlist" },
          { label: "Recent reviews", value: data.recentReviews.length, href: "/dashboard/user/reviews" },
        ]}
      />
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        {data.recentOrders.length ? (
          <Panel title="Recent orders" action={<Link href="/dashboard/user/orders" className="font-semibold text-leaf hover:underline">See all</Link>}>
            <RecentOrders orders={data.recentOrders} hrefFor={(id) => `/dashboard/user/orders/${id}`} />
          </Panel>
        ) : (
          <EmptyState icon={Package} title="No orders yet" action={<ButtonLink href="/listings" variant="outline">Find something</ButtonLink>}>Your orders and their delivery status will appear here.</EmptyState>
        )}
        <Panel title="Recent reviews">
          {data.recentReviews.length ? (
            <ul className="grid gap-4">
              {data.recentReviews.map((r) => (
                <li key={r._id}><Stars value={r.rating} /><p className="font-semibold">{r.listingId?.title ?? "Removed item"}</p><p className="line-clamp-2 text-muted">{r.comment}</p></li>
              ))}
            </ul>
          ) : <p className="text-muted">You can review an item once it has been delivered.</p>}
        </Panel>
      </div>
    </>
  );
}
