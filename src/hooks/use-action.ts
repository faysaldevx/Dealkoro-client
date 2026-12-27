"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/api";

// Runs a mutation once at a time and reports the outcome in a toast.
export function useAction() {
  const [busy, setBusy] = useState<string | null>(null);

  const run = async <T extends { message?: string }>(key: string, work: () => Promise<T>, onDone?: (result: T) => void) => {
    if (busy) return;
    setBusy(key);
    try {
      const result = await work();
      if (result?.message) toast.success(result.message);
      onDone?.(result);
    } catch (err) {
      toast.error(errorMessage(err));
    }
    setBusy(null);
  };

  return { busy, run };
}
