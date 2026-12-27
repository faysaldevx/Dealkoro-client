// Only same-site paths are allowed as a redirect target.
export const safeNext = (next: unknown, fallback = "/dashboard") =>
  typeof next === "string" && /^\/(?![/\\])/.test(next) ? next : fallback;
