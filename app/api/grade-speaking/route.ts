import { getSpeakingQuestionById } from "@/data/mockSpeaking";
import { criterion, gradeInfo, gradingError, object, score, text, toBase64 } from "@/lib/gemini";
import { rateLimit } from "@/lib/rateLimit";
import type { SpeakingCoachingItem, SpeakingGradeResult } from "@/types/speaking";
import { generate, parseFeedbackLanguage, translate, type FeedbackLanguage } from "@/lib/grading";

const english = {
  pt: " pt",
  pronunciation: "Delivery (pronunciation)", fluency: "Delivery (fluency)",
  content: "Content & task / Language", clarity: "Pronunciation & Clarity",
  pauses: "Fluency & Pauses", grammar: "Content & Grammar",
};

const mimeTypes = new Set(["audio/webm", "audio/mp4", "audio/ogg", "audio/wav"]);
const maxAudioBytes = 10 * 1024 * 1024;
const areas = ["Pronunciation", "Fluency", "Grammar"] as const;
type SpeakingSet = NonNullable<ReturnType<typeof getSpeakingQuestionById>>;

const topics: Record<string, string[]> = {
  "task6-kiosk": ["키오스크", "무인", "주문", "매장", "기계", "단말기"],
  "task6-remote": ["재택", "원격", "근무", "출퇴근", "회사", "집에서 일"],
  "task6-early-edu": ["조기", "외국어", "영어", "교육", "어린이", "아이", "유아", "초등"],
};

// Only use verified forms. Do not extrapolate across inflections.
const readings = new Map([
  ["많아졌습니다", "마나젇씀니다"], ["많아졌어요", "마나저써요"],
  ["확대하다", "확때하다"], ["편리하다", "펼리하다"],
  ["효율적", "효율쩍"], ["외국어", "외구거"],
  ["많이", "마니"], ["집에서", "지베서"], ["있습니다", "읻씀니다"], ["있어요", "이써요"],
]);

const coachingRules = `Each coaching item has area (Pronunciation, Fluency or Grammar), original,
improved and tip. Use a DIFFERENT short, exact Korean transcript excerpt for each original.
Do not reuse a phrase across areas, even with different punctuation, spacing or particles.
For Pronunciation choose a short target heard in the audio. Only these exact readings are verified:
${Array.from(readings, ([word, reading]) => word + " [" + reading + "]").join(", ")}.
For any other form suggest phrasing with /, final intonation or clear articulation.
Never invent a reading, explain a phonological rule, or claim an error without audible evidence.
Keep brackets out of explanations. Keep proposed corrections out of quotes of heard speech.
For Fluency, target a distinct hesitation, filler or break in phrasing. For Grammar, cover
register shifts, missing particles or fragmented clauses, and disrespectful vocabulary as
separate issues where present. For example, reserve 늙은 아저씨들은 for a respectful wording
change to 어르신들은, not a second fluency card. Use only examples the speaker actually said.
Give improved in Korean and actionable tips in English. For strong responses give specific
practice suggestions rather than inventing errors.`;

function rubric(set: SpeakingSet) {
  // Only send the exam prompt, never demo speech or feedback.
  const question = set.prompt;
  return `TOPIK Speaking Task ${question.taskNumber} — grade ONLY ${question.id}: ${question.titleKo}
Required checkpoints: ${question.checkpoints.map(check => check.labelKo).join(" | ")}
Selected prompt: ${JSON.stringify(question)}
Never substitute the topic of the recording for the selected prompt. Check relevance before
awarding task credit. Mark offTopic true only when clearly unrelated, not for a paraphrase,
a weak answer or an incomplete response. Unrelated Korean is still speech: transcribe it.
Do not insert words from the question into the transcript. Even for off-topic speech provide
coaching grounded in what was actually heard. The server handles task non-completion.
Transcribe ONLY audible Korean speech verbatim including hesitations. Never infer speech from the prompt.
Keep omitted particles, casual endings and word choice intact. Punctuate complete utterances.
For silence, noise or no recognizable Korean speech return only {"recognizedTranscript":""}.
Apply the NIIED TOPIK Speaking assessment criteria to Task 6 (의견 제시하기).
Evaluate the whole response using audible evidence in three domains:
- Delivery (발화 전달력): use ONLY the audio for pronunciationClarity and fluencyPauses. Judge pronunciation and intonation accuracy, articulation and clarity.
  Assess natural speech rate and fluency, including phrasing, pauses and disruptive hesitations.
- For contentGrammar use ONLY recognizedTranscript and the selected prompt. Ignore pace, audio
  length, accent and pauses. The same words warrant the same content and language assessment.
  Content and task completion (내용 및 과제 수행): for this advanced (5–6급) opinion task on
  a social issue, check how fully and appropriately the speaker addresses the actual question
  and its checkpoints. Assess relevance, development and coherent organization of the position,
  supporting reasons or examples, and a practical alternative or solution. Distinguish a bare
  suggestion such as "직원 있으면 좋겠어요" from a developed proposal explaining who does
  what, how and why. Credit a brief suggestion as present but undeveloped, not missing.
- Language use (언어 사용): assess the range, richness and precision of vocabulary and expressions,
  grammatical accuracy including particles, and register appropriate to a formal presentation.
  For Task 6, a casual or conversational ending in the speaker's own presentation (반말 or 해요체)
  requires a positive Language deduction in contentGrammar and a Grammar coaching card.
  Classify a change like “편해.” to “편합니다.” as Grammar, never Fluency or Pronunciation.
  Quote only the heard form in the deduction. Never award full language credit or praise
  consistent formality while correcting the speaker's register.
  Exclude quoted dialogue, formal polite endings and non-final connectives from register errors.
Weigh each issue by frequency, severity and impact on communication. Justify deductions with
specific evidence, without counting the same issue twice or assigning a fixed penalty for a word.
Map these judgments to MARU's practice scores: pronunciationClarity /65 and fluencyPauses /65
for delivery, and contentGrammar /70 for content and language, assessed separately in its checklist.
MARU practice anchors for Task 6 (not official per-item point allocations):
- Beginner list (often 15–25 seconds): disconnected very short clauses, elementary vocabulary,
  no logical links or developed reasons, predominantly informal. Target contentGrammar 15–30/70,
  fluencyPauses 20–35/65, total 20–89. Clear isolated words alone cannot demonstrate sustained
  delivery of a presentation. Assess the limited evidence, never invent pronunciation errors.
- Intermediate conversation (often 25–40 seconds): simple reasons, little development and
  mostly -아요/-어요/-해요. Target contentGrammar 35–50/70 and a Level 3–4 total of 90–129.
  Repeated casual speech is a pervasive register problem, not an isolated lapse.
- Advanced presentation (typically 50–80 seconds): clear stance, two or more developed reasons,
  transitions, concrete alternative and consistent -ㅂ니다/-습니다. Target 130–200 (Levels 5–6).
  A shorter but fully developed response can also qualify. One or two slips in an otherwise
  formal presentation merit Grammar coaching, not the beginner or intermediate profile.
Duration alone never determines the band. Distinguish listing points from developing them.
Use actual audio for clarity and pauses, and the transcript for development and formality.
Use short checklist fragments. In reasons, quote ONLY exact transcript spans for heard words.
Never quote corrected or hypothetical words as evidence. Do not speculate about sound changes.
Each criterion is {"met":string[],"deductions":[{"reason":string,"points":integer}]}.
The server formats the checklist from these two arrays. Prefix each contentGrammar
item with the localized equivalent of Content & task or Language. Give concrete examples or missing checkpoints.
Give positive integer losses without repeating points in the reason. Total losses cannot exceed
the criterion maximum. The server subtracts these losses from the maximum.
Use [] for no deductions at full marks. Keep summary consistent with the three checklists. Return
{recognizedTranscript:string,offTopic:boolean,summary:string,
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
        const { stage, status } = info as { route: string; stage?: string; status?: number };
        console.error("[Speaking Translate]", JSON.stringify({ language, stage, status }));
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

const offTopicReason = "Off-topic: Response does not address the selected prompt";
const insufficientReason = "Insufficient speech / Off-topic: Please speak in Korean addressing the prompt.";

function isOffTopic(id: string, transcript: string, modelFlag: unknown) {
  const speech = excerptKey(transcript);
  const hits = (words: string[]) => words.filter(word => speech.includes(excerptKey(word)));
  const selected = topics[id];
  if (!selected || hits(selected).length) return false;
  // A lone generic word (e.g. 아이 or 회사) is not enough to reject a paraphrase.
  return modelFlag === true || Object.entries(topics).some(([other, words]) => {
    if (other === id) return false;
    const matches = hits(words);
    return matches.length >= 2 || matches.some(word => /^(키오스크|재택|외국어)$/.test(word));
  });
}

// Korean in grading evidence must be verbatim, including bare tokens and quoted phrases.
// Reject the whole unsupported loss before doing arithmetic, not just its displayed quote.
function supported(value: string, speech: string) {
  const spans = value.normalize("NFC").match(/“[^”]*”|‘[^’]*’|"[^"]*"|(?<![a-z])'[^']*'|「[^」]*」|『[^』]*』|[가-힣]+/giu) ?? [];
  return spans.every(span => !/[가-힣]/.test(span) || speech.includes(excerptKey(span)));
}

function speakingCheck(value: unknown, domain: string, maximum: number, speech: string) {
  const item = object(value, domain);
  if (!Array.isArray(item.deductions)) throw new Error("Invalid deductions: " + domain);
  const met = (Array.isArray(item.met) ? item.met : [])
    .filter(entry => typeof entry === "string" && entry.trim() && supported(entry, speech))
    .join(", ");
  let remaining = maximum;
  const losses: string[] = [];
  for (const entry of item.deductions) {
    const loss = object(entry, domain);
    const reason = text(loss.reason, domain);
    if (!supported(reason, speech)) continue;
    const points = score(loss.points, remaining, domain);
    if (!points) continue;
    remaining -= points;
    losses.push(reason + " (-" + points + english.pt + ")");
  }
  return {
    score: remaining,
    feedback: [
      met && "✓ Met: " + domain + " — " + met,
      losses.length > 0 && "✗ Deductions: " + losses.join(", "),
    ].filter(Boolean).join(" | ") || domain,
  };
}

// Reuse only text-dependent judgments across recordings. Never reuse delivery or audio tips.
const contentGrades = new Map<string, {
  offTopic: boolean;
  contentGrammar: SpeakingGradeResult["criteria"]["contentGrammar"];
}>();

export async function POST(request: Request) {
  const limited = rateLimit(request, "speaking");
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

  const info = gradeInfo("grade-speaking", request);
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
    return gradingError(info);
  }
}

class NoSpeech extends Error {}

function excerptKey(value: string) {
  return value.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "");
}

function phrasing(original: string) {
  const words = original.split(/\s+/);
  const boundary = words.slice(0, -1).findIndex(word => /(?:은|는|이|가|고|면|지만|서|데|,)$/.test(word));
  // Practise a pause after the whole chunk rather than forcing a break inside it.
  if (boundary < 0) return original + " /";
  words.splice(boundary + 1, 0, "/");
  return words.join(" ");
}

// Generate both strings from the same source. Never pass through model phonetics or rules.
function pronunciationGuide(original: string) {
  const phrase = original.replace(/[\s.!?。！？…]+$/u, "");
  const target = phrase.split(/\s+/).at(-1)!;
  const reading = readings.get(target);
  if (reading) return {
    improved: phrase + " [" + reading + "]",
    tip: "Practise “" + target + "” as [" + reading + "] slowly, then repeat it at normal speed.",
  };
  return {
    improved: phrasing(original),
    tip: "Practise slowly, pause briefly at /, and articulate each syllable clearly.",
  };
}

function informalEnding(value: string) {
  const word = value.trim().match(/[가-힣]+(?=[.!?。！？…]*$)/u)?.[0];
  if (!word || /^(?:올해|새해|위해|대해|통해|비해|이해|피해|분야|시야|필요|중요|주요|수요|개요|동요|민요|소요|강요)$/u.test(word)) return;
  if (/(?:해|돼|거야|이야|좋아|같아|있어|없어|많아|쉬워|어려워|했어|됐어|겠어|잖아|거든|요|죠)$/u.test(word)) return word;
}

// These are conservative MARU practice profiles. Use the speaker's own completed
// utterances, not quoted dialogue, client-supplied seconds or a single keyword.
function speechProfile(ownWords: string) {
  // ASR sometimes omits periods between polite endings.
  const sentences = ownWords.split(/[.!?。！？…\n]+|(?<=요|죠|니다)\s+/u)
    .map(s => s.trim()).filter(s => /[가-힣]/.test(s));
  const informal = sentences.map(informalEnding).filter((w): w is string => !!w);
  const formal = sentences.filter(s => /(?:니다|니까)$/u.test(s)).length;
  const dominant = informal.length >= 3 && informal.length * 3 >= sentences.length * 2
    && formal * 4 <= sentences.length;
  const sizes = sentences.map(s => s.split(/\s+/).length);
  const syllables = (ownWords.match(/[가-힣]/gu) ?? []).length;
  const links = /때문|따라서|하지만|그런데|그래서|반면|그러나|(?:으)?므로|[가-힣](?:아서|어서|해서|다면|지만|는데|면서|니까|면)\s/u;
  const list = dominant && syllables <= 100 && !links.test(ownWords)
    && sizes.every(size => size <= 5) && sizes.filter(size => size <= 3).length >= sizes.length * 0.75;
  const simple = dominant && !list && syllables <= 165 && sizes.every(size => size <= 10)
    && sizes.filter(size => size <= 6).length >= sizes.length * 0.75;
  return { informal, dominant, list, simple };
}

function formalEnding(word: string) {
  return word.replace(/같아요?$/, "같습니다").replace(/해요?$/, "합니다")
    .replace(/있어요?$/, "있습니다").replace(/없어요?$/, "없습니다")
    .replace(/돼요?$/, "됩니다").replace(/겠어요?$/, "겠습니다").replace(/좋아요?$/, "좋습니다")
    .replace(/많아요$/, "많습니다").replace(/이에요$/, "입니다").replace(/예요$/, "입니다")
    .replace(/어려워요?$/, "어렵습니다").replace(/쉬워요?$/, "쉽습니다");
}

function coachingItems(raw: unknown, transcript: string) {
  const speech = excerptKey(transcript);
  const ownWords = transcript.replace(/“[^”]*”|‘[^’]*’|"[^"]*"|'[^']*'|「[^」]*」|『[^』]*』/gu, " ");
  const profile = speechProfile(ownWords);
  const ending = profile.informal[0];
  let registerEvidence = ending;
  const seen = new Set<string>();
  const first = new Map<SpeakingCoachingItem["area"], SpeakingCoachingItem>();
  const extra: SpeakingCoachingItem[] = [];
  function add(area: SpeakingCoachingItem["area"], original: string, improved: string, tip: string) {
    const excerpt = excerptKey(original);
    const key = excerpt.replace(/([가-힣]{2,})(?:은|는|이|가|을|를)$/u, "$1");
    if (!/[가-힣]/.test(original) || !speech.includes(excerpt) || seen.has(key)) return;
    if (area === "Pronunciation") {
      ({ improved, tip } = pronunciationGuide(original));
    } else {
      if (!/[가-힣]/.test(improved) || /[\[\]]/.test(improved)) return;
      if (!tip || /[\[\]]|palatalization|nasalization|tensification/i.test(tip)
          || !supported(tip, speech + "|" + excerptKey(improved))) {
        tip = area === "Grammar" ? "Compare the wording and practise the revised sentence."
          : "Practise this phrase at a steady pace.";
      }
    }
    if (improved === original) return;
    seen.add(key);
    const id = "spk-" + area.toLowerCase();
    const card = { id, area, original, improved, tip };
    if (!first.has(area)) first.set(area, card);
    else extra.push({ ...card, id: id + "-" + (extra.length + 2) });
  }

  // Reclassify before grouping, assigning IDs or repairing missing areas. Only count
  // verbatim speech, never a hypothetical rewrite or a quoted character's dialogue.
  const ownSpeech = excerptKey(ownWords);
  const values = (Array.isArray(raw) ? raw : []).flatMap(value => {
    const source = value?.original ?? value?.heard;
    if (typeof source !== "string") return [];
    const original = source.replace(/\s*\[[가-힣 ·ː-]+\]/gu, "").trim();
    const rewrite = value.improved ?? value.corrected;
    const improved = typeof rewrite === "string" ? rewrite.trim() : "";
    const tip = value.tip ?? value.explanation;
    if (!/[가-힣]/.test(original) || !speech.includes(excerptKey(original))) return [];
    const formalRewrite = informalEnding(original) && /니다[.!?。！？…]*$/u.test(improved);
    const registerTip = typeof tip === "string" &&
      /\b(?:register|informal|casual|formality|formal (?:style|endings?|tone|speech)|honorifics?)\b|격식체|반말|해요체|비격식|구어체/iu.test(tip);
    const correction = (formalRewrite || registerTip) && ownSpeech.includes(excerptKey(original))
      && improved !== original && /[가-힣]/.test(improved) && !/[\[\]]/.test(improved);
    if (correction) registerEvidence ??= original;
    return [{ area: value.area, original, improved,
      tip: typeof tip === "string" ? tip.trim() : "", correction }];
  });
  // Reserve the excerpt for Grammar even when another card repeats it.
  for (const value of values) {
    if (value.correction) add("Grammar", value.original, value.improved, value.tip);
  }
  for (const word of profile.informal) {
    if (first.has("Grammar")) break;
    add("Grammar", word, formalEnding(word), "Use a formal ending consistently throughout the presentation.");
  }
  for (const area of ["Pronunciation", "Grammar", "Fluency"] as const) {
    for (const value of values) {
      if (!value.correction && value.area === area) add(area, value.original, value.improved, value.tip);
    }
  }

  // A missing auxiliary card must never invalidate a score. Use practice prompts based on
  // actual excerpts and allow fewer cards if there is too little speech for distinct examples.
  const words = transcript.match(/[가-힣]+/gu) ?? [];
  const sentences = transcript.split(/[.!?。！？…\n]+/u).map(s => s.trim()).filter(Boolean);
  if (!first.has("Pronunciation")) {
    const targets = [...words.filter(word => readings.has(word)), ...words];
    for (const word of targets) {
      add("Pronunciation", word, "", "");
      if (first.has("Pronunciation")) break;
    }
  }
  if (!first.has("Fluency")) {
    for (const phrase of sentences) {
      if (!/\s/.test(phrase)) continue;
      add("Fluency", phrase, phrasing(phrase), "Pause briefly at / and keep a steady pace.");
      if (first.has("Fluency")) break;
    }
  }
  if (!first.has("Grammar")) {
    for (const phrase of [...sentences.reverse(), ...words]) {
      add("Grammar", phrase, "제 의견을 뒷받침하는 근거는 다음과 같습니다.",
        "Try introducing a supporting reason with this formal transition.");
      if (first.has("Grammar")) break;
    }
  }
  const cards = [...areas.flatMap(area => first.get(area) ?? []), ...extra].slice(0, 5);
  return { cards, registerEvidence, profile };
}

async function gradeAudio(question: SpeakingSet, bytes: ArrayBuffer, mime: string, seconds: number, info: { route: string }) {
  const instructions = rubric(question) + `
Grade once in English. The server computes the final score and level. Do not estimate either in prose.
Write all explanatory text naturally in English.
Every coachingItems[].tip, summary, criteria.*.met[] and criteria.*.deductions[].reason must be
entirely in English, including pronunciation advice, strengths and suggestions for improvement.
Never write explanatory sentences in Korean. Within explanations, allow Korean only in short
verbatim quotes inside quotation marks.
Keep recognizedTranscript, coachingItems[].original, coachingItems[].improved and modelAnswer.text
in Korean. Preserve JSON keys and coachingItems[].area (Pronunciation, Fluency, Grammar).
Before returning JSON, check every tip and checklist item and rewrite any noncompliant prose in English.`;
  const audio = { inline_data: { mime_type: mime, data: toBase64(bytes) } };
  return generate(instructions, audio, info, data => assembleGrade(question, data, seconds), "audio");
}

const speakingCutoffs = [20, 50, 90, 110, 130, 160] as const;

function limitCriterion<T extends { score: number; feedback: string }>(
  item: T, ceiling: number, reason: string, keepPraise = true,
): T {
  if (item.score <= ceiling) return item;
  const previous = item.feedback.split(" | ").filter(line => keepPraise || line.startsWith("✗"));
  previous.push(`✗ Deductions: ${reason} (-${item.score - ceiling} pt)`);
  return { ...item, score: ceiling, feedback: previous.join(" | ") };
}

// A list of isolated words cannot demonstrate sustained Task 6 delivery. When the
// combined evidence exceeds the practice band, preserve the relative audio marks
// within the remaining points. Never raise a score or invent a pronunciation fault.
function calibrateDelivery(
  profile: ReturnType<typeof speechProfile>,
  clarity: SpeakingGradeResult["criteria"]["pronunciationClarity"],
  fluency: SpeakingGradeResult["criteria"]["fluencyPauses"],
  contentScore: number,
) {
  if (!contentScore || (!profile.list && !profile.simple)) {
    return { pronunciationClarity: clarity, fluencyPauses: fluency };
  }
  const nextBand = profile.list ? speakingCutoffs[2] : speakingCutoffs[4];
  const budget = nextBand - 1 - contentScore;
  const available = clarity.score + fluency.score;
  const proportional = available > budget ? Math.round(fluency.score * budget / available) : fluency.score;
  const flow = profile.list ? Math.min(fluency.score, 35, Math.max(20, proportional)) : proportional;
  const reason = profile.list
    ? "Task 6: isolated phrases give limited evidence of sustained delivery. Link your ideas into complete sentences."
    : "Task 6: brief conversational points give limited evidence of sustained delivery. Develop your reasons with examples.";
  return {
    pronunciationClarity: limitCriterion(clarity, budget - flow, reason),
    fluencyPauses: limitCriterion(fluency, flow, reason),
  };
}

function assembleGrade(question: SpeakingSet, data: Record<string, unknown>, seconds: number): SpeakingGradeResult {
  const t = english;
  const raw = data.recognizedTranscript ?? data.transcript;
  if (typeof raw !== "string") throw new Error("Missing transcript");
  const transcript = raw.trim().normalize("NFC");
  if (!/[가-힣]/.test(transcript)) throw new NoSpeech();
  const hangulCount = (transcript.match(/[가-힣]/g) ?? []).length;
  const insufficientSpeech = hangulCount < 15;
  const speech = excerptKey(transcript);
  const contentKey = question.id + ":" + transcript.replace(/\s+/gu, " ");
  const prior = contentGrades.get(contentKey);
  const offTopic = prior?.offTopic ?? isOffTopic(question.id, transcript, data.offTopic);
  const { cards, registerEvidence, profile } = coachingItems(data.coachingItems, transcript);
  // MARU treats a clearly unrelated response as a non-attempt, while still coaching the speech.
  // Do not report delivery errors or require numeric evidence for an unscored attempt.
  const c = (offTopic || insufficientSpeech) ? {} : object(data.criteria, "criteria");
  const rawContentGrammar = prior?.contentGrammar ?? criterion(
    offTopic
      ? { score: 0, feedback: "✗ " + offTopicReason + " (-70 pt)" }
      : insufficientSpeech
        ? { score: 0, feedback: "✗ " + insufficientReason + " (-70 pt)" }
        : speakingCheck(c.contentGrammar, t.content, 70, speech),
    "content_grammar", t.grammar, "내용 및 문법", 70,
  );
  const nonAttempt = !offTopic && (insufficientSpeech || rawContentGrammar.score === 0);
  const contentCeiling = profile.list ? 30 : profile.simple ? 50 : profile.dominant ? 52
    : registerEvidence ? rawContentGrammar.maxScore - 1 : rawContentGrammar.maxScore;
  const registerReason = profile.dominant
    ? "Language: Predominantly conversational endings including “" + registerEvidence + "”."
      + (profile.list ? " Ideas are listed without supporting reasons."
        : profile.simple ? " Reasons are only briefly developed." : "")
    : "Language: Inconsistent register in “" + registerEvidence + "”";
  const contentGrammar = nonAttempt
    ? criterion({ score: 0, feedback: "✗ " + insufficientReason + " (-70 pt)" },
        "content_grammar", t.grammar, "내용 및 문법", 70)
    : limitCriterion(rawContentGrammar, contentCeiling, registerReason, false);
  const unscored = { score: 0, feedback: "✗ Off-topic: No delivery credit because the selected task was not attempted." };
  const pronunciationClarity = criterion(
    offTopic ? unscored
      : nonAttempt ? { score: 0, feedback: "✗ " + insufficientReason + " (-65 pt)" }
        : speakingCheck(c.pronunciationClarity, t.pronunciation, 65, speech),
    "pronunciation_clarity", t.clarity, "발음 및 명료도", 65);
  const fluencyPauses = criterion(
    offTopic ? unscored
      : nonAttempt ? { score: 0, feedback: "✗ " + insufficientReason + " (-65 pt)" }
        : speakingCheck(c.fluencyPauses, t.fluency, 65, speech),
    "fluency_pauses", t.pauses, "유창성 및 휴지", 65);
  if (!prior || contentGrammar.score < rawContentGrammar.score) {
    contentGrades.set(contentKey, { offTopic, contentGrammar });
    if (contentGrades.size > 128) contentGrades.delete(contentGrades.keys().next().value!);
  }
  const criteria = {
    ...calibrateDelivery(profile, pronunciationClarity, fluencyPauses, contentGrammar.score),
    contentGrammar,
  };
  const answer = data.modelAnswer && typeof data.modelAnswer === "object" && !Array.isArray(data.modelAnswer)
    ? object(data.modelAnswer, "modelAnswer") : {};
  const duration = typeof answer.estimatedSeconds === "string" ? Number(answer.estimatedSeconds) : answer.estimatedSeconds;
  const modelAnswer = !(offTopic || nonAttempt) && typeof answer.text === "string" && /[가-힣]/.test(answer.text) && typeof duration === "number"
      && Number.isFinite(duration) && duration >= 1 && duration <= question.speakSeconds
    ? { text: answer.text.trim(), estimatedSeconds: Math.round(duration) } : question.demoResult.modelAnswer;
  const summary = offTopic
    ? offTopicReason + ". No task credit was awarded. Use the delivery tips and try “" + question.titleKo + "” again."
    : nonAttempt
      ? insufficientReason + " No task credit was awarded. Try “" + question.titleKo + "” again."
      : profile.list
        ? "State your position, connect each point to a reason and use formal presentation endings."
      : profile.simple
        ? "Use formal endings and develop each point with a concrete example and a practical solution."
      : profile.dominant || contentGrammar.score < rawContentGrammar.score
        ? "Use a consistent formal register throughout your presentation. Review “" + registerEvidence + "”."
      : !prior && typeof data.summary === "string" && data.summary.trim() && supported(data.summary, speech)
        ? data.summary.trim() : "Review your delivery and the task checklist below, then practise the highlighted phrases.";
  const totalScore = Object.values(criteria).reduce((sum, item) => sum + item.score, 0);
  // SpeakingResultsSection.SPEAKING_LEVEL_CUTOFFS
  const level = speakingCutoffs.filter(cutoff => totalScore >= cutoff).length;
  const result: SpeakingGradeResult = {
    totalScore,
    maxScore: 200,
    estimatedLevel: level ? `Level ${level}` : "Below Level 1",
    summary, criteria, recognizedTranscript: transcript,
    coachingItems: cards,
    modelAnswer,
    recordedDurationSeconds: seconds,
    usedSampleAudio: false,
    gradedAt: new Date().toISOString(),
  };
  return result;
}
