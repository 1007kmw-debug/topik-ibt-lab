const windowMs = 600_000;
const requests = new Map<string, number[]>();
let nextCleanup = 0;

export function rateLimit(request: Request) {
  const ip = request.headers.get("cf-connecting-ip")?.trim()
    || request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    || "unknown";
  const now = Date.now();
  const cutoff = now - windowMs;
  if (now >= nextCleanup) {
    for (const [key, times] of requests) {
      if (times[times.length - 1] <= cutoff) requests.delete(key);
    }
    nextCleanup = now + 60_000;
  }

  const recent = (requests.get(ip) ?? []).filter(time => time > cutoff);
  if (recent.length >= 12) {
    return Response.json({ error: "Too many requests. Please try again later." }, {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((recent[0] - cutoff) / 1000)) },
    });
  }
  requests.set(ip, [...recent, now]);
}
