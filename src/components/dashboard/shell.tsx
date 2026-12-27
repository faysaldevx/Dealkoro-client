"use client";

import {
  ArrowLeftRight, BadgeCheck, Bell, ChartNoAxesColumn, CirclePlus, Heart, LogOut, Mail, Menu, Package, Settings, Shapes,
  ShoppingBag, Star, Store, Tags, Truck, Users, X, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/site/logo";
import { profilePath, UserMenu, useLogout } from "@/components/site/user-menu";
import { cn } from "@/lib/cn";
import type { SessionUser } from "@/lib/types";
import { NotificationBell } from "./notification-bell";

type NavItem = [label: string, href: string, icon: LucideIcon];

function navFor(user: SessionUser): NavItem[] {
  const account: NavItem[] = [["Notifications", "/dashboard/notifications", Bell], ["Profile", profilePath(user.role), Settings]];
  if (user.role === "admin") {
    return [
      ["Overview", "/dashboard/admin", ChartNoAxesColumn], ["Users", "/dashboard/admin/users", Users],
      ["Sellers", "/dashboard/admin/sellers", BadgeCheck], ["Listings", "/dashboard/admin/listings", Tags],
      ["Categories", "/dashboard/admin/categories", Shapes], ["Orders", "/dashboard/admin/orders", Package],
      ["Transactions", "/dashboard/admin/transactions", ArrowLeftRight], ["Reviews", "/dashboard/admin/reviews", Star],
      ["Messages", "/dashboard/admin/messages", Mail], ...account,
    ];
  }
  if (user.role === "seller") {
    const selling: NavItem[] = user.sellerStatus === "approved"
      ? [["My listings", "/dashboard/seller/listings", Tags], ["Create listing", "/dashboard/seller/listings/create", CirclePlus], ["My sales", "/dashboard/seller/sales", Truck]]
      : [];
    return [
      ["Overview", "/dashboard/seller", ChartNoAxesColumn], ...selling,
      ["My purchases", "/dashboard/seller/purchases", ShoppingBag], ["Wishlist", "/dashboard/user/wishlist", Heart],
      ["My reviews", "/dashboard/user/reviews", Star], ...account,
    ];
  }
  return [
    ["Overview", "/dashboard/user", ChartNoAxesColumn], ["My orders", "/dashboard/user/orders", Package],
    ["Wishlist", "/dashboard/user/wishlist", Heart], ["My reviews", "/dashboard/user/reviews", Star],
    ["Become a seller", "/dashboard/user/become-seller", Store], ...account,
  ];
}

export function DashboardShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const items = navFor(user);
  // The longest match wins, so "Create listing" does not also light up "My listings".
  const current = items.map(([, href]) => href).filter((href) => pathname === href || pathname.startsWith(`${href}/`)).sort((a, b) => b.length - a.length)[0];

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="no-print sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-white px-4 lg:px-6">
        <button type="button" className="grid size-10 place-items-center rounded-lg hover:bg-paper lg:hidden" aria-expanded={open} aria-controls="dashboard-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <Logo />
        <Link href="/listings" className="ml-auto hidden font-semibold text-leaf hover:underline sm:block">Browse listings</Link>
        <div className="flex items-center gap-2 max-sm:ml-auto"><NotificationBell /><UserMenu user={user} /></div>
      </header>
      <div className="flex flex-1">
        <nav
          id="dashboard-nav" aria-label="Dashboard"
          className={cn("no-print w-60 shrink-0 flex-col gap-1 border-r border-line bg-white p-3 lg:sticky lg:top-16 lg:flex lg:h-[calc(100dvh-4rem)] lg:overflow-y-auto", open ? "fixed inset-y-0 top-16 left-0 z-30 flex overflow-y-auto shadow-pop" : "hidden")}
        >
          {items.map(([label, href, Icon]) => (
            <Link
              key={href} href={href} onClick={() => setOpen(false)} aria-current={href === current ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5", href === current ? "bg-leaf font-semibold text-white" : "hover:bg-leaf-tint")}
            >
              <Icon className="size-5" aria-hidden /> {label}
            </Link>
          ))}
          <button type="button" onClick={logout} className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-brick hover:bg-brick-tint">
            <LogOut className="size-5" aria-hidden /> Log out
          </button>
        </nav>
        {open && <button type="button" aria-label="Close menu" className="fixed inset-0 top-16 z-20 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />}
        <main className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-9"><div className="mx-auto max-w-6xl">{children}</div></main>
      </div>
    </div>
  );
}
