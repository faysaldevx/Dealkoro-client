"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useQueryParams } from "@/hooks/use-query-params";
import type { Meta } from "@/lib/types";
import { Button } from "./button";

export function Pagination({ meta }: { meta?: Meta }) {
  const { set } = useQueryParams();
  if (!meta || meta.totalPages <= 1) return null;
  const go = (page: number) => set({ page: page > 1 ? String(page) : null });
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4">
      <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => go(meta.page - 1)}>
        <ChevronLeft className="size-4" /> Previous
      </Button>
      <span className="text-sm text-muted tabular-nums">Page {meta.page} of {meta.totalPages}</span>
      <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => go(meta.page + 1)}>
        Next <ChevronRight className="size-4" />
      </Button>
    </nav>
  );
}
