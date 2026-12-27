"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useApi } from "@/hooks/use-api";
import type { AppNotification } from "@/lib/types";

export function NotificationBell() {
  const { data } = useApi<{ items: AppNotification[]; unread: number }>("/notifications");
  const unread = data?.unread ?? 0;
  return (
    <Link
      href="/dashboard/notifications"
      aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      className="relative grid size-10 place-items-center rounded-lg hover:bg-paper"
    >
      <Bell className="size-5" aria-hidden />
      {unread > 0 && (
        <span className="absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brick px-1 text-xs font-bold text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}
