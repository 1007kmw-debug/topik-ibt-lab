const windowMs = 600_000;
const requests = new Map<string, number[]>();
let nextCleanup = 0;

const limits = { grading: 30, waitlist: 10, tts: 30 };

export function rateLimit(request: Request, scope: keyof typeof limits = "grading") {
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

  const key = `${scope}:${ip}`;
  const recent = (requests.get(key) ?? []).filter(time => time > cutoff);
  if (recent.length >= limits[scope]) {
    return Response.json({ error: "Too many requests. Please try again later." }, {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((recent[0] - cutoff) / 1000)) },
    });
  }
  requests.set(key, [...recent, now]);
}
