import 'server-only';

/**
 * Simple sliding-window rate limiter for public form endpoints
 * (contact, volunteer, newsletter). Uses Upstash Redis when configured
 * (recommended for production / multi-instance deployments); falls
 * back to an in-memory map for local development, which is clearly
 * NOT suitable for a multi-instance production deployment — configure
 * UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN before going live.
 */

interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
}

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 5; // per window per key

// --- In-memory fallback (dev only) ---
const memoryStore = new Map<string, { count: number; resetAt: number }>();

function memoryRateLimit(key: string): RateLimitResult {
  const now = Date.now();
  const entry = memoryStore.get(key);

  if (!entry || entry.resetAt < now) {
    memoryStore.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { success: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS };
  }

  if (entry.count >= MAX_REQUESTS) {
    return { success: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count += 1;
  return { success: true, remaining: MAX_REQUESTS - entry.count, resetAt: entry.resetAt };
}

// --- Upstash REST fallback (production) ---
async function upstashRateLimit(key: string): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const now = Date.now();
  const windowKey = `ratelimit:${key}:${Math.floor(now / WINDOW_MS)}`;

  const res = await fetch(`${url}/incr/${encodeURIComponent(windowKey)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  const { result: count } = await res.json();

  if (count === 1) {
    // set expiry on first increment in this window
    await fetch(`${url}/expire/${encodeURIComponent(windowKey)}/60`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
  }

  const resetAt = (Math.floor(now / WINDOW_MS) + 1) * WINDOW_MS;
  if (count > MAX_REQUESTS) {
    return { success: false, remaining: 0, resetAt };
  }
  return { success: true, remaining: MAX_REQUESTS - count, resetAt };
}

/**
 * Rate-limit a request by key (typically `${route}:${ip}`).
 * Returns success=false once the caller exceeds MAX_REQUESTS per
 * WINDOW_MS window.
 */
export async function rateLimit(key: string): Promise<RateLimitResult> {
  const hasUpstash =
    !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

  if (hasUpstash) {
    try {
      return await upstashRateLimit(key);
    } catch {
      // Fail open to the in-memory limiter rather than blocking all
      // traffic if Upstash is briefly unreachable.
      return memoryRateLimit(key);
    }
  }

  return memoryRateLimit(key);
}

/** Extracts a best-effort client IP from standard proxy headers. */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) return forwardedFor.split(',')[0].trim();
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown';
}
