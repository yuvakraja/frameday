/**
 * Minimal in-memory fixed-window rate limiter.
 *
 * Suited to this app's deployment model — a single long-lived Node process
 * (better-sqlite3 + local/R2 storage), not serverless fan-out. If you scale to
 * multiple instances, swap the Map for a shared store (Redis) behind the same
 * `check()` signature.
 */

type Window = { count: number; resetAt: number };

const buckets = new Map<string, Window>();

// Opportunistic sweep so the Map can't grow without bound under attack.
let lastSweep = 0;
function sweep(now: number): void {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, win] of buckets) {
    if (win.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  /** Seconds until the window resets (for a Retry-After header). */
  retryAfter: number;
};

/**
 * Record one hit against `key` and report whether it is within `limit` per
 * `windowMs`. Buckets are namespaced by caller via the `key` prefix.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const win = buckets.get(key);
  if (!win || win.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }

  win.count += 1;
  if (win.count > limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfter: Math.ceil((win.resetAt - now) / 1000),
    };
  }
  return { ok: true, remaining: limit - win.count, retryAfter: 0 };
}

/** Build a 429 JSON Response with a Retry-After header. */
export function tooManyRequests(retryAfter: number): Response {
  return new Response(
    JSON.stringify({ error: "Too many requests. Please slow down." }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(Math.max(1, retryAfter)),
      },
    },
  );
}
