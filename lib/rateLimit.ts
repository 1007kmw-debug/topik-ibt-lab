const windowMs = 600_000;
const requests = new Map<string, number[]>();
let nextCleanup = 0;

const limits = { writing: 12, speaking: 10, waitlist: 10, betaFeedback: 5, tts: 30 };
const bursts = { writing: 4, speaking: 3 };

export function rateLimit(request: Request, scope: keyof typeof limits) {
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
  const grading = scope === "writing" || scope === "speaking";
  const burst = grading ? bursts[scope] : undefined;
  // Both rolling windows must have room. Rejected requests never extend the wait.
  const retryAt = Math.max(
    recent.length >= limits[scope] ? recent[0] + windowMs : 0,
    burst && recent.length >= burst ? recent[recent.length - burst] + 60_000 : 0,
  );
  if (retryAt > now) {
    const error = grading ? "You're submitting too quickly. Please wait a moment and try again."
      : "Too many requests. Please try again later.";
    return Response.json({ error }, {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((retryAt - now) / 1000)) },
    });
  }
  requests.set(key, [...recent, now]);
}
