"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

export const Stars = ({ value, className }: { value: number; className?: string }) => (
  <span role="img" aria-label={`${value} out of 5 stars`} className={cn("inline-flex gap-0.5", className)}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} aria-hidden className={cn("size-4", n <= Math.round(value) ? "fill-marigold text-marigold" : "text-line")} />
    ))}
  </span>
);

export function StarInput({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Rating</legend>
      <div className="mt-1 flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer rounded p-1 has-focus-visible:outline-2 has-focus-visible:outline-leaf">
            <input type="radio" name="rating" className="sr-only" checked={value === n} onChange={() => onChange(n)} />
            <span className="sr-only">{n} star{n > 1 && "s"}</span>
            <Star aria-hidden className={cn("size-7", n <= value ? "fill-marigold text-marigold" : "text-line")} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
