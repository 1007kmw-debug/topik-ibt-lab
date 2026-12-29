import { rateLimit } from "@/lib/rateLimit";

function invalid(error: string) {
  return Response.json({ error }, { status: 400 });
}

function validLength(value: unknown, min: number, max: number): value is string {
  if (typeof value !== "string") return false;
  const length = Array.from(value.trim()).length;
  return length >= min && length <= max;
}

export async function POST(request: Request) {
  const limited = rateLimit(request, "betaFeedback");
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return invalid("Expected a JSON object.");
  const { nameOrHandle, rating, modeUsed, feedback, consentPublic, targetLevel, language } = body;
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || /[<>\p{Cc}\p{Cf}]/u.test(email) ||
      !/^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(email)) {
    return invalid("Provide a valid email address.");
  }
  if (!validLength(nameOrHandle, 1, 60)) return invalid("nameOrHandle must be 1–60 characters.");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return invalid("rating must be an integer from 1 to 5.");
  if (!["writing", "speaking", "both"].includes(modeUsed)) return invalid("modeUsed must be writing, speaking or both.");
  if (!validLength(feedback, 10, 600)) return invalid("feedback must be 10–600 characters.");
  if (typeof consentPublic !== "boolean") return invalid("consentPublic must be a boolean.");
  if (targetLevel !== undefined && !validLength(targetLevel, 0, 30)) return invalid("targetLevel must be 0–30 characters.");
  if (language !== undefined && !["en", "ja", "zh", "vi", "id"].includes(language)) {
    return invalid("language must be en, ja, zh, vi or id.");
  }

  const url = process.env.WAITLIST_WEBHOOK_URL;
  if (!url) {
    console.error("Beta feedback webhook is not configured.");
    return Response.json({ error: "Beta feedback is unavailable." }, { status: 503 });
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        submissionType: "beta_feedback", email, nameOrHandle: nameOrHandle.trim(),
        rating, modeUsed, feedback: feedback.trim(), consentPublic,
        targetLevel: targetLevel?.trim(), language, submittedAt: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return Response.json({ ok: true });
    console.error("Beta feedback webhook rejected submission.", response.status);
  } catch {
    console.error("Beta feedback webhook request failed.");
  }
  return Response.json({ error: "Unable to submit feedback. Please try again." }, { status: 502 });
}
