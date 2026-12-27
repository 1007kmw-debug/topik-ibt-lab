import { getSpeakingQuestionById } from "@/data/mockSpeaking";
import { criterion, gradingError, object, score, text, toBase64 } from "@/lib/gemini";
import { rateLimit } from "@/lib/rateLimit";
import type { SpeakingGradeResult } from "@/types/speaking";
import { generate, parseFeedbackLanguage, translate, type FeedbackLanguage } from "@/lib/grading";

const english = {
  met: "Met", none: "none", deductions: "Deductions", pt: " pt",
  pronunciation: "Delivery (pronunciation)", fluency: "Delivery (fluency)",
  content: "Content & task / Language", clarity: "Pronunciation & Clarity",
  pauses: "Fluency & Pauses", grammar: "Content & Grammar",
};

const mimeTypes = new Set(["audio/webm", "audio/mp4", "audio/ogg", "audio/wav"]);
const maxAudioBytes = 10 * 1024 * 1024;
const areas = ["Pronunciation", "Fluency", "Grammar"] as const;
type SpeakingSet = NonNullable<ReturnType<typeof getSpeakingQuestionById>>;

function rubric(set: SpeakingSet) {
  // Only send the exam prompt, never demo speech or feedback.
  const question = set.prompt;
  return `Grade TOPIK Speaking task ${question.taskNumber}. Question: ${JSON.stringify(question)}
Transcribe ONLY audible Korean speech verbatim including hesitations. Never infer speech from the prompt.
For silence, noise or no recognizable Korean speech return only {"recognizedTranscript":""}.
Evaluate three domains from audible evidence. Use short localized checklist fragments, never free prose.
Delivery (발화 전달력): pronunciationClarity /65 for articulation, final consonants, intonation and
intelligibility; fluencyPauses /65 for pace, continuity, fillers and phrasing.
Content and task completion (내용 및 과제 수행): check benefits, drawbacks, a reasoned opinion and
a practical direction against the question. Language use (언어 사용): vocabulary, grammar and register.
Combine content and language into contentGrammar /70, assessing both separately in its checklist.
Each criterion is {"met":string[],"deductions":[{"reason":string,"points":integer}]}.
The server formats the checklist from these two arrays. Prefix each contentGrammar
item with the localized equivalent of Content & task or Language. Give concrete examples or missing checkpoints.
Give positive integer losses without repeating points in the reason. Total losses cannot exceed
the criterion maximum. The server subtracts these losses from the maximum.
Use [] for no deductions at full marks. Keep summary consistent with the three checklists. Return
{recognizedTranscript:string,summary:string,
criteria:{pronunciationClarity,fluencyPauses,contentGrammar},
coachingItems:[{area:string,original:string,improved:string,tip:string}],
modelAnswer:{text:string,estimatedSeconds:integer}}.
Give exactly one coaching item per area Pronunciation, Fluency, Grammar, quoting the transcript.
Write a native Korean spoken model response within the speaking time.`;
}

// Keep each translation with its own English source so eviction cannot mix grading runs.
type Variants = Map<FeedbackLanguage, Promise<SpeakingGradeResult>>;
const grades = new Map<string, Variants>();
function gradeOnce(
  key: string, language: FeedbackLanguage, compute: () => Promise<SpeakingGradeResult>, info: { route: string },
): Promise<SpeakingGradeResult> {
  let variants = grades.get(key);
  if (!variants) {
    variants = new Map();
    grades.set(key, variants);
    if (grades.size > 128) grades.delete(grades.keys().next().value!);
  }
  const hit = variants.get(language);
  if (hit) return hit;
  const pending = language === "en" ? compute()
    : gradeOnce(key, "en", compute, info).then(async base => {
      try {
        const { result, complete } = await translate(base, language, info);
        if (!complete) variants.delete(language);
        return result;
      } catch {
        // Never cache an English fallback as a successful translation.
        variants.delete(language);
        return base;
      }
    });
  variants.set(language, pending);
  pending.catch(() => {
    variants.delete(language);
    if (!variants.size && grades.get(key) === variants) grades.delete(key);
  });
  return pending;
}

function speakingCheck(value: unknown, domain: string, maximum: number, t: typeof english) {
  const item = object(value, domain);
  if (!Array.isArray(item.met) || !Array.isArray(item.deductions)) {
    throw new Error("Invalid checklist: " + domain);
  }
  const met = item.met.map(entry => text(entry, domain)).join(", ") || t.none;
  let remaining = maximum;
  const losses = item.deductions.map(entry => {
    const loss = object(entry, domain);
    const points = score(loss.points, remaining, domain);
    remaining -= points;
    return `${text(loss.reason, domain)} (-${points}${t.pt})`;
  });
  return {
    score: remaining,
    feedback: `✓ ${t.met}: ${domain} — ${met} | ✗ ${t.deductions}: ${losses.join(", ") || t.none}`,
  };
}

export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;
  // Reject oversized uploads before buffering multipart data, allowing room for form fields.
  if (Number(request.headers.get("content-length")) > maxAudioBytes + 64 * 1024) {
    return Response.json({ error: "Audio must be 10 MB or smaller." }, { status: 413 });
  }
  const form = await request.formData().catch(() => null);
  const id = form?.get("questionId") ?? "task6-kiosk";
  const question = typeof id === "string" ? getSpeakingQuestionById(id) : undefined;
  const audio = form?.get("audio");
  const duration = form?.get("durationSec");
  const seconds = typeof duration === "string" ? Number(duration) : NaN;
  if (!(audio instanceof File) || !audio.size || !question || form?.getAll("audio").length !== 1 ||
      !Number.isFinite(seconds) || seconds <= 0 || seconds > question.speakSeconds) {
    return Response.json({ error: "Provide a recording, valid duration and question ID." }, { status: 400 });
  }
  if (audio.size > maxAudioBytes) {
    return Response.json({ error: "Audio must be 10 MB or smaller." }, { status: 413 });
  }
  const mime = audio.type.split(";")[0].trim().toLowerCase();
  if (!mimeTypes.has(mime)) {
    return Response.json({ error: "Use WebM, MP4, Ogg or WAV audio." }, { status: 415 });
  }

  const info = { route: "grade-speaking" };
  try {
    const bytes = await audio.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const feedbackLanguage = parseFeedbackLanguage(form?.get("feedbackLanguage"));
    const cacheKey = `${question.id}:${mime}:${toBase64(digest)}`;
    const result = await gradeOnce(cacheKey, feedbackLanguage, () => gradeAudio(question, bytes, mime, seconds, info), info);
    return Response.json({ ...result, recordedDurationSeconds: seconds });
  } catch (error) {
    if (error instanceof NoSpeech) {
      return Response.json({ error: "No Korean speech was detected. Check your microphone and record again in Korean." }, { status: 400 });
    }
    return gradingError(info, error);
  }
}

class NoSpeech extends Error {}

async function gradeAudio(question: SpeakingSet, bytes: ArrayBuffer, mime: string, seconds: number, info: { route: string }) {
  const t = english;
  const instructions = rubric(question) + `
Grade once in English. The server computes the final score and level. Do not estimate either in prose.
Write all explanatory text naturally in English.
Every coachingItems[].tip, summary, criteria.*.met[] and criteria.*.deductions[].reason must be
entirely in English, including pronunciation advice, strengths and suggestions for improvement.
Never write explanatory sentences in Korean. Within explanations, allow Korean only in short
verbatim quotes inside quotation marks or bracketed pronunciation notation such as [마나젇씀니다].
Keep recognizedTranscript, coachingItems[].original, coachingItems[].improved and modelAnswer.text
in Korean. Preserve JSON keys and coachingItems[].area (Pronunciation, Fluency, Grammar).
Before returning JSON, check every tip and checklist item and rewrite any noncompliant prose in English.`;
  const data = await generate(instructions, {
    inline_data: { mime_type: mime, data: toBase64(bytes) },
  }, info);
  const transcript = data.recognizedTranscript ?? data.transcript;
  if (typeof transcript !== "string") throw new Error("recognizedTranscript: expected string");
  if (!/[가-힣]/.test(transcript)) throw new NoSpeech();
  const c = object(data.criteria, "criteria");
  const criteria = {
    pronunciationClarity: criterion(speakingCheck(c.pronunciationClarity, t.pronunciation, 65, t),
      "pronunciation_clarity", t.clarity, "발음 및 명료도", 65),
    fluencyPauses: criterion(speakingCheck(c.fluencyPauses, t.fluency, 65, t),
      "fluency_pauses", t.pauses, "유창성 및 휴지", 65),
    contentGrammar: criterion(speakingCheck(c.contentGrammar, t.content, 70, t),
      "content_grammar", t.grammar, "내용 및 문법", 70),
  };
  if (!Array.isArray(data.coachingItems)) throw new Error("Invalid coaching");
  const items = data.coachingItems.map((value, i) => object(value, `coachingItems[${i}]`));
  const answer = object(data.modelAnswer, "modelAnswer");
  const totalScore = Object.values(criteria).reduce((sum, item) => sum + item.score, 0);
  // SpeakingResultsSection.SPEAKING_LEVEL_CUTOFFS
  const level = [20, 50, 90, 110, 130, 160].filter(cutoff => totalScore >= cutoff).length;
  const result: SpeakingGradeResult = {
    totalScore,
    maxScore: 200,
    estimatedLevel: level ? `Level ${level}` : "Below Level 1",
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
  return result;
}
