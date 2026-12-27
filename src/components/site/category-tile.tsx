import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

export const CategoryTile = ({ category }: { category: Category }) => (
  <Link href={`/listings?category=${category._id}`} className="group relative block aspect-4/3 overflow-hidden rounded-card bg-leaf-dark text-white">
    {category.image && (
      <Image src={category.image} alt="" fill sizes="(min-width: 1024px) 400px, 50vw" className="object-cover opacity-75 transition-transform duration-500 group-hover:scale-105" />
    )}
    <span className="absolute inset-x-0 bottom-0 bg-ink/80 px-4 pt-3 pb-2.5">
      <span className="block font-display text-xl leading-tight font-bold">{category.name}</span>
      <span className="text-sm text-white/85">{category.listingCount} {category.listingCount === 1 ? "listing" : "listings"}</span>
    </span>
  </Link>
);
