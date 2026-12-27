"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, errorMessage } from "@/lib/api";
import type { Profile, SessionUser } from "@/lib/types";

type Wishlist = { saved: Set<string>; toggle: (id: string) => Promise<void>; enabled: boolean };
const WishlistContext = createContext<Wishlist>({ saved: new Set(), toggle: async () => {}, enabled: false });
export const useWishlist = () => use(WishlistContext);

export function WishlistProvider({ user, children }: { user: SessionUser | null; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const canSave = Boolean(user && user.role !== "admin");

  useEffect(() => {
    if (!canSave) return;
    let active = true;
    api.get<Profile>("/auth/me").then((res) => active && setSaved(new Set(res.data.wishlist)), () => {});
    return () => {
      active = false;
    };
  }, [canSave]);

  const toggle = async (id: string) => {
    if (!user) return router.push(`/login?next=${encodeURIComponent(pathname)}`);
    const had = saved.has(id);
    const apply = (add: boolean) =>
      setSaved((current) => {
        const next = new Set(current);
        if (add) next.add(id);
        else next.delete(id);
        return next;
      });
    apply(!had);
    try {
      const { message } = had ? await api.delete(`/wishlist/${id}`) : await api.put(`/wishlist/${id}`);
      if (message) toast.success(message);
    } catch (err) {
      apply(had);
      toast.error(errorMessage(err));
    }
  };

  // Admins do not shop, so they see no heart buttons.
  return <WishlistContext value={{ saved, toggle, enabled: user?.role !== "admin" }}>{children}</WishlistContext>;
}
