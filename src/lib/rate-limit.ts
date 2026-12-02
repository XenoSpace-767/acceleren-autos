/**
 * In-memory sliding-window rate limiter for API routes.
 */
interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const tracker = new Map<string, RateLimitRecord>();

// Cleanup stale records periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of tracker.entries()) {
    if (record.resetAt <= now) {
      tracker.delete(key);
    }
  }
}, 60000);

export function checkRateLimit(
  identifier: string,
  limit = 8,
  windowMs = 60000,
): { allowed: boolean; remaining: number; resetInSec: number } {
  const now = Date.now();
  const record = tracker.get(identifier);

  if (!record || record.resetAt <= now) {
    tracker.set(identifier, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      allowed: true,
      remaining: limit - 1,
      resetInSec: Math.ceil(windowMs / 1000),
    };
  }

  if (record.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetInSec: Math.ceil((record.resetAt - now) / 1000),
    };
  }

  record.count += 1;
  return {
    allowed: true,
    remaining: limit - record.count,
    resetInSec: Math.ceil((record.resetAt - now) / 1000),
  };
}

