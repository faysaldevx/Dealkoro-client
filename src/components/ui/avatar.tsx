import Image from "next/image";
import { cn } from "@/lib/cn";

// Unoptimized, because Google avatars come from hosts outside the image allowlist.
export function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  return (
    <span className={cn("relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-leaf font-display font-bold text-white uppercase", className)}>
      {src ? <Image src={src} alt="" fill sizes="80px" unoptimized className="object-cover" /> : <span aria-hidden>{name.charAt(0)}</span>}
    </span>
  );
}
