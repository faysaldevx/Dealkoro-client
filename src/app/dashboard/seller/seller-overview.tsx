"use client";

import { Truck } from "lucide-react";
import Link from "next/link";
import { MonthlyChart } from "@/components/dashboard/charts";
import { RecentOrders } from "@/components/dashboard/order-list";
import { PageTitle } from "@/components/dashboard/page-title";
import { Panel, Stats } from "@/components/dashboard/stats";
import { ButtonLink } from "@/components/ui/button";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useApi } from "@/hooks/use-api";
import { taka } from "@/lib/format";
import type { Order } from "@/lib/types";

type Overview = {
  totals: Record<"totalListings" | "activeListings" | "pendingListings" | "soldListings" | "totalViews" | "totalOrders" | "totalRevenue" | "pendingShipments", number>;
  salesTrend: { month: string; count: number; revenue: number }[];
  recentOrders: Order[];
};

export function SellerOverview() {
  const { data, error, loading, reload } = useApi<Overview>("/dashboard/seller");
  if (loading) return <Skeleton className="h-96" />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const { totals } = data;
  return (
    <>
      <PageTitle title="Overview" action={<ButtonLink href="/dashboard/seller/listings/create">Create listing</ButtonLink>} />
      {totals.pendingShipments > 0 && (
        <p className="mb-5 flex flex-wrap items-center gap-2 rounded-card bg-marigold-tint px-5 py-3.5">
          <Truck className="size-5" aria-hidden /> <strong>{totals.pendingShipments} paid {totals.pendingShipments === 1 ? "order is" : "orders are"} waiting to be shipped.</strong>
          <Link href="/dashboard/seller/sales?status=confirmed" className="font-semibold text-leaf-dark underline">Ship now</Link>
        </p>
      )}
      <Stats
        lead={{ label: "Total sales revenue", value: taka(totals.totalRevenue) }}
        items={[
          { label: "Orders received", value: totals.totalOrders, href: "/dashboard/seller/sales" },
          { label: "Pending shipments", value: totals.pendingShipments, href: "/dashboard/seller/sales?status=confirmed" },
          { label: "Total listings", value: totals.totalListings, href: "/dashboard/seller/listings" },
          { label: "Active", value: totals.activeListings, href: "/dashboard/seller/listings?status=approved" },
          { label: "Pending review", value: totals.pendingListings, href: "/dashboard/seller/listings?status=pending" },
          { label: "Sold", value: totals.soldListings, href: "/dashboard/seller/listings?status=sold" },
        ]}
      />
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Panel title="Revenue per month"><MonthlyChart data={data.salesTrend} series={[{ key: "revenue", label: "Revenue" }]} money /></Panel>
        <Panel title="Orders per month"><MonthlyChart data={data.salesTrend} series={[{ key: "count", label: "Orders" }]} /></Panel>
        <Panel title="Recent orders" className="lg:col-span-2">
          {data.recentOrders.length ? <RecentOrders orders={data.recentOrders} /> : <p className="text-muted">Paid orders for your listings will appear here.</p>}
        </Panel>
      </div>
    </>
  );
}
