import { rateLimit } from "@/lib/rateLimit";

export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const { notifySpeaking, sourceMode } = body ?? {};
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof notifySpeaking !== "boolean" || !["speaking", "writing"].includes(sourceMode)) {
    return Response.json({ error: "Provide a valid email, notification preference and mode." }, { status: 400 });
  }

  const entry = { email, notifySpeaking, sourceMode };
  const url = process.env.WAITLIST_WEBHOOK_URL;
  if (!url) {
    console.info(JSON.stringify({ event: "waitlist", ...entry }));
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
