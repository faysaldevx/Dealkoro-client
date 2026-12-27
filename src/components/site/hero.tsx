"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { taka } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { SearchBox } from "./search-box";

const SPOTS = [
  "col-span-3 row-span-2 aspect-4/5",
  "col-span-2 aspect-square self-end",
  "col-span-2 aspect-square",
];

export function Hero({ listings }: { listings: Listing[] }) {
  return (
    <section className="overflow-hidden bg-leaf text-white">
      <div className="container-page grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-16">
        <div>
          <p className="font-display text-2xl font-bold text-marigold">পড়ে আছে? বেচে দাও!</p>
          <h1 className="mt-2 text-[2.6rem] leading-[1.08] font-extrabold sm:text-6xl">
            Your old things are someone’s next find.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-white/85">
            Sell what you no longer use, or buy it second-hand from a verified seller near you. Every listing is checked before it goes live.
          </p>
          <SearchBox large className="mt-7 max-w-lg text-ink" />
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/become-a-seller" variant="accent" size="lg">Start selling</ButtonLink>
            <ButtonLink href="/listings" size="lg" className="border border-white/40 bg-transparent hover:bg-white/10">Explore listings</ButtonLink>
          </div>
        </div>
        {listings.length >= 3 && (
          <div className="grid grid-cols-5 gap-3 sm:gap-4">
            {listings.slice(0, 3).map((listing, i) => (
              <motion.div
                key={listing._id}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.12, duration: 0.5, ease: "easeOut" }}
                className={cn("relative overflow-hidden rounded-card", SPOTS[i])}
              >
                <Link href={`/listings/${listing._id}`} className="group block size-full">
                  <Image src={listing.images[0]} alt={listing.title} fill priority={i === 0} sizes="(min-width: 1024px) 320px, 60vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className={cn("price-tag absolute bottom-3 left-2.5", i === 0 ? "text-xl sm:text-2xl" : "text-base sm:text-lg")}>{taka(listing.price)}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
