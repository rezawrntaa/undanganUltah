/** In-memory limiter: at most `max` hits per key within `windowMs`. */
export function createRateLimiter({ max, windowMs }) {
  const hits = new Map();

  return function isAllowed(key) {
    const now = Date.now();
    for (const [k, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(k);
    }

    const entry = hits.get(key) ?? { count: 0, resetAt: now + windowMs };
    entry.count += 1;
    hits.set(key, entry);
    return entry.count <= max;
  };
}
