"use client";

import type { LucideIcon } from "lucide-react";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { cn } from "@/lib/cn";
import type { Meta } from "@/lib/types";

export type Column<T> = { header: string; cell: (row: T) => React.ReactNode; className?: string };

type Props<T> = {
  rows?: T[]; meta?: Meta; loading: boolean; error?: string; onRetry: () => void; columns: Column<T>[];
  empty: { icon: LucideIcon; title: string; text?: string; action?: React.ReactNode };
};

// A table on wide screens and stacked, labelled cards on narrow ones.
export function DataTable<T extends { _id: string }>({ rows, meta, loading, error, onRetry, columns, empty }: Props<T>) {
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (loading || !rows) return <div role="status" aria-label="Loading" className="grid gap-3">{[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-16" />)}</div>;
  if (!rows.length) return <EmptyState icon={empty.icon} title={empty.title} action={empty.action}>{empty.text}</EmptyState>;
  return (
    <>
      <div className="overflow-x-auto rounded-card bg-white shadow-card">
        <table className="w-full max-md:block">
          <thead className="border-b border-line text-left text-sm text-muted max-md:sr-only">
            <tr>{columns.map((c) => <th key={c.header} scope="col" className={cn("px-4 py-3 font-semibold", c.className)}>{c.header}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line max-md:block">
            {rows.map((row) => (
              <tr key={row._id} className="max-md:grid max-md:grid-cols-1 max-md:gap-2 max-md:p-4">
                {columns.map((c) => (
                  <td key={c.header} className={cn("align-middle max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 md:px-4 md:py-3", c.className)}>
                    <span className="shrink-0 text-sm text-muted md:hidden" aria-hidden>{c.header}</span>
                    <div className="min-w-0 max-md:text-right">{c.cell(row)}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={meta} />
    </>
  );
}
