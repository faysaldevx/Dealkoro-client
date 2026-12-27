"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-card bg-white">
        <Image src={images[index]} alt={title} fill priority sizes="(min-width: 1024px) 720px, 100vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {images.map((src, i) => (
            <button
              key={src} type="button" aria-label={`Show photo ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)}
              className={cn("relative h-16 w-20 overflow-hidden rounded-lg border-2", i === index ? "border-leaf" : "border-transparent opacity-70 hover:opacity-100")}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
