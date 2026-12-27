import { authClient } from "./auth-client";
import type { Meta } from "./types";

export const API_URL = `${(process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:8000").replace(/\/+$/, "")}/api`;

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
    public details: { field: string; message: string }[] = [],
  ) {
    super(message);
  }
}

export type Result<T> = { data: T; meta?: Meta; message?: string };

export async function readResponse<T>(res: Response): Promise<Result<T>> {
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new ApiError(
      body?.error?.message ?? "The server sent an unexpected response. Please try again.",
      res.status,
      body?.error?.code ?? "UNKNOWN",
      body?.error?.details,
    );
  }
  return body;
}

// The session cookie is the only stored credential. API tokens are short-lived and kept in memory.
let cached: { token: string; expiresAt: number } | null = null;
let pending: Promise<string | null> | null = null;

export const forgetToken = () => {
  cached = null;
};

async function getToken(force = false): Promise<string | null> {
  if (!force && cached && cached.expiresAt - Date.now() > 60_000) return cached.token;
  pending ??= (async () => {
    try {
      const { data, error } = await authClient.token();
      if (error && error.status !== 401) {
        throw new ApiError("We could not reach the server. Please check your connection.", error.status ?? 0, "NETWORK");
      }
      if (!data?.token) return null;
      const payload = JSON.parse(atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      cached = { token: data.token, expiresAt: payload.exp * 1000 };
      return data.token;
    } finally {
      pending = null;
    }
  })();
  return pending;
}

type Options = { method?: string; body?: unknown; auth?: boolean };

async function send(path: string, { method = "GET", body, auth = true }: Options, force = false) {
  const token = auth ? await getToken(force) : null;
  const isForm = body instanceof FormData;
  try {
    return await fetch(API_URL + path, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
      },
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("We could not reach the server. Please check your connection.", 0, "NETWORK");
  }
}

async function fetchWithAuth(path: string, options: Options = {}) {
  const res = await send(path, options);
  // An expired token is replaced once. A failure here never signs the user out.
  return res.status === 401 && options.auth !== false ? send(path, options, true) : res;
}

const request = async <T>(path: string, options?: Options) => readResponse<T>(await fetchWithAuth(path, options));

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown, options?: Options) => request<T>(path, { method: "POST", body, ...options }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: "PUT", body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  async blob(path: string) {
    const res = await fetchWithAuth(path);
    if (!res.ok) await readResponse(res);
    return res.blob();
  },
  async uploadImage(file: File) {
    const form = new FormData();
    form.append("image", file);
    return (await request<{ url: string }>("/uploads/image", { method: "POST", body: form })).data.url;
  },
};

export const errorMessage = (err: unknown) =>
  err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.";
