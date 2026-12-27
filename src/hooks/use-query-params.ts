"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Keeps search, filters, sorting and page in the URL.
export function useQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const set = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    if (!("page" in changes)) next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  };

  return { get: (key: string) => params.get(key) ?? "", set, query: params.toString(), clear: () => router.push(pathname, { scroll: false }) };
}
