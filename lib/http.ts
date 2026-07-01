/** Small request helpers shared across route handlers. */

/**
 * Best-effort client IP for rate limiting. Honours the standard proxy headers
 * set by Vercel / Cloudflare / nginx, falling back to a constant so the limiter
 * still degrades to "global" rather than failing open per-request.
 */
export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return (
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}
