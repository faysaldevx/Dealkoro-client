"use client";

import { Heart, LayoutDashboard, LogOut, Package, Settings, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import toast from "react-hot-toast";
import { Avatar } from "@/components/ui/avatar";
import { forgetToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/types";

export const dashboardPath = (role: SessionUser["role"]) => `/dashboard/${role}`;
export const profilePath = (role: SessionUser["role"]) => `/dashboard/${role}/profile`;

export function useLogout() {
  const router = useRouter();
  return async () => {
    const { error } = await authClient.signOut();
    if (error) return void toast.error("We could not log you out. Please try again.");
    forgetToken();
    router.push("/");
    router.refresh();
  };
}

const item = "flex w-full items-center gap-3 rounded-md px-3 py-2 outline-none data-highlighted:bg-leaf-tint";

export function UserMenu({ user }: { user: SessionUser }) {
  const logout = useLogout();
  const links = [
    { href: dashboardPath(user.role), label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: "/dashboard/seller/listings", label: "My listings", icon: Store, show: user.role === "seller" },
    {
      href: user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders",
      label: "My orders", icon: Package, show: user.role !== "admin",
    },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart, show: user.role !== "admin" },
    { href: profilePath(user.role), label: "Profile settings", icon: Settings, show: true },
  ].filter((l) => l.show);

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger aria-label="Account menu" className="rounded-full">
        <Avatar name={user.name} src={user.image} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-60 rounded-card border border-line bg-white p-1.5 shadow-pop">
          <div className="border-b border-line px-3 pt-1.5 pb-2.5">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <div className="py-1.5">
            {links.map(({ href, label, icon: Icon }) => (
              <DropdownMenu.Item key={label} asChild className={item}>
                <Link href={href}><Icon className="size-4.5 text-muted" aria-hidden /> {label}</Link>
              </DropdownMenu.Item>
            ))}
          </div>
          <DropdownMenu.Item className={`${item} cursor-pointer text-brick`} onSelect={logout}>
            <LogOut className="size-4.5" aria-hidden /> Log out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
