"use client";

import { Badge, StatusBadge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Dialog } from "@/components/ui/dialog";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useApi } from "@/hooks/use-api";
import { formatDate, taka } from "@/lib/format";
import type { ListingStatus, OrderStatus, Profile } from "@/lib/types";

export type AdminUser = Omit<Profile, "wishlist"> & { isBanned?: boolean };
type Details = AdminUser & {
  stats: Record<"listings" | "purchases" | "spent" | "sales" | "revenue", number>;
  recentListings: { _id: string; title: string; price: number; status: ListingStatus }[];
  recentOrders: { _id: string; listingSnapshot: { title: string }; amount: number; status: OrderStatus }[];
  recentSales: { _id: string; listingSnapshot: { title: string }; amount: number; status: OrderStatus }[];
};

export const UserCell = ({ user }: { user: AdminUser }) => (
  <div className="flex items-center gap-3 max-md:flex-row-reverse max-md:text-right">
    <Avatar name={user.name} src={user.profileImage} />
    <div className="min-w-0"><p className="truncate font-semibold">{user.name}</p><p className="truncate text-sm text-muted">{user.email}</p></div>
  </div>
);

export function UserDetailsDialog({ userId, onClose }: { userId: string | null; onClose: () => void }) {
  const { data, error, loading, reload } = useApi<Details>(userId && `/users/${userId}`);
  return (
    <Dialog open={Boolean(userId)} onOpenChange={(open) => !open && onClose()} title="User details" className="max-w-xl">
      {loading ? <Skeleton className="h-72" /> : error || !data ? <ErrorState message={error ?? ""} onRetry={reload} /> : (
        <div className="grid gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <UserCell user={data} />
            <div className="flex gap-2"><Badge>{data.role}</Badge>{data.sellerStatus && <StatusBadge status={data.sellerStatus} />}{data.isBanned && <Badge tone="red">Banned</Badge>}</div>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            {[
              ["Joined", formatDate(data.createdAt)], ["Phone", data.phone || "Not given"], ["Address", data.address || "Not given"],
              ["Orders placed", data.stats.purchases], ["Spent", taka(data.stats.spent)], ["Listings", data.stats.listings],
              ["Sales", data.stats.sales], ["Revenue", taka(data.stats.revenue)], ["Business", data.businessName || "None"],
            ].map(([label, value]) => <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="font-semibold break-words">{value}</dd></div>)}
          </dl>
          {data.businessDescription && <p className="text-muted">{data.businessDescription}</p>}
          {([["Latest orders", data.recentOrders.map((o) => ({ id: o._id, title: o.listingSnapshot.title, amount: o.amount, status: o.status }))],
             ["Latest listings", data.recentListings.map((l) => ({ id: l._id, title: l.title, amount: l.price, status: l.status }))],
             ["Latest sales", data.recentSales.map((s) => ({ id: s._id, title: s.listingSnapshot.title, amount: s.amount, status: s.status }))]] as const).map(([title, rows]) => rows.length > 0 && (
            <section key={title}>
              <h3 className="font-semibold">{title}</h3>
              <ul className="divide-y divide-line">
                {rows.map((row) => <li key={row.id} className="flex items-center justify-between gap-3 py-2"><span className="truncate">{row.title}</span><span className="flex shrink-0 items-center gap-2">{taka(row.amount)} <StatusBadge status={row.status} /></span></li>)}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Dialog>
  );
}
