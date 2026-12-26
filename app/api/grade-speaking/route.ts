import { SPEAKING_TASK4_QUESTION as question } from "@/data/mockSpeaking";
import { criterion, generate, gradingError, object, score, text, toBase64 } from "@/lib/gemini";
import { rateLimit } from "@/lib/rateLimit";
import type { SpeakingGradeResult } from "@/types/speaking";

const mimeTypes = new Set(["audio/webm", "audio/mp4", "audio/ogg", "audio/wav"]);
const areas = ["Pronunciation", "Fluency", "Grammar"] as const;
const rubric = `Grade TOPIK Speaking task 4. Question: ${JSON.stringify(question)}
Transcribe ONLY audible Korean speech verbatim including hesitations. Never infer speech from the prompt.
For silence, noise or no recognizable Korean speech return only {"recognizedTranscript":""}.
Pronunciation and clarity /65: intelligibility, articulation, final consonants and intonation.
Fluency and pauses /65: pace, continuity, fillers and natural phrasing.
Content and grammar /70: address each checkpoint, give reasons, use accurate grammar and appropriate register.
Each criterion must be {"score":integer,"feedback":string}. Return
{recognizedTranscript:string,estimatedLevel:string,summary:string,
criteria:{pronunciationClarity,fluencyPauses,contentGrammar},
coachingItems:[{area:string,original:string,improved:string,tip:string}],
modelAnswer:{text:string,estimatedSeconds:integer}}.
Give exactly one coaching item per area Pronunciation, Fluency, Grammar, quoting the transcript.
Write a native Korean spoken model response within the speaking time.`;

export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  const duration = form?.get("durationSec");
  const seconds = typeof duration === "string" ? Number(duration) : NaN;
  if (!(audio instanceof File) || !audio.size || form?.get("questionId") !== question.id ||
      !Number.isFinite(seconds) || seconds <= 0 || seconds > question.speakSeconds) {
    return Response.json({ error: "Provide a recording, valid duration and question ID." }, { status: 400 });
  }
  if (audio.size > 10 * 1024 * 1024) {
    return Response.json({ error: "Audio must be 10 MB or smaller." }, { status: 413 });
  }
  const mime = audio.type.split(";")[0].trim().toLowerCase();
  if (!mimeTypes.has(mime)) {
    return Response.json({ error: "Use WebM, MP4, Ogg or WAV audio." }, { status: 415 });
  }

  const info = { route: "grade-speaking" };
  try {
    const data = await generate(rubric, {
      inline_data: { mime_type: mime, data: toBase64(await audio.arrayBuffer()) },
    }, info);
    const transcript = data.recognizedTranscript ?? data.transcript;
    if (typeof transcript !== "string") throw new Error("recognizedTranscript: expected string");
    if (!/[가-힣]/.test(transcript)) {
      return Response.json({ error: "No Korean speech was detected. Check your microphone and record again in Korean." }, { status: 400 });
    }
    const c = object(data.criteria, "criteria");
    const criteria = {
      pronunciationClarity: criterion(c.pronunciationClarity, "pronunciation_clarity", "Pronunciation & Clarity", "발음 및 명료도", 65),
      fluencyPauses: criterion(c.fluencyPauses, "fluency_pauses", "Fluency & Pauses", "유창성 및 휴지", 65),
      contentGrammar: criterion(c.contentGrammar, "content_grammar", "Content & Grammar", "내용 및 문법", 70),
    };
    if (!Array.isArray(data.coachingItems)) throw new Error("Invalid coaching");
    const items = data.coachingItems.map((value, i) => object(value, `coachingItems[${i}]`));
    const answer = object(data.modelAnswer, "modelAnswer");
    const result: SpeakingGradeResult = {
      totalScore: Object.values(criteria).reduce((sum, item) => sum + item.score, 0),
      maxScore: 200,
      estimatedLevel: text(data.estimatedLevel, "estimatedLevel"),
      summary: text(data.summary, "summary"),
      criteria,
      recognizedTranscript: transcript.trim(),
      coachingItems: areas.map(area => {
        const item = items.find(value => value.area === area);
        return {
          id: `spk-${area.toLowerCase()}`, area, original: text(item?.original, `coachingItems.${area}.original`),
          improved: text(item?.improved, `coachingItems.${area}.improved`), tip: text(item?.tip, `coachingItems.${area}.tip`),
        };
      }),
      modelAnswer: { text: text(answer.text, "modelAnswer.text"), estimatedSeconds: score(answer.estimatedSeconds, question.speakSeconds, "modelAnswer.estimatedSeconds") },
      recordedDurationSeconds: seconds,
      usedSampleAudio: false,
      gradedAt: new Date().toISOString(),
    };
    return Response.json(result);
  } catch (error) {
    return gradingError(info, error);
  }
}
