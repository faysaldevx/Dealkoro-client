import "server-only";
import { unstable_rethrow } from "next/navigation";
import { API_URL, readResponse, type Result } from "./api";

export async function serverGet<T>(path: string, token?: string | null): Promise<Result<T>> {
  const res = await fetch(API_URL + path, {
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    signal: AbortSignal.timeout(15000),
  });
  return readResponse<T>(res);
}

// For page sections that can be left out or replaced by a message when the API is unavailable.
export const tryGet = <T>(path: string) =>
  serverGet<T>(path).catch((err) => {
    unstable_rethrow(err);
    console.error(`GET ${path} failed:`, err?.message);
    return null;
  });
