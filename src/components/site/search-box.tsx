"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";

export function SearchBox({ className, large, onSearch }: { className?: string; large?: boolean; onSearch?: () => void }) {
  const router = useRouter();
  return (
    <form
      role="search"
      className={cn("flex items-center rounded-lg border border-line bg-white focus-within:border-leaf focus-within:ring-2 focus-within:ring-leaf/20", large && "shadow-card", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const term = String(new FormData(event.currentTarget).get("search")).trim();
        router.push(term ? `/listings?search=${encodeURIComponent(term)}` : "/listings");
        onSearch?.();
      }}
    >
      <input
        name="search"
        type="search"
        aria-label="Search listings"
        placeholder={large ? "Try “sofa” or “iPhone”" : "Search listings"}
        maxLength={100}
        className={cn("w-full min-w-0 bg-transparent pl-4 outline-none placeholder:text-muted/80", large ? "h-14 text-lg" : "h-10")}
      />
      <button type="submit" aria-label="Search" className={cn("m-1 grid shrink-0 place-items-center rounded-md", large ? "size-12 bg-leaf text-white hover:bg-leaf-dark" : "size-8 text-muted hover:text-leaf")}>
        <Search className="size-5" />
      </button>
    </form>
  );
}
