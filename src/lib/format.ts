import type { Condition } from "./types";

export const taka = (amount: number) => `৳${Math.round(amount ?? 0).toLocaleString("en-IN")}`;
export const shortId = (id: string) => `#${id.slice(-8).toUpperCase()}`;

const zone = { timeZone: "Asia/Dhaka" } as const;
export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", ...zone });
export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, ...zone });

export const CONDITIONS: { value: Condition; label: string; hint: string }[] = [
  { value: "new", label: "New", hint: "Unused, with nothing missing" },
  { value: "like-new", label: "Like new", hint: "Barely used, no visible wear" },
  { value: "used", label: "Used", hint: "Works well, normal signs of use" },
  { value: "refurbished", label: "Refurbished", hint: "Repaired and tested by the seller" },
];
export const conditionLabel = (value: string) => CONDITIONS.find((c) => c.value === value)?.label ?? value;
