import { getSpeakingQuestionById } from "@/data/mockSpeaking";
import { criterion, gradingError, object, score, text, toBase64 } from "@/lib/gemini";
import { rateLimit } from "@/lib/rateLimit";
import type { SpeakingCoachingItem, SpeakingGradeResult } from "@/types/speaking";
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

const coachingRules = `Each coaching item has area (Pronunciation, Fluency or Grammar), original,
improved and tip. Use a DIFFERENT short, exact Korean transcript excerpt for each original.
Do not reuse a phrase across areas, even with different punctuation, spacing or particles.
For Pronunciation, improved MUST include the target word and its standard Korean reading in
square brackets, e.g. 많아졌습니다 [마나젇씀니다] or 집에서 [지베서]. Never just copy original.
Choose a real example of liaison, nasalization, final consonants or tensification from the response.
Explain the specific sound change. Do not claim a mispronunciation without audible evidence.
For Fluency, target a distinct hesitation, filler or break in phrasing. For Grammar, cover
register shifts, missing particles or fragmented clauses, and disrespectful vocabulary as
separate issues where present. For example, reserve 늙은 아저씨들은 for a respectful wording
change to 어르신들은, not a second fluency card. Use only examples the speaker actually said.
Give improved in Korean and actionable tips in English. For strong responses give specific
practice suggestions rather than inventing errors.`;

function rubric(set: SpeakingSet) {
  // Only send the exam prompt, never demo speech or feedback.
  const question = set.prompt;
  return `Grade TOPIK Speaking task ${question.taskNumber}. Question: ${JSON.stringify(question)}
Transcribe ONLY audible Korean speech verbatim including hesitations. Never infer speech from the prompt.
Keep omitted particles, casual endings and word choice intact. Punctuate complete utterances.
For silence, noise or no recognizable Korean speech return only {"recognizedTranscript":""}.
Evaluate three domains from audible evidence. Use short localized checklist fragments, never free prose.
Delivery (발화 전달력): pronunciationClarity /65 for articulation, final consonants, intonation and
intelligibility; fluencyPauses /65 for pace, continuity, fillers and phrasing.
Content and task completion (내용 및 과제 수행): check benefits, drawbacks, a reasoned opinion and
a practical direction against the question. Language use (언어 사용): vocabulary, grammar and register.
Combine content and language into contentGrammar /70, assessing both separately in its checklist.
Apply these MARU Task 6 practice anchors strictly. Start from the evidence, not a presumption of
full marks. For 60–70 require a developed, coherent position, specific support and a workable
proposal, varied accurate grammar, precise vocabulary and consistent formal speech.
For ANY of the following, contentGrammar must be at most 45/70 (deduct at least 25 points):
- Casual sentence endings (편해, 돼, 좋아, 있어, 없어, 거야) or mixing 반말 with polite speech.
- Missing necessary particles (단점 있어요, 직원 있으면) or awkward fragments.
- A very short, undeveloped answer or a list of repetitive simple sentences without support.
- Inappropriate or disrespectful wording such as 늙은 아저씨들.
Use 40–45 for one such weakness in an otherwise developed response, 30–39 for several or
repeated weaknesses, and below 30 for severely incomplete or off-topic speech. Never inflate
weak content for clear pronunciation. Judge actual speech, not recording length or silence.
Do not confuse quoted dialogue, polite -요 or connective endings with casual sentence endings.
Justify each loss with distinct evidence. Check that the deduction sum enforces the band.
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
Return 3–5 distinct coaching items, including at least one per area. Add a fourth and fifth when
there are further independent issues, especially for multiple language errors.
${coachingRules}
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

function casualEnding(transcript: string) {
  // Only inspect terminal words in the speaker's own voice, not reported speech.
  const speech = transcript.normalize("NFC")
    .replace(/“[^”]*”|‘[^’]*’|"[^"]*"|'[^']*'|「[^」]*」/gu, " ")
    // A transcribed pause can split a polite ending (편해…요) or an auxiliary (해야 ↵ 합니다).
    .replace(/(?:\.{2,}|…+|\r?\n)\s*(?=요(?:\s|[.!?。！？…]|$)|합니다|됩니다)/gu, " ");
  const words = speech.match(/[가-힣]+(?=[ \t]*(?:[.!?。！？…]|\r?\n|$))/gu) ?? [];
  return words.find(word =>
    !/(?:분야|시야|심야)$/.test(word) &&
    !/^(?:올해|새해|매해|이해|오해|피해|위해|대해|통해|비해)$/.test(word) &&
    /(?:해|돼|야|좋아|있어|없어|같아|맞아|많아|싫어|쉬워|어려워|했어|됐어|겠어|잖아|거든)$/.test(word)
  );
}

function speakingCheck(value: unknown, domain: string, maximum: number, t: typeof english, informal?: string) {
  const item = object(value, domain);
  if (!Array.isArray(item.met) || !Array.isArray(item.deductions)) {
    throw new Error("Invalid checklist: " + domain);
  }
  const met = item.met.map(entry => text(entry, domain))
    .filter(entry => !informal || !/\b(?:formal|polite|register|honorifics?)\b/i.test(entry))
    .join(", ") || t.none;
  let remaining = maximum;
  const losses = item.deductions.map(entry => {
    const loss = object(entry, domain);
    const points = score(loss.points, remaining, domain);
    remaining -= points;
    return `${text(loss.reason, domain)} (-${points}${t.pt})`;
  });
  // Charge only the gap to the ceiling. Existing stricter deductions stand.
  if (informal && remaining > 45) {
    losses.push(`Language: casual sentence ending “${informal}” (-${remaining - 45}${t.pt})`);
    remaining = 45;
  }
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

// These common forms can be fixed locally even when the model just echoes the audio.
const readings = new Map([
  ["많아졌습니다", "마나젇씀니다"],
  ["많아졌어요", "마나저써요"],
  ["많이", "마니"],
  ["집에서", "지베서"],
  ["있습니다", "읻씀니다"],
  ["있어요", "이써요"],
]);

function pronunciationGuide(original: string, improved: string) {
  const last = original.match(/([가-힣]+)[\s.!?。！？…]*$/u)?.[1];
  const reading = last && readings.get(last);
  if (reading) return original.replace(/[\s.!?。！？…]+$/u, "") + " [" + reading + "]";
  // Require a real Hangul target and a separate phonetic cue, not a bracketed echo.
  const guide = improved.match(/^([^[\]]+)\[([가-힣][가-힣 ·ː-]*)\][.!?。！？…]*$/u);
  if (!guide || !/[가-힣]/.test(guide[1])) return;
  const sounds = guide[2].replace(/[ ·ː-]/g, "");
  if (guide[1].replace(/[^가-힣]/g, "").endsWith(sounds)) return;
  return improved;
}

function excerptKey(value: string) {
  return value.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "");
}

function selectCoaching(values: unknown[], transcript: string) {
  const speech = excerptKey(transcript);
  const seen = new Set<string>();
  const cards: SpeakingCoachingItem[] = [];
  // Prefer a wording correction over a filler suggestion for the same excerpt.
  for (const area of ["Pronunciation", "Grammar", "Fluency"] as const) {
    let count = 0;
    for (const value of values) {
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      const item = object(value, "coachingItem");
      if (item.area !== area || typeof item.original !== "string" || typeof item.tip !== "string") continue;
      // The heard form can include an ASR pronunciation annotation, as in the kiosk demo.
      const original = item.original.replace(/\s*\[[가-힣 ·ː-]+\]/gu, "").trim();
      const tip = item.tip.trim();
      const excerpt = excerptKey(original);
      const key = excerpt.replace(/([가-힣]{2,})(?:은|는|이|가|을|를)$/u, "$1");
      if (!tip || !/[가-힣]/.test(original) || !speech.includes(excerpt) || seen.has(key)) continue;
      const proposed = typeof item.improved === "string" ? item.improved.trim() : "";
      const improved = area === "Pronunciation" ? pronunciationGuide(original, proposed) : proposed;
      if (!improved || !/[가-힣]/.test(improved) || improved === original) continue;
      seen.add(key);
      count++;
      const id = "spk-" + area.toLowerCase() + (count > 1 ? "-" + count : "");
      cards.push({ id, area, original, improved, tip });
    }
  }
  // Preserve the three existing IDs and display order before adding further independent issues.
  const first = areas.flatMap(area => cards.filter(card => card.area === area).slice(0, 1));
  return [...first, ...cards.filter(card => !first.includes(card))].slice(0, 5);
}

async function coachingItems(raw: unknown, transcript: string, info: { route: string }) {
  const values = Array.isArray(raw) ? raw : [];
  let cards = selectCoaching(values, transcript);
  const missing = areas.filter(area => !cards.some(card => card.area === area));
  if (missing.length) {
    // One text-only repair. Do not resubmit audio, regrade, or invent acoustic evidence.
    const repair = await generate(
      "Complete the missing coaching areas only. Return {coachingItems:[{area,original,improved,tip}]}. " +
      "Choose unused excerpts from the transcript. Provide practice cues without inferring sound errors. " +
      coachingRules,
      { text: JSON.stringify({ transcript, missing, used: cards.map(card => card.original) }) }, info,
    );
    if (Array.isArray(repair.coachingItems)) {
      cards = selectCoaching([...values, ...repair.coachingItems], transcript);
    }
  }
  if (areas.some(area => !cards.some(card => card.area === area))) throw new Error("Incomplete coaching");
  return cards;
}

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
  const informal = casualEnding(transcript);
  const criteria = {
    pronunciationClarity: criterion(speakingCheck(c.pronunciationClarity, t.pronunciation, 65, t),
      "pronunciation_clarity", t.clarity, "발음 및 명료도", 65),
    fluencyPauses: criterion(speakingCheck(c.fluencyPauses, t.fluency, 65, t),
      "fluency_pauses", t.pauses, "유창성 및 휴지", 65),
    contentGrammar: criterion(speakingCheck(c.contentGrammar, t.content, 70, t, informal),
      "content_grammar", t.grammar, "내용 및 문법", 70),
  };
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
    coachingItems: await coachingItems(data.coachingItems, transcript, info),
    modelAnswer: { text: text(answer.text, "modelAnswer.text"), estimatedSeconds: score(answer.estimatedSeconds, question.speakSeconds, "modelAnswer.estimatedSeconds") },
    recordedDurationSeconds: seconds,
    usedSampleAudio: false,
    gradedAt: new Date().toISOString(),
  };
  return result;
}
