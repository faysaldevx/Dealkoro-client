"use client";

import Link from "next/link";
import { BarList, MonthlyChart } from "@/components/dashboard/charts";
import { PageTitle } from "@/components/dashboard/page-title";
import { Panel, Stats } from "@/components/dashboard/stats";
import { StatusBadge } from "@/components/ui/badge";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useApi } from "@/hooks/use-api";
import { taka } from "@/lib/format";

type Analytics = {
  totals: Record<
    "totalUsers" | "totalSellers" | "pendingSellers" | "approvedSellers" | "pendingApplications" | "totalListings" | "totalOrders" | "paidOrders" | "totalRevenue" | "refundRequests",
    number
  >;
  listingStatus: { status: string; count: number }[];
  listingTrend: { month: string; count: number }[];
  orderTrend: { month: string; count: number; revenue: number }[];
  popularCategories: { _id: string; name: string; listings: number; views: number; sold: number }[];
  topSellers: { _id: string; name: string; businessName?: string; listings: number; orders: number; revenue: number }[];
  approvalTrend: { month: string; approved: number; pending: number; rejected: number }[];
};

export default function AdminDashboard() {
  const { data, error, loading, reload } = useApi<Analytics>("/dashboard/admin");
  if (loading) return <Skeleton className="h-[36rem]" />;
  if (error || !data) return <ErrorState message={error ?? ""} onRetry={reload} />;
  const { totals } = data;
  const pendingListings = data.listingStatus.find((s) => s.status === "pending")?.count ?? 0;
  return (
    <>
      <PageTitle title="Overview" />
      <Stats
        lead={{ label: "Total revenue", value: taka(totals.totalRevenue) }}
        items={[
          { label: "Users", value: totals.totalUsers, href: "/dashboard/admin/users" },
          { label: "Sellers", value: totals.totalSellers, href: "/dashboard/admin/sellers" },
          { label: "Approved sellers", value: totals.approvedSellers, href: "/dashboard/admin/sellers?sellerStatus=approved" },
          { label: "Pending sellers", value: totals.pendingSellers, href: "/dashboard/admin/sellers?sellerStatus=pending", alert: true },
          { label: "Pending applications", value: totals.pendingApplications, href: "/dashboard/admin/sellers", alert: true },
          { label: "Listings to review", value: pendingListings, href: "/dashboard/admin/listings?status=pending", alert: true },
          { label: "Total listings", value: totals.totalListings, href: "/dashboard/admin/listings" },
          { label: "Total orders", value: totals.totalOrders, href: "/dashboard/admin/orders" },
          { label: "Refund requests", value: totals.refundRequests, href: "/dashboard/admin/orders?refund=requested", alert: true },
        ]}
      />
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Panel title="Revenue per month"><MonthlyChart data={data.orderTrend} series={[{ key: "revenue", label: "Revenue" }]} money /></Panel>
        <Panel title="Orders per month"><MonthlyChart data={data.orderTrend} series={[{ key: "count", label: "Orders" }]} /></Panel>
        <Panel title="New listings per month"><MonthlyChart data={data.listingTrend} series={[{ key: "count", label: "Listings" }]} /></Panel>
        <Panel title="Seller applications per month">
          <MonthlyChart
            data={data.approvalTrend}
            series={[{ key: "approved", label: "Approved", color: "#1a8a62" }, { key: "pending", label: "Pending", color: "#d99400" }, { key: "rejected", label: "Rejected", color: "#b93a26" }]}
          />
        </Panel>
        <Panel title="Popular categories" action={<Link href="/dashboard/admin/categories" className="font-semibold text-leaf hover:underline">Manage</Link>}>
          <BarList rows={data.popularCategories.map((c) => ({ key: c._id, label: c.name, value: c.listings, note: `${c.listings} listed, ${c.sold} sold, ${c.views} views` }))} />
        </Panel>
        <Panel title="Top sellers" action={<Link href="/dashboard/admin/sellers" className="font-semibold text-leaf hover:underline">All sellers</Link>}>
          <BarList rows={data.topSellers.map((s) => ({ key: s._id, label: s.businessName || s.name, value: s.revenue, note: `${taka(s.revenue)}, ${s.orders} orders, ${s.listings} listings` }))} />
        </Panel>
        <Panel title="Listings by status">
          <BarList rows={data.listingStatus.map((s) => ({ key: s.status, label: <StatusBadge status={s.status} />, value: s.count }))} />
        </Panel>
      </div>
    </>
  );
}
