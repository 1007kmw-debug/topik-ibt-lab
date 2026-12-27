import { rateLimit } from "@/lib/rateLimit";
import {
  cleanTtsText,
  MAX_TTS_RAW_LENGTH,
  MAX_TTS_TEXT_LENGTH,
} from "@/lib/ttsText";

const GOOGLE_TTS_ENDPOINT =
  "https://texttospeech.googleapis.com/v1/text:synthesize";

function decodeBase64ToBytes(encoded: string): Uint8Array<ArrayBuffer> {
  const binary = atob(encoded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function POST(request: Request) {
  const limited = rateLimit(request, "tts");
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const rawText = typeof body?.text === "string" ? body.text : null;
  if (rawText === null || rawText.length > MAX_TTS_RAW_LENGTH) {
    return Response.json(
      { error: "Text must be between 1 and 600 characters." },
      { status: 400 }
    );
  }

  const cleanText = cleanTtsText(rawText);
  if (!cleanText || cleanText.length > MAX_TTS_TEXT_LENGTH) {
    return Response.json(
      { error: "Text must be between 1 and 600 characters." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GOOGLE_TTS_API_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      { error: "Text-to-speech is unavailable." },
      { status: 503 }
    );
  }

  let stage = "request";
  try {
    const response = await fetch(
      `${GOOGLE_TTS_ENDPOINT}?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { text: cleanText },
          voice: { languageCode: "ko-KR", name: "ko-KR-Neural2-A" },
          audioConfig: { audioEncoding: "MP3", speakingRate: 1.0 },
        }),
        signal: AbortSignal.timeout(15_000),
      }
    );

    stage = "response";
    if (!response.ok) {
      console.error("[TTS]", JSON.stringify({ stage, status: response.status }));
      return Response.json(
        { error: "Text-to-speech failed. Please try again." },
        { status: 502 }
      );
    }

    stage = "decode";
    const data = (await response.json()) as { audioContent?: unknown };
    if (
      typeof data?.audioContent !== "string" ||
      data.audioContent.length === 0
    ) {
      console.error("[TTS]", JSON.stringify({ stage, reason: "empty audio" }));
      return Response.json(
        { error: "Text-to-speech failed. Please try again." },
        { status: 502 }
      );
    }

    const bytes = decodeBase64ToBytes(data.audioContent);
    if (bytes.byteLength === 0) {
      console.error("[TTS]", JSON.stringify({ stage, reason: "zero bytes" }));
      return Response.json(
        { error: "Text-to-speech failed. Please try again." },
        { status: 502 }
      );
    }

    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch {
    console.error("[TTS]", JSON.stringify({ stage, reason: "upstream error" }));
    return Response.json(
      { error: "Text-to-speech failed. Please try again." },
      { status: 502 }
    );
  }
}
