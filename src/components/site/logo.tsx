import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="Bechedaw.com home" className={cn("inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight", light ? "text-white" : "text-ink", className)}>
      <svg viewBox="0 0 48 48" className="size-8" aria-hidden>
        <path d="M16 6h26a3 3 0 0 1 3 3v30a3 3 0 0 1-3 3H16a3 3 0 0 1-2.4-1.2L3.6 25.8a3 3 0 0 1 0-3.6l10-15A3 3 0 0 1 16 6Z" fill={light ? "#ffb81c" : "#0a6a4a"} />
        <circle cx="13" cy="24" r="3" fill={light ? "#12241d" : "#ffb81c"} />
        <path d="M22 14h9.5a5 5 0 0 1 2.9 9.1A5.6 5.6 0 0 1 32 34H22Zm4.5 4v3.800h4.300a1.900 1.900 0 0 0 0-3.800Zm0 7.600V30h5a2.200 2.200 0 0 0 0-4.400Z" fill={light ? "#12241d" : "#fff"} />
      </svg>
      <span className="pt-1">
        bechedaw<span className={light ? "text-marigold" : "text-leaf"}>.com</span>
      </span>
    </Link>
  );
}
