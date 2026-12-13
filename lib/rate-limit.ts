/**
 * Small per-visitor rate limit for the Gemini routes, so one visitor can't
 * burn through the API quota. Server-only.
 *
 * It counts requests per IP in a sliding one-minute window, in this server
 * instance's memory. On Vercel each instance keeps its own count, so this is
 * best effort; a Vercel Firewall rate-limit rule gives a hard limit.
 */
const WINDOW_MS = 60_000;
const buckets = new Map<string, number[]>();

function visitorId(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

/**
 * Returns a 429 response when this visitor has made `limit` calls to `name`
 * in the last minute, otherwise records the call and returns null.
 */
export function rateLimit(request: Request, name: string, limit: number, now = Date.now()): Response | null {
  const key = `${name}:${visitorId(request)}`;
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limit) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - recent[0])) / 1000);
    return Response.json(
      { error: `You're going a bit fast. Please wait ${retryAfter} seconds and try again.` },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }
  recent.push(now);
  buckets.set(key, recent);
  // Keep memory small: drop stale visitors now and then.
  if (buckets.size > 5000) {
    for (const [k, times] of buckets) if (times.every((t) => now - t >= WINDOW_MS)) buckets.delete(k);
  }
  return null;
}
