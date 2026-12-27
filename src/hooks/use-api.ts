"use client";

import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Meta } from "@/lib/types";

type State<T> = { path: string; data?: T; meta?: Meta; error?: string };

// Loads protected data. Pass null to wait.
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<State<T> | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let active = true;
    api.get<T>(path).then(
      (res) => active && setState({ path, data: res.data, meta: res.meta }),
      (err) => active && setState({ path, error: errorMessage(err) }),
    );
    return () => {
      active = false;
    };
  }, [path, version]);

  const current = state?.path === path ? state : null;
  return {
    data: current?.data,
    meta: current?.meta,
    error: current?.error,
    loading: !current,
    reload: () => setVersion((v) => v + 1),
  };
}
