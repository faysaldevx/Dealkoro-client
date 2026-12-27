"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { useQueryParams } from "@/hooks/use-query-params";
import { cn } from "@/lib/cn";
import { CONDITIONS } from "@/lib/format";
import type { Category } from "@/lib/types";

const TEXT_FIELDS = ["search", "location", "minPrice", "maxPrice"];

export function ListingFilters({ categories }: { categories: Category[] }) {
  const { get, set, clear, query } = useQueryParams();
  const [open, setOpen] = useState(false);
  const active = ["search", "category", "condition", "location", "minPrice", "maxPrice"].filter(get).length;

  return (
    <div>
      <Button variant="outline" className="w-full lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
        <SlidersHorizontal className="size-4" /> Filters {active > 0 && `(${active})`}
      </Button>
      {/* Remounts when the URL changes elsewhere, so the inputs always match it. */}
      <form
        key={query}
        className={cn("mt-3 gap-4 rounded-card bg-white p-5 shadow-card lg:sticky lg:top-20 lg:mt-0 lg:grid", open ? "grid" : "hidden")}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          set(Object.fromEntries(TEXT_FIELDS.map((name) => [name, String(form.get(name)).trim() || null])));
        }}
      >
        <Input label="Keyword" name="search" type="search" defaultValue={get("search")} placeholder="Title or description" maxLength={100} />
        <Select label="Category" defaultValue={get("category")} onChange={(e) => set({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </Select>
        <Select label="Condition" defaultValue={get("condition")} onChange={(e) => set({ condition: e.target.value })}>
          <option value="">Any condition</option>
          {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </Select>
        <Input label="Location" name="location" defaultValue={get("location")} placeholder="Dhaka, Sylhet…" maxLength={80} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Min price (৳)" name="minPrice" type="number" min={0} inputMode="numeric" defaultValue={get("minPrice")} />
          <Input label="Max price (৳)" name="maxPrice" type="number" min={0} inputMode="numeric" defaultValue={get("maxPrice")} />
        </div>
        <Button type="submit">Apply filters</Button>
        {active > 0 && <Button variant="ghost" onClick={clear}>Clear all</Button>}
      </form>
    </div>
  );
}

export function SortSelect() {
  const { get, set } = useQueryParams();
  return (
    <div className="w-52">
      <Select label="Sort by" hideLabel value={get("sort") || "newest"} onChange={(e) => set({ sort: e.target.value === "newest" ? null : e.target.value })}>
        <option value="newest">Newest first</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="popular">Most viewed</option>
      </Select>
    </div>
  );
}
