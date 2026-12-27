"use client";

import { Search } from "lucide-react";
import { useQueryParams } from "@/hooks/use-query-params";

const control = "h-11 rounded-lg border border-line bg-white px-3 focus:border-leaf focus:outline-none";

export function FilterBar({ children }: { children: React.ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end gap-3">{children}</div>;
}

export function FilterSearch({ placeholder }: { placeholder: string }) {
  const { get, set } = useQueryParams();
  return (
    <form
      key={get("search")} role="search" className="relative w-full sm:w-72"
      onSubmit={(event) => {
        event.preventDefault();
        set({ search: String(new FormData(event.currentTarget).get("search")).trim() || null });
      }}
    >
      <Search className="pointer-events-none absolute top-3 left-3 size-5 text-muted" aria-hidden />
      <input type="search" name="search" defaultValue={get("search")} aria-label={placeholder} placeholder={placeholder} maxLength={100} className={`${control} w-full pl-10`} />
    </form>
  );
}

export function FilterSelect({ name, label, options }: { name: string; label: string; options: [value: string, label: string][] }) {
  const { get, set } = useQueryParams();
  return (
    <select aria-label={label} value={get(name)} onChange={(event) => set({ [name]: event.target.value || null })} className={control}>
      <option value="">{label}</option>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );
}

export function FilterDate({ name, label }: { name: string; label: string }) {
  const { get, set } = useQueryParams();
  return (
    <label className="grid text-sm text-muted">
      {label}
      <input type="date" value={get(name)} onChange={(event) => set({ [name]: event.target.value || null })} className={`${control} text-ink`} />
    </label>
  );
}
