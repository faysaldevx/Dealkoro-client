import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import { formatDate, shortId, taka } from "@/lib/format";
import type { Order } from "@/lib/types";

export const ItemCell = ({ title, image, sub, href }: { title: string; image?: string; sub?: React.ReactNode; href?: string }) => (
  <div className="flex items-center gap-3 max-md:flex-row-reverse max-md:text-right">
    {image && <span className="relative h-12 w-15 shrink-0 overflow-hidden rounded-md bg-line"><Image src={image} alt="" fill sizes="60px" className="object-cover" /></span>}
    <div className="min-w-0">
      <p className="line-clamp-1 font-semibold">{href ? <Link href={href} className="hover:text-leaf hover:underline">{title}</Link> : title}</p>
      {sub && <p className="truncate text-sm text-muted">{sub}</p>}
    </div>
  </div>
);

type RecentOrder = Pick<Order, "_id" | "listingSnapshot" | "amount" | "status" | "createdAt">;

export const RecentOrders = ({ orders, hrefFor }: { orders: RecentOrder[]; hrefFor?: (id: string) => string }) => (
  <ul className="divide-y divide-line">
    {orders.map((order) => (
      <li key={order._id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {hrefFor ? <Link href={hrefFor(order._id)} className="hover:text-leaf hover:underline">{order.listingSnapshot.title}</Link> : order.listingSnapshot.title}
          </p>
          <p className="text-sm text-muted">{shortId(order._id)}, {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3"><strong className="tabular-nums">{taka(order.amount)}</strong><StatusBadge status={order.status} /></div>
      </li>
    ))}
  </ul>
);
