"use client";

import { BellOff } from "lucide-react";
import Link from "next/link";
import { PageTitle } from "@/components/dashboard/page-title";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { AppNotification } from "@/lib/types";

export default function NotificationsPage() {
  const { data, error, loading, reload } = useApi<{ items: AppNotification[]; unread: number }>("/notifications");
  const { busy, run } = useAction();
  return (
    <>
      <PageTitle
        title="Notifications"
        action={Boolean(data?.unread) && <Button variant="outline" size="sm" loading={busy === "read"} onClick={() => run("read", () => api.patch("/notifications/read-all"), reload)}>Mark all as read</Button>}
      />
      {loading ? <Skeleton className="h-72" /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.items.length ? (
        <EmptyState icon={BellOff} title="No notifications yet">Order, listing and account updates will show up here.</EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-card bg-white shadow-card">
          {data.items.map((n) => (
            <li key={n._id}>
              <Link
                href={n.link || "/dashboard"}
                onClick={() => !n.isRead && api.patch(`/notifications/${n._id}/read`).catch(() => {})}
                className={cn("flex gap-3 px-5 py-4 hover:bg-paper", !n.isRead && "bg-leaf-tint/60")}
              >
                <span className={cn("mt-2 size-2.5 shrink-0 rounded-full", n.isRead ? "bg-line" : "bg-leaf")}>{!n.isRead && <span className="sr-only">Unread</span>}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{n.title}</span>
                  <span className="block text-muted">{n.message}</span>
                </span>
                <time dateTime={n.createdAt} className="shrink-0 text-sm text-muted">{formatDateTime(n.createdAt)}</time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
