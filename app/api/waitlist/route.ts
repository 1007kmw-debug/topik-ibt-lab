import { rateLimit } from "@/lib/rateLimit";

function label(value: unknown) {
  if (typeof value !== "string") return "";
  const clean = value.replace(/<[^<>]*>/g, "").replace(/[<>\p{Cc}\p{Cf}]/gu, " ")
    .replace(/\s+/g, " ").trim();
  return Array.from(clean).slice(0, 80).join("").trimEnd();
}

export async function POST(request: Request) {
  const limited = rateLimit(request, "waitlist");
  if (limited) return limited;
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const { notifySpeaking, sourceMode } = body ?? {};
  if (email.length > 254 || /[<>\p{Cc}\p{Cf}]/u.test(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof notifySpeaking !== "boolean" || !["speaking", "writing"].includes(sourceMode)) {
    return Response.json({ error: "Provide a valid email, notification preference and mode." }, { status: 400 });
  }

  const entry = {
    email, interest: label(body.interest), notifySpeaking, sourceMode,
    source: label(body.source) || "maru-practice",
    submittedAt: new Date().toISOString(),
  };
  const url = process.env.WAITLIST_WEBHOOK_URL;
  if (!url) {
    if (process.env.NODE_ENV === "production") {
      return Response.json({ error: "Waitlist is unavailable. Please try again later." }, { status: 503 });
    }
    console.info("Waitlist webhook not configured. Skipping local submission.");
  } else {
    try {
      const discord = /(^|\.)discord(?:app)?\.com$/.test(new URL(url).hostname);
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(discord
          ? { content: JSON.stringify(entry), allowed_mentions: { parse: [] } }
          : entry),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error("Webhook failed");
    } catch {
      return Response.json({ error: "Unable to join the waitlist. Please try again." }, { status: 502 });
    }
  }
  return Response.json({ ok: true });
}
