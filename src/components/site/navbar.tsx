"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { SessionUser } from "@/lib/types";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";
import { UserMenu } from "./user-menu";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  // Remembers the page it was opened on, so any navigation closes the menu.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-white">
      <div className="container-page flex h-16 items-center gap-4 xl:gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn("rounded-md px-2.5 py-2 whitespace-nowrap hover:text-leaf", isActive(link.href) && "font-semibold text-leaf")}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <SearchBox className="ml-auto hidden w-full max-w-60 md:flex" />
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user ? (
            <>
              <NotificationBell />
              <UserMenu user={user} />
            </>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">Log in</ButtonLink>
              <ButtonLink href="/register" size="sm">Register</ButtonLink>
            </>
          )}
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg hover:bg-paper lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" className="border-t border-line bg-white lg:hidden">
          <div className="container-page grid gap-3 py-4">
            <SearchBox className="md:hidden" onSearch={() => setOpen(false)} />
            <nav aria-label="Mobile" className="grid">
              {[...LINKS, { href: "/become-a-seller", label: "Become a seller" }, ...(user ? [] : [{ href: "/login", label: "Log in" }])].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn("rounded-md px-3 py-2.5", isActive(link.href) ? "bg-leaf-tint font-semibold text-leaf-dark" : "hover:bg-paper")}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
