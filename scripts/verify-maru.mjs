import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Run the production TypeScript handlers directly on Node 22.24+ with the app's @/ alias.
registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith("@/")) return next(specifier, context);
    const url = new URL("../" + specifier.slice(2) + ".ts", import.meta.url);
    return { url: url.href, format: "module-typescript", shortCircuit: true };
  },
});

const { WRITING_QUESTIONS: writing, Q53_QUESTION } = await import("@/data/mockQuestion");
const { SPEAKING_QUESTIONS: speaking, SPEAKING_TASK4_QUESTION, getLocalizedSpeakingDemo } = await import("@/data/mockSpeaking");
const { translationMask } = await import("@/lib/grading");
const { cleanTtsText, MAX_TTS_TEXT_LENGTH } = await import("@/lib/ttsText");
const { breakdownLabels, resolveModelAnswerBreakdown, resolveWritingModelAnswer } = await import("@/lib/modelAnswerBreakdown");
const {
  TOPIK_SCHEDULE_2027,
  getKstDateString,
  getUpcomingTopikExams,
} = await import("@/data/topikSchedule2027");
const { POST: grade } = await import("@/app/api/grade/route");
const { POST: record } = await import("@/app/api/grade-speaking/route");
const { POST: join } = await import("@/app/api/waitlist/route");
const { POST: beta } = await import("@/app/api/beta-feedback/route");
const { trackEvent } = await import("@/lib/analytics");
const { POST: synthesize } = await import("@/app/api/tts/route");

function nonempty(...values) {
  for (const value of values) assert.ok(typeof value === "string" && value.trim(), "Missing text field");
}
function checkScore(result, max) {
  const criteria = Object.values(result.criteria);
  assert.equal(criteria.length, 3);
  assert.equal(result.maxScore, max);
  assert.equal(criteria.reduce((sum, c) => sum + c.maxScore, 0), max);
  assert.equal(criteria.reduce((sum, c) => sum + c.score, 0), result.totalScore);
  for (const c of criteria) {
    assert.ok(Number.isInteger(c.score) && c.score >= 0 && c.score <= c.maxScore);
    nonempty(c.feedback);
    if (max === 30 && c.score === c.maxScore) {
      assert.match(c.feedback, /^✓ Met: /);
      assert.doesNotMatch(c.feedback, /✗|Missing:|Issue:|Deductions:|\(-0 pt\)|\bnone\b/i);
    }
  }
  if (max === 30) {
    const task = result.criteria.taskCompletion;
    const displayed = [...task.feedback.matchAll(/\(-(\d+) pt\b/g)].reduce((sum, m) => sum + Number(m[1]), 0);
    assert.equal(displayed, task.maxScore - task.score, task.feedback);
  }
}

assert.deepEqual(writing.map(q => q.id), ["q53-ebook", "q53-lunch", "q53-travel"]);
assert.deepEqual(speaking.map(q => q.id), ["task6-kiosk", "task6-remote", "task6-early-edu"]);
assert.equal(new Set([...writing, ...speaking].map(q => q.id)).size, 6);
for (const q of [...writing, ...speaking]) {
  nonempty(q.titleKo, q.titleEn, q.instructionKo, q.instructionEn, q.formatLabel, q.modelAnswer);
  assert.equal(q.prompt.id, q.id);
  assert.equal("modelAnswerBreakdown" in q.prompt, false);
  const b = q.modelAnswerBreakdown;
  assert.ok(b && b.structure.flow.length >= 4 && b.structure.connectors.length >= 3, q.id);
  nonempty(b.structure.summary, b.register.badge, b.register.summary, b.strategyTip.title, b.strategyTip.summary);
  assert.ok(b.expressions.length >= 3 && b.expressions.length <= 4, q.id);
  assert.ok(b.register.endings.length >= 3, q.id);
  for (const connector of b.structure.connectors) {
    assert.ok(q.modelAnswer.includes(connector), `${q.id} missing connector: ${connector}`);
  }
  for (const expr of b.expressions) {
    nonempty(expr.phraseKo, expr.meaningEn);
    assert.ok(q.modelAnswer.includes(expr.phraseKo), `${q.id} missing expr: ${expr.phraseKo}`);
  }
  const mode = speaking.includes(q) ? "speaking" : "writing";
  for (const lang of ["en", "ja", "zh", "vi", "id"]) {
    const labels = breakdownLabels[lang];
    const view = resolveModelAnswerBreakdown(b, q.modelAnswer, mode, q.modelAnswer, lang);
    const actual = mode === "speaking" ? "우선 편리합니다. 반면 어려워요." : "우선 증가했다. 반면 줄었어요.";
    const dynamic = resolveModelAnswerBreakdown(b, actual, mode, q.modelAnswer, lang);
    assert.equal(dynamic.register.summary, labels.count(1, 2, b.register.badge));
    assert.deepEqual(view.expressions.map(e => e.phraseKo), b.expressions.map(e => e.phraseKo));
    assert.deepEqual(view.structure.connectors, b.structure.connectors);
    assert.deepEqual(view.register.endings, b.register.endings);
    assert.equal(view.structure.flow.length, b.structure.flow.length);
    nonempty(...view.structure.flow, view.structure.summary, view.register.summary, view.strategyTip.title,
      view.strategyTip.summary, ...view.expressions.map(e => e.meaning));
    if (lang !== "en") {
      for (const key of ["heading", "analysis", "structure", "expressions", "recommended", "note", "register", "strategy"]) {
        nonempty(labels[key]);
        assert.notEqual(labels[key], breakdownLabels.en[key]);
      }
      assert.notEqual(view.structure.summary, b.structure.summary);
      assert.notEqual(view.register.summary, b.register.summary);
      assert.notEqual(view.strategyTip.summary, b.strategyTip.summary);
      view.expressions.forEach((e, i) => assert.notEqual(e.meaning, b.expressions[i].meaningEn));
    }
    if (lang === "ja") assert.doesNotMatch(JSON.stringify([labels, view, dynamic]), /登録/);
    if (mode === "speaking") {
      assert.match(labels.recording, /55–75/);
      assert.match(view.strategyTip.summary, /55–75/);
    }
  }
}
console.log("PASS  Six model answers in five languages, dynamic counts, Korean examples and pacing");
const dynamicSpeaking = resolveModelAnswerBreakdown(
  speaking[0].modelAnswerBreakdown,
  "우선 무인 매장은 편리합니다. 반면에 어르신들은 어려워합니다. 따라서 안내 인력이 필요합니다.",
  "speaking",
  speaking[0].modelAnswer,
);
assert.equal(dynamicSpeaking.isDynamic, true);
assert.deepEqual(dynamicSpeaking.structure.connectors, ["우선", "반면에", "따라서"]);
assert.deepEqual(dynamicSpeaking.register.endings, ["편리합니다", "어려워합니다", "필요합니다"]);
assert.match(dynamicSpeaking.register.summary, /All 3 sentences/);
const expectedFigures = [
  [[2021, 28], [2023, 44], [2025, 63]],
  [[2020, 68], [2025, 45], [2020, 20], [2025, 36], [2020, 12], [2025, 19]],
  [[2021, 58], [2025, 34], [2021, 27], [2025, 42], [2021, 15], [2025, 24]],
];
// Known excerpts from these six fixtures only. Semantic assessment remains the model's job.
const evidence = [
  { mobile: "모바일 기기", subscription: "월정액", outlook: "오디오북" },
  { firstCause: "외식 물가", secondCause: "혼자", outlook: "간편식" },
  { firstCause: "SNS", secondCause: "드라마", outlook: "한국의 일상" },
];
for (const [i, q] of writing.entries()) {
  assert.deepEqual([q.questionNumber, q.points, q.minChars, q.maxChars], [53, 30, 200, 300]);
  nonempty(q.sampleEssay, q.source, q.outlook, ...q.causes, ...q.groundTruth.causeLabels);
  assert.equal(q.causes.length, 2);
  assert.equal(q.groundTruth.causeLabels.length, 2);
  assert.equal(q.groundTruth.source, q.source);
  assert.deepEqual(q.groundTruth.causes, q.causes);
  assert.equal(q.groundTruth.outlook, q.outlook);
  assert.deepEqual(q.groundTruth.figures.map(p => [+p.year, p.value]), expectedFigures[i]);
  assert.deepEqual(q.chartData.map(p => [parseInt(p.year), p.value]), expectedFigures[i]);
  if (i) assert.equal(new Set(q.chartData.map(p => p.category)).size, 3);
  for (const essay of [q.sampleEssay, q.modelAnswer]) {
    assert.ok(essay.length >= 200 && essay.length <= 300, q.id);
    assert.ok(essay.includes(q.source));
    for (const phrase of Object.values(evidence[i])) assert.ok(essay.includes(phrase), phrase);
  }
}
for (const q of speaking) {
  assert.deepEqual([q.taskNumber, q.prepSeconds, q.speakSeconds], [6, 70, 80]);
  nonempty(q.scenarioKo, q.sampleTranscript, q.taskTypeKo, q.taskTypeEn);
  assert.equal(q.checkpoints.length, 3);
  for (const c of q.checkpoints) nonempty(c.labelKo, c.labelEn);
  const demo = q.demoResult;
  assert.equal(demo.recognizedTranscript, q.sampleTranscript);
  assert.equal(demo.modelAnswer.text, q.modelAnswer);
  assert.equal(demo.coachingItems.length, 3);
  for (const item of demo.coachingItems) nonempty(item.original, item.improved, item.tip);
  for (const seconds of [q.sampleDurationSeconds, demo.modelAnswer.estimatedSeconds]) {
    assert.ok(seconds > 0 && seconds <= 80);
  }
  checkScore(demo, 200);
}
console.log("PASS  Six question sets, chart metadata and demos");

const literals = [
  "20대", "28퍼밖에", "'-기 때문이다'", "때문에이다", "「자연스러운 표현」",
  "『발음』", "“올라갔다”", "‘한국어’", '"한국어"', "[마나젇씀니다]", "2025년",
  "28%", "35.5%", "7/7", "Level 6", "-습니다", "말할 수 있다", "68퍼센트",
  "28%에서", "ㄴ", "연음·비음화", "{{ 31 }}", "1인", "~기", "2021년 28%에서",
];
const mask = translationMask("ja");
for (const [i, literal] of literals.entries()) {
  const masked = mask.protect("Use " + literal);
  assert.equal(masked, "Use {{" + i + "}}", literal);
  assert.equal(mask.restore(masked, "使う {{ " + i + " }}"), "使う " + literal);
}
const contraction = mask.protect("You can't use '때문에이다' here.");
assert.match(contraction, /^You can't use \{\{\d+\}\} here\.$/);
for (let i = literals.length + 1; i < 31; i++) mask.protect("다");
const last = mask.protect("Avoid 28퍼밖에");
assert.equal(last, "Avoid {{31}}");
assert.equal(mask.restore(last, "避ける {{ 31 }}"), "避ける 28퍼밖에");
for (const bad of [last, "", null, "避ける", "韓国 {{30}}", "한글 {{31}}", "{{31}}", "避ける {{31}}{{31}}", "避ける {{31}} {{x}}"]) {
  assert.equal(mask.restore(last, bad), null);
}
console.log("PASS  " + literals.length + " masked literals, contractions, spaced and invalid tokens");

// Never read credentials or send submissions. Capture outbound calls for assertions outside route catch blocks.
process.env.GEMINI_API_KEY = "offline-test";
process.env.WAITLIST_WEBHOOK_URL = "https://formspree.io/f/offline";
const webhooks = [], prompts = [], translations = [];
const audioFailures = [];
const gradeFailures = [];
const gradeModels = [];
const speech = "키오스크가 많아졌습니다. 음... 그런데 주문은 간편합니다. 그리고 안내가 필요해요.";
const formalSpeech = speech.replace("필요해요", "필요합니다");
const speechCards = [
  { area: "Pronunciation", original: "많아졌습니다", improved: "많아졌습니다 [마나젇씀니다]",
    tip: "Practise the tense consonant and nasal sound in [마나젇씀니다]." },
  { area: "Fluency", original: "음... 그런데", improved: "반면에",
    tip: "Replace the filler with “반면에” to signal a contrast." },
  { area: "Grammar", original: "안내가 필요해요", improved: "안내가 필요합니다",
    tip: "Use “필요합니다” to keep the same register." },
];
let failTranslation = false;
let failTts = false;
let failTranslateModel = null;
let gradeFixture = {};
const ttsCalls = [];
const categoryTranslations = {
  Register: "文体", Grammar: "文法", Spacing: "分かち書き", Syntax: "構文",
  "Task Completion": "課題遂行", "Data Accuracy": "データの正確性",
};
let simulatedProviderError = null;
let fetchCount = 0;
globalThis.fetch = async (url, options) => {
  fetchCount++;
  const body = JSON.parse(options.body);
  if (String(url).startsWith("https://texttospeech.googleapis.com/v1/text:synthesize")) {
    ttsCalls.push({ url: String(url), body });
    if (failTts) {
      return new Response("upstream error with " + process.env.GOOGLE_TTS_API_KEY, { status: 500 });
    }
    return Response.json({ audioContent: Buffer.from("ID3-mock-mp3").toString("base64") });
  }
  if (url === process.env.WAITLIST_WEBHOOK_URL) {
    webhooks.push(body);
    return Response.json({});
  }
  if (simulatedProviderError) {
    const { status, error } = simulatedProviderError;
    return Response.json({ error }, { status });
  }
  const prompt = body.systemInstruction.parts[0].text;
  const part = body.contents[0].parts[0];
  let output;
  if (prompt.startsWith("Target language:")) {
    const requestedModel = String(url).match(/models\/([^:]+):/)?.[1];
    if (failTranslateModel && requestedModel === failTranslateModel) {
      failTranslateModel = null;
      return new Response(null, { status: 503 });
    }
    const input = JSON.parse(part.text);
    translations.push({ prompt, input });
    const retry = prompt.includes("Previous attempt");
    const localize = value => (retry ? "再訳 " : "翻訳 ") +
      (value.match(/\{\{\d+\}\}/g) ?? []).join(" ").replaceAll("{{", "{{ ").replaceAll("}}", " }}");
    output = Object.fromEntries(Object.entries(input).map(([key, value]) =>
      [key, Array.isArray(value) ? value.map(localize) : localize(value)]));
    if (input.tips && prompt.startsWith("Target language: Bahasa Indonesia")) {
      output.summary = "Language: Pilih bentuk resmi. " + output.summary;
      output.rubricFeedbacks[2] = "✓ Met: Content & task: lengkap, Language: sudah tepat | ✗ Deductions: " + output.rubricFeedbacks[2];
      output.tips = output.tips.map(t => "Language: Gunakan bentuk resmi. " + t);
    }
    if (input.categories) {
      output.categories = input.categories.map(category => categoryTranslations[category] ?? localize(category));
    }
    // A translated checklist must round-trip through the production token mask.
    if (input.rubricFeedbacks[0].includes("Incorrect figure:")) {
      output.rubricFeedbacks[0] = input.rubricFeedbacks[0]
        .replace("Met:", "達成:").replace("Incorrect figure:", "数値の誤り:")
        .replaceAll(" is ", " は ")
        .replace(" (check your figure)", "（数値を確認してください）");
    }
    const key = input.tips ? "tips" : "reasons";
    if (input[key].length && (!retry || failTranslation)) output[key][0] = input[key][0];
    if (!retry && input.tips) output.tips.pop();
  } else {
    prompts.push({ prompt, part, config: body.generationConfig });
    if (part.text) {
      const requestedModel = String(url).match(/models\/([^:]+):/)?.[1];
      gradeModels.push(requestedModel);
      const failure = gradeFailures.shift();
      if (typeof failure === "number") return new Response(null, { status: failure });
      if (failure === "network") throw new TypeError("Simulated network failure");
      if (failure === "bad-json") {
        return Response.json({ candidates: [{ finishReason: "STOP",
          content: { parts: [{ text: '{"outlook":' }] } }] });
      }
      // Supply only verbatim evidence. The production route owns all arithmetic and fact checks.
      const essay = part.text.split("\nEssay:\n")[1];
      output = Object.fromEntries(body.generationConfig.responseSchema.required.map(key => [key, essay]));
      const i = writing.findIndex(q => prompt.includes(JSON.stringify(q.prompt)));
      for (const [key, phrase] of Object.entries(evidence[i])) {
        output[key] = essay.includes(phrase) ? phrase : "";
      }
      Object.assign(output, {
        estimatedLevel: "Level 6", opinionOrTitle: "", transitions: [], repetitions: [],
        syntax: [], register: [], spelling: [], modelAnswer: { text: essay },
        corrections: [{ original: essay.slice(0, 3), corrected: "표현", category: "Grammar",
          explanation: "Avoid using 때문에이다 here." }],
      });
    } else {
      const failure = audioFailures.shift();
      if (typeof failure === "number") return new Response(null, { status: failure });
      if (failure === "truncated" || failure === "bad-json") {
        return Response.json({ candidates: [{ finishReason: failure === "truncated" ? "MAX_TOKENS" : "STOP",
          content: { parts: [{ text: '{"recognizedTranscript":' }] } }] });
      }
      if (failure) return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(failure) }] } }] });
      const selected = speaking.find(q => prompt.includes(JSON.stringify(q.prompt)));
      const criterion = { met: ["Clear speech"], deductions: [{ points: 2, reason: "Short pause" }] };
      output = {
        recognizedTranscript: selected.titleKo + ". 관심이 많아졌습니다. 음... 그런데 안내가 필요해요.",
        estimatedLevel: "Level 5", summary: "Good pacing and clarity.",
        criteria: { pronunciationClarity: criterion, fluencyPauses: criterion, contentGrammar: criterion },
        coachingItems: speechCards,
        modelAnswer: { text: "답변", estimatedSeconds: 60 },
      };
    }
    Object.assign(output, gradeFixture);
  }
  return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(output) }] } }] });
};

let sequence = 0;
async function post(handler, body, status = 200, ip = "192.0.2." + ++sequence) {
  const request = new Request("https://offline.invalid/", {
    method: "POST", headers: { "cf-connecting-ip": ip },
    body: body instanceof FormData ? body : JSON.stringify(body),
  });
  const response = await handler(request);
  assert.equal(response.status, status);
  if (status === 429) assert.ok(Number(response.headers.get("retry-after")) > 0);
  return response.json();
}

// Check every precomputed response with no API key. Neither grading nor translation may fetch.
const sampleFetches = fetchCount;
delete process.env.GEMINI_API_KEY;
for (const [index, q] of writing.entries()) {
  const summaries = new Set();
  const reasons = [new Set(), new Set(), new Set()];
  for (const lang of ["en", "ja", "zh", "vi", "id"]) {
    const result = await post(grade, { questionId: q.id, essay: " \n" + q.sampleEssay + "\t ", feedbackLanguage: lang });
    assert.equal(result.totalScore, [24, 25, 25][index]);
    assert.equal(result.estimatedLevel, "Level 5");
    assert.equal(result.charCountAtSubmission, q.sampleEssay.length);
    assert.equal(result.modelAnswer.text, q.modelAnswer);
    assert.equal(result.modelAnswer.charCount, q.modelAnswer.length);
    assert.ok(Number.isFinite(Date.parse(result.gradedAt)));
    assert.equal(result.corrections.length, 3);
    if (lang === "en") checkScore(result, 30);
    if (lang === "ja") assert.doesNotMatch(JSON.stringify(result), /登録/);
    summaries.add(result.summary);
    const criteria = Object.values(result.criteria);
    assert.equal(criteria.reduce((total, c) => total + c.score, 0), result.totalScore);
    for (const c of criteria) {
      assert.match(c.feedback, /^✓/);
      const lost = [...c.feedback.matchAll(/\(-(\d+) pt\)/g)].reduce((sum, m) => sum + Number(m[1]), 0);
      assert.equal(c.maxScore - c.score, lost);
    }
    result.corrections.forEach((card, i) => {
      nonempty(card.original, card.corrected, card.explanation, card.category);
      assert.ok(q.sampleEssay.includes(card.original));
      assert.ok(criteria.some(c => c.feedback.includes(card.original)));
      assert.notEqual(card.original, card.corrected);
      reasons[i].add(card.explanation);
    });
  }
  assert.equal(summaries.size, 5);
  assert.ok(reasons.every(set => set.size === 5));
}
await post(grade, { essay: writing[0].sampleEssay });
await post(grade, { essay: writing[0].sampleEssay, questionId: Q53_QUESTION.id });
assert.equal(fetchCount, sampleFetches);
process.env.GEMINI_API_KEY = "offline-test";
for (const q of writing) {
  const before = fetchCount;
  const edited = q.sampleEssay.replace(" ", "  ");
  assert.equal(edited.length, q.sampleEssay.length + 1);
  await post(grade, { questionId: q.id, essay: edited });
  assert.equal(fetchCount, before + 1);
  assert.ok(prompts.at(-1).part.text.endsWith(edited));
}
const wrongSetCalls = fetchCount;
await post(grade, { questionId: writing[1].id, essay: writing[0].sampleEssay });
assert.equal(fetchCount, wrongSetCalls + 1);
console.log("PASS  15 localized sample grades, zero fetches, exact trimmed match, one-character edit and wrong set");

for (const [i, q] of writing.entries()) {
  const check = async (essay, task = 7, structure = 7) => {
    const result = await post(grade, { essay, questionId: q.id });
    checkScore(result, 30);
    assert.equal(result.charCountAtSubmission, essay.length);
    assert.equal(result.criteria.taskCompletion.score, task, q.id + " " + result.criteria.taskCompletion.feedback);
    assert.equal(result.criteria.structure.score, structure);
    assert.equal(result.totalScore, 16 + structure + task);
    return result;
  };
  for (const essay of [q.sampleEssay, q.modelAnswer]) {
    // Send an edited sample through the live rubric so all original evidence is still checked.
    await check(essay === q.sampleEssay ? essay + "가" : essay);
    const { prompt, part } = prompts.at(-1);
    assert.ok(prompt.includes(JSON.stringify(q.prompt)));
    assert.ok(!part.text.split("\nEssay:\n")[0].includes("MISSING"));
    await check(essay.replaceAll("%", "퍼센트"));
    await check(essay.replace(q.source, "다른기관"), 6);
    for (const [key, phrase] of Object.entries(evidence[i])) {
      await check(essay.replaceAll(phrase, "다른표현"), 6, key === "outlook" ? 6 : 7);
    }
    for (const { year, value } of q.groundTruth.figures) {
      await check(essay.replaceAll(year + "년", "2019년"), q.id === "q53-ebook" ? 6 : 4);
      await check(essay.replace(value + "%", value + "명"), 6);
    }
  }
}
const ebook = writing[0], lunch = writing[1];
for (const invalid of ["68명", "168%", "0.68%", "68%p", "68퍼센트포인트", "68%포인트", "68", "68.5%"]) {
  const result = await post(grade, { questionId: lunch.id, essay: lunch.modelAnswer.replace("68%", invalid) });
  assert.equal(result.criteria.taskCompletion.score, 6, invalid);
}
const swapped = ebook.modelAnswer.replace("28%", "TEMP").replace("44%", "28%").replace("TEMP", "44%");
assert.equal((await post(grade, { essay: swapped })).criteria.taskCompletion.score, 5);
for (const [length, penalty] of [[149, 3], [150, 1], [199, 1], [200, 0], [300, 0], [301, 1], [350, 1], [351, 2]]) {
  const essay = "한국독서연구소 2021년 28% 2023년 44% 2025년 63% 모바일 기기 월정액 오디오북".padEnd(length, "가");
  const result = await post(grade, { essay });
  assert.equal(result.charCountAtSubmission, length);
  assert.equal(result.totalScore, 30 - penalty, "Length " + length);
  checkScore(result, 30);
}
await post(grade, { essay: ebook.sampleEssay, questionId: "unknown" }, 400);
console.log("PASS  Six essays, all years and rates, invalid units, eight length boundaries and scores");

function audio(questionId, feedbackLanguage = "en", bytes = "test", type = "audio/webm;codecs=opus") {
  const form = new FormData();
  if (questionId !== undefined) form.set("questionId", questionId);
  form.set("durationSec", "52");
  form.set("feedbackLanguage", feedbackLanguage);
  form.set("audio", new File([bytes], "sample", { type }));
  return form;
}
const initial = prompts.length;
await post(record, audio("unknown"), 400);
await post(record, audio(undefined, "en", ""), 400);
await post(record, audio(undefined, "en", "test", "text/plain"), 415);
assert.equal(prompts.length, initial);
for (const q of speaking) {
  const result = await post(record, audio(q.id));
  checkScore(result, 200);
  assert.equal(result.totalScore, 194);
  const { prompt } = prompts.at(-1);
  assert.ok(prompt.includes(JSON.stringify(q.prompt)));
  assert.ok(!prompt.includes(q.sampleTranscript));
  assert.ok(prompt.split("\n")[0].includes(q.id) && prompt.split("\n")[0].includes(q.titleKo));
  assert.ok(q.checkpoints.every(check => prompt.split("\n")[1].includes(check.labelKo)));
  for (const criterion of ["의견 제시하기", "발화 전달력", "내용 및 과제 수행", "언어 사용", "반말"]) {
    assert.ok(prompt.includes(criterion), criterion);
  }
  assert.deepEqual(result.coachingItems.map(item => item.id), ["spk-pronunciation", "spk-fluency", "spk-grammar"]);
}
assert.equal(prompts.length, initial + 3);
const count = prompts.length;
await post(record, audio(undefined));
await post(record, audio(SPEAKING_TASK4_QUESTION.id));
await post(grade, { questionId: Q53_QUESTION.id, essay: ebook.sampleEssay });
const translated = await post(record, audio("task6-remote", "ja"));
assert.equal(translations.length, 2);
assert.match(translations[1].prompt, /tips\[0\], tips\[2\]/);
assert.match(translated.summary, /^翻訳/);
assert.equal(translated.recognizedTranscript, speaking[1].titleKo + ". 관심이 많아졌습니다. 음... 그런데 안내가 필요해요.");
assert.match(translated.coachingItems[0].tip, /\[마나젇씀니다\]/);
assert.match(translated.coachingItems[1].tip, /반면에/);
assert.match(translated.coachingItems[2].tip, /필요합니다/);
assert.deepEqual(translated.coachingItems.map(item => item.tip.slice(0, 2)), ["再訳", "翻訳", "再訳"]);
await post(record, audio("task6-remote", "ja"));
assert.equal(translations.length, 2);
const written = await post(grade, { essay: ebook.modelAnswer, feedbackLanguage: "ja" });
assert.equal(translations.length, 4);
assert.match(translations[3].prompt, /reasons\[0\]/);
assert.match(written.corrections[0].explanation, /^再訳 .*때문에이다/);
assert.equal(written.modelAnswer.text, ebook.modelAnswer);
failTranslation = true;
const partial = await post(record, audio("task6-kiosk", "zh"));
assert.equal(translations.length, 6);
assert.match(partial.coachingItems[0].tip, /^Practise/);
failTranslation = false;
await post(record, audio("task6-kiosk", "zh"));
assert.equal(translations.length, 8);
assert.equal(prompts.length, count);
assert.ok(prompts.every(p => p.config.temperature === 0));
assert.ok(translations.every(t => !/\p{Script=Hangul}/u.test(JSON.stringify(t.input))));
console.log("PASS  Speaking inputs and prompts, cache isolation, targeted translation retry");

// Drive both rolling windows through production handlers with the same IP and a controlled clock.
const realNow = Date.now;
const limiterIp = "203.0.113.60";
const start = realNow();
let now = start;
const rapidMessage = "You're submitting too quickly. Please wait a moment and try again.";
try {
  Date.now = () => now;
  const sendWriting = (status = 200) => post(grade, { essay: ebook.modelAnswer }, status, limiterIp);
  const sendSpeaking = (status = 200) => post(record, audio("task6-kiosk"), status, limiterIp);
  for (let i = 0; i < 15; i++) {
    await post(grade, { essay: ebook.sampleEssay, feedbackLanguage: "ja" }, 200, limiterIp);
  }
  for (let minute = 0; minute < 3; minute++) {
    now = start + minute * 60_000;
    for (let i = 0; i < 4; i++) await sendWriting();
    for (let i = 0; i < 3; i++) await sendSpeaking();
    now += 59_999;
    assert.equal((await sendWriting(429)).error, rapidMessage);
    assert.equal((await sendSpeaking(429)).error, rapidMessage);
  }
  now = start + 180_000;
  await sendSpeaking();
  const blockedCalls = fetchCount;
  assert.equal((await sendWriting(429)).error, rapidMessage);
  assert.equal((await sendSpeaking(429)).error, rapidMessage);
  now = start + 599_999;
  await sendWriting(429);
  await sendSpeaking(429);
  await post(grade, { essay: ebook.sampleEssay }, 200, limiterIp);
  await post(grade, { essay: ebook.modelAnswer }, 200, "203.0.113.61");
  assert.equal(fetchCount, blockedCalls);
  now++;
  await sendWriting();
  await sendSpeaking();
} finally {
  Date.now = realNow;
}
console.log("PASS  IP limits 4/12 and 3/10, separate buckets, exempt samples, 429 and exact window expiry");

// Override model evidence only. All totals and displayed levels must come from the handlers.
async function withEvidence(handler, body, evidence) {
  gradeFixture = { estimatedLevel: "Level 4", ...evidence };
  try {
    const result = await post(handler, body);
    checkScore(result, handler === grade ? 30 : 200);
    return result;
  } finally {
    gradeFixture = {};
  }
}

for (const [score, level] of [
  [0, 0], [11, 0], [12, 3], [15, 3], [16, 4], [20, 4], [21, 5], [25, 5],
  [26, 6], [29, 6], [30, 6],
]) {
  const essay = (score === 0 ? "연습문장".repeat(52) : ebook.modelAnswer) + " " + score + "가".repeat(20);
  const result = await withEvidence(grade, { essay }, {
    spelling: Array(Math.min(16, 30 - score)).fill("가"),
    transitions: Array.from({ length: Math.max(0, 14 - score) }, (_, i) => "가".repeat(i + 1)),
    ...(score === 0 ? { mobile: "", subscription: "", outlook: "" } : {}),
  });
  assert.equal(result.totalScore, score);
  assert.equal(result.estimatedLevel, level ? "Level " + level : "Below Level 3");
}
for (const [score, level] of [
  [0, 0], [19, 0], [20, 1], [49, 1], [50, 2], [89, 2], [90, 3], [109, 3],
  [110, 4], [129, 4], [130, 5], [159, 5], [160, 6], [200, 6],
]) {
  let loss = 200 - score;
  function domain(max) {
    const points = Math.min(max, loss);
    loss -= points;
    return { met: [], deductions: points ? [{ reason: "Test loss", points }] : [] };
  }
  const result = await withEvidence(record, audio("task6-kiosk", "en", "boundary-" + score), {
    recognizedTranscript: formalSpeech + " 연습 " + score,
    criteria: { pronunciationClarity: domain(65), fluencyPauses: domain(65), contentGrammar: domain(70) },
  });
  assert.equal(result.totalScore, score);
  assert.equal(result.estimatedLevel, level ? "Level " + level : "Below Level 1");
}
console.log("PASS  Writing and Speaking level boundaries despite conflicting model levels");

// A register error is already reflected in the rubric. The transcript must not trigger another loss.
const delivery = { met: ["Clear speech"], deductions: [{ reason: "Uneven delivery", points: 10 }] };
const mixed = await withEvidence(record, audio("task6-kiosk", "en", "mixed-register"), {
  recognizedTranscript: speech + " 정말 편해.",
  criteria: {
    pronunciationClarity: delivery, fluencyPauses: delivery,
    contentGrammar: {
      met: ["Content & task: Explains a benefit"],
      deductions: [{ reason: "Language: Inconsistent register", points: 8 }],
    },
  },
});
assert.equal(mixed.criteria.contentGrammar.score, 62);
assert.match(mixed.criteria.contentGrammar.feedback, /✗ Deductions: Language: Inconsistent register \(-8 pt\)$/);
assert.equal(mixed.totalScore, 172);
assert.equal(mixed.estimatedLevel, "Level 6");
console.log("PASS  Speaking register deduction counted once in the checklist, total and level");

for (const q of speaking) {
  const result = await withEvidence(record, audio(q.id, "en", "demo-cards"), {
    recognizedTranscript: q.sampleTranscript, coachingItems: q.demoResult.coachingItems,
  });
  assert.deepEqual(result.coachingItems.map(item => item.improved), q.demoResult.coachingItems.map(item => item.improved));
  assert.equal(result.criteria.contentGrammar.score, 68);
}
const extraSpeech = " 정말 편해. 그리고 단점 있어요. 늙은 아저씨들은 불편합니다. 그래서 직원 있으면 좋겠어요.";
const extraCards = [
  { area: "Grammar", original: "정말 편해", improved: "정말 편합니다", tip: "Avoid the casual ending “편해”." },
  { area: "Grammar", original: "그리고 단점 있어요", improved: "하지만 단점도 있습니다", tip: "Mark the contrast with “도”." },
  { area: "Grammar", original: "늙은 아저씨들은", improved: "어르신들은", tip: "Use the respectful term “어르신”." },
  { area: "Grammar", original: "직원 있으면", improved: "직원이 있으면", tip: "Add the subject marker “이”." },
];
const duplicate = { ...speechCards[1], original: "늙은  아저씨들은." };
const original = "키오스크가 많아졌습니다";
const copied = { ...speechCards[0], original, improved: original };
for (const [n, expected] of [[2, 4], [3, 5], [4, 5]]) {
  const bytes = "coaching-" + n;
  const result = await withEvidence(record, audio("task6-kiosk", "en", bytes), {
    recognizedTranscript: speech + extraSpeech,
    coachingItems: [copied, ...(n >= 3 ? [duplicate] : []), speechCards[1], ...extraCards.slice(0, n)],
  });
  const items = result.coachingItems;
  assert.equal(items.length, expected);
  assert.equal(new Set(items.map(item => item.id)).size, expected);
  assert.deepEqual(items.map(item => item.original), [original, "음... 그런데", ...extraCards.slice(0, expected - 2).map(item => item.original)]);
  assert.notEqual(items[0].improved, items[0].original);
  assert.equal(items[0].improved, original + " [마나젇씀니다]");
  if (n === 3) {
    const ja = await post(record, audio("task6-kiosk", "ja", bytes));
    assert.deepEqual(ja.coachingItems.map(item => item.improved), items.map(item => item.improved));
    assert.match(ja.coachingItems[4].tip, /^再訳 .*어르신/);
    assert.match(translations.at(-1).prompt, /tips\[0\], tips\[4\]/);
    assert.equal(ja.totalScore, result.totalScore);
  }
}
console.log("PASS  Distinct 3–5 speaking cards, bracketed pronunciation and five-tip translation");

for (const [i, selected] of speaking.entries()) {
  const source = speaking[(i + 2) % speaking.length];
  const result = await withEvidence(record, audio(selected.id, "en", "other-topic"), {
    recognizedTranscript: source.sampleTranscript, coachingItems: source.demoResult.coachingItems,
    offTopic: false, summary: "All requirements met.",
  });
  assert.equal(result.criteria.contentGrammar.score, 0);
  assert.match(result.criteria.contentGrammar.feedback, /Off-topic: Response does not address the selected prompt \(-70 pt\)/);
  assert.doesNotMatch(result.summary, /requirements met/);
  assert.equal(result.modelAnswer.text, selected.modelAnswer);
  assert.equal(result.totalScore, 0);
  assert.equal(result.estimatedLevel, "Below Level 1");
  assert.equal(result.recognizedTranscript, source.sampleTranscript);
  assert.deepEqual(result.coachingItems.map(item => item.improved), source.demoResult.coachingItems.map(item => item.improved));
  for (const deliveryScore of [result.criteria.pronunciationClarity, result.criteria.fluencyPauses]) {
    assert.equal(deliveryScore.score, 0);
    assert.match(deliveryScore.feedback, /Off-topic: No delivery credit/);
  }
}
// Even 65 + 65 in delivery must not yield Level 5 for a different question.
const perfectDelivery = { met: ["Clear and fluent"], deductions: [] };
const perfectCriteria = { pronunciationClarity: perfectDelivery, fluencyPauses: perfectDelivery, contentGrammar: perfectDelivery };
const misplaced = { area: "Fluency", original: "편해.", improved: "편합니다.", tip: "Use this ending." };
for (const [name, sentence, cards, expected] of [
  ["casual", "주문하기 편해.", [misplaced, { ...misplaced, area: "Pronunciation" }], "편해."],
  ["transcript", "메뉴를 고르기 편해요.", [], "편해요"],
  ["tip", "근데 대안도 필요합니다.", [
    { area: "Fluency", heard: "근데", corrected: "그러나", explanation: "Avoid this informal register." },
  ], "근데"],
  ["quoted", "친구는 “편해.”라고 말했습니다.", [misplaced], null],
]) {
  const result = await withEvidence(record, audio("task6-kiosk", "en", "register-" + name), {
    recognizedTranscript: formalSpeech + " " + sentence,
    criteria: perfectCriteria, coachingItems: cards,
  });
  checkScore(result, 200);
  if (expected) {
    const matches = result.coachingItems.filter(item => item.original === expected);
    assert.deepEqual(matches.map(item => item.area), ["Grammar"]);
    assert.equal(result.criteria.contentGrammar.score, 69);
    assert.match(result.criteria.contentGrammar.feedback, /Inconsistent register.*\(-1 pt\)/);
    assert.equal(result.totalScore, 199);
    assert.equal(result.estimatedLevel, "Level 6");
  } else {
    assert.equal(result.totalScore, 200, "Quoted dialogue is not the speaker's register");
  }
}
console.log("PASS  Speaking register corrections belong to Grammar and prevent perfect scores");
// Reproduce over-scoring with deliberately generous model responses and exact ASR-style texts.
const beginnerList = "저는 학생이에요. 식당에 가요. 키오스크 있어요. 저는 주문해요. 빨라요. 좋아요. 할머니는 어려워요. 기계 어려워요. 직원 필요해요.";
const simpleSpeech = "요즘 식당에 가면 키오스크가 많아요. 저는 키오스크를 자주 써요. 줄을 오래 서지 않아도 돼요. 사진을 보고 메뉴를 고를 수 있어서 좋아요. 그런데 우리 할머니는 기계를 잘 못 써요. 글씨가 너무 작아요. 그래서 주문하기 어려워요. 옆에 직원이 있으면 좋겠어요.";
const developedInformal = "키오스크를 이용하면 주문을 직접 확인하고 결제할 수 있어서 바쁜 직장인의 대기 시간이 줄어요. 하지만 화면에 표시된 메뉴가 작고 복잡해서 기기에 익숙하지 않은 손님에게는 오히려 부담이 될 수도 있어요. 이런 문제를 줄이려면 첫 화면에 도움을 요청할 수 있는 버튼을 만들고 안내 직원을 연결하면 좋겠어요.";
const scored = points => ({ met: [], deductions: [{ reason: "Brief remarks", points }] });
for (const [name, transcript, seconds, low, high, contentMax] of [
  ["novice", beginnerList, 17, 20, 89, 30],
  ["novice-unpunctuated", beginnerList.replaceAll(".", ""), 20, 20, 89, 30],
  ["conversational", simpleSpeech, 30, 90, 129, 50],
  ["pervasive", developedInformal, 50, 130, 182, 52],
  ["two-slips", speaking[0].modelAnswer + " 편해. 좋아.", 53, 199, 199, 69],
  ["concise-formal", speaking[1].modelAnswer, 35, 200, 200, 70],
]) {
  const form = audio(name === "concise-formal" ? "task6-remote" : "task6-kiosk", "en", "profile-" + name);
  form.set("durationSec", String(seconds));
  const result = await withEvidence(record, form, {
    recognizedTranscript: transcript, coachingItems: [], offTopic: false,
    criteria: name === "novice" ? {
      pronunciationClarity: scored(5), fluencyPauses: scored(10), contentGrammar: scored(15),
    } : perfectCriteria,
  });
  const { totalScore, criteria } = result;
  assert.ok(totalScore >= low && totalScore <= high, name + " got " + totalScore);
  assert.ok(criteria.contentGrammar.score <= contentMax);
  if (name.startsWith("novice")) {
    assert.ok(criteria.contentGrammar.score >= 15);
    assert.ok(criteria.fluencyPauses.score >= 20 && criteria.fluencyPauses.score <= 35);
    assert.match(result.estimatedLevel, /^Level [12]$/);
  }
  if (name === "conversational") {
    assert.ok(criteria.contentGrammar.score >= 35);
    assert.match(result.estimatedLevel, /^Level [34]$/);
  }
  if (contentMax <= 52) {
    assert.match(criteria.contentGrammar.feedback, /Predominantly conversational/);
    assert.ok(result.coachingItems.some(c => c.area === "Grammar" && c.improved.includes("니다")));
  }
  for (const item of Object.values(criteria)) {
    const losses = [...item.feedback.matchAll(/\(-(\d+) pt\)/g)].reduce((sum, m) => sum + Number(m[1]), 0);
    assert.equal(losses, item.maxScore - item.score, name + " " + item.feedback);
  }
}
const alreadyLow = await withEvidence(record, audio("task6-kiosk", "en", "no-boost"), {
  recognizedTranscript: beginnerList + " 안 좋아요.", coachingItems: [],
  criteria: { pronunciationClarity: scored(40), fluencyPauses: scored(45), contentGrammar: scored(54) },
});
assert.equal(alreadyLow.totalScore, 61);
assert.doesNotMatch(alreadyLow.criteria.contentGrammar.feedback, /Predominantly/);
console.log("PASS  Task 6 beginner list, intermediate conversation, pervasive register, mixed slips and concise formal speech");

const wrongPrompt = await withEvidence(record, audio("task6-remote", "en", "perfect-delivery"), {
  recognizedTranscript: speech, offTopic: false,
  criteria: { pronunciationClarity: perfectDelivery, fluencyPauses: perfectDelivery, contentGrammar: perfectDelivery },
});
assert.equal(wrongPrompt.totalScore, 0);
assert.equal(wrongPrompt.estimatedLevel, "Below Level 1");
assert.equal(wrongPrompt.coachingItems.length, 3);
const paraphrase = await withEvidence(record, audio("task6-remote", "en", "paraphrase"), {
  recognizedTranscript: "사무실에 가지 않으면 아이를 돌볼 시간이 늘어납니다. 동료와 화상 회의를 하면 소통에 도움이 됩니다.",
});
assert.equal(paraphrase.criteria.contentGrammar.score, 68);
const unrelated = await withEvidence(record, audio("task6-remote", "en", "unrelated"), {
  recognizedTranscript: "저는 어제 야구를 봤습니다.", offTopic: true, criteria: undefined,
});
assert.match(unrelated.criteria.contentGrammar.feedback, /Off-topic/);
console.log("PASS  Wrong topic across all three prompts, semantic mismatch and an indirect on-topic answer");

const changedDelivery = await withEvidence(record, audio("task6-kiosk", "en", "same-words"), {
  recognizedTranscript: mixed.recognizedTranscript,
  criteria: { pronunciationClarity: { met: [], deductions: [] }, fluencyPauses: delivery,
    contentGrammar: { met: ["Perfect register"], deductions: [] } },
});
assert.deepEqual(changedDelivery.criteria.contentGrammar, mixed.criteria.contentGrammar);
assert.equal(changedDelivery.totalScore, mixed.totalScore + 10);
const hallucination = await withEvidence(record, audio("task6-kiosk", "en", "unsupported"), {
  recognizedTranscript: formalSpeech + " 직원이 있으면 좋겠습니다.",
  criteria: {
    pronunciationClarity: { met: ["Clear speech"], deductions: [
      { reason: "Lapse on '않아서'", points: 8 }, { reason: "Pause at “음”", points: 2 },
    ] },
    fluencyPauses: { met: [], deductions: [{ reason: "Hesitation at 「않아서」", points: 10 }] },
    contentGrammar: { met: [], deductions: [{ reason: "Language: wrong particle in 않아서", points: 4 }] },
  },
  summary: "Improve '않아서'.",
  coachingItems: [{ ...speechCards[0], original: "않아서" },
    { ...speechCards[1], original: undefined, heard: "않아서" }, speechCards[2]],
});
assert.equal(hallucination.totalScore, 198);
assert.match(hallucination.criteria.pronunciationClarity.feedback, /Pause at “음” \(-2 pt\)/);
assert.doesNotMatch(JSON.stringify(hallucination), /않아서/);
assert.equal(hallucination.coachingItems.length, 3);
console.log("PASS  Transcript-specific content reuse, fresh delivery and removal of unsupported evidence");

for (const [word, reading] of [
  ["많아졌습니다", "마나젇씀니다"], ["많아졌어요", "마나저써요"], ["확대하다", "확때하다"],
  ["편리하다", "펼리하다"], ["효율적", "효율쩍"], ["외국어", "외구거"],
  ["확대하되", null], ["편리하기", null], ["간편합니다", null], ["키오스크를 사용하면", null],
]) {
  const result = await withEvidence(record, audio("task6-kiosk", "en", "reading-" + word), {
    recognizedTranscript: speech + " " + word,
    coachingItems: [{ area: "Pronunciation", original: word, improved: word + " [확대하뒈]",
      tip: "Apply palatalization to [마나젇써요]." }, ...speechCards.slice(1)],
  });
  const card = result.coachingItems[0];
  assert.equal(card.original, word);
  assert.notEqual(card.improved, word);
  assert.doesNotMatch(card.tip, /palatalization|마나젇써요/);
  if (reading) {
    assert.equal(card.improved, word + " [" + reading + "]");
    assert.ok(card.tip.includes("[" + reading + "]"));
  } else {
    assert.doesNotMatch(card.improved + card.tip, /[\[\]]/);
    assert.match(card.improved, /\/|↘/);
  }
}
console.log("PASS  Six verified readings, matching tips and safe phrasing for other forms");

for (const [i, failure] of [500, 503, "bad-json", "truncated", { recognizedTranscript: "" },
  { recognizedTranscript: speech, criteria: {} }].entries()) {
  audioFailures.push(failure);
  const before = prompts.length;
  const form = audio("task6-kiosk", "en", "retry-" + i);
  form.set("durationSec", "55");
  const result = await post(record, form);
  assert.equal(prompts.length, before + 2);
  assert.ok(prompts.at(-1).config.maxOutputTokens > prompts.at(-2).config.maxOutputTokens);
  assert.equal(result.recordedDurationSeconds, 55);
  assert.equal(result.totalScore, 194);
}
audioFailures.push({ recognizedTranscript: "" }, { recognizedTranscript: "" });
const silent = await post(record, audio("task6-kiosk", "en", "silence"), 400);
assert.match(silent.error, /No Korean speech/);
assert.equal(audioFailures.length, 0);
const audible = await post(record, audio("task6-kiosk", "en", "silence"));
assert.equal(audible.totalScore, 194, "A no-speech result must not poison the audio cache");
const beforePartial = prompts.length;
const recovered = await withEvidence(record, audio("task6-remote", "en", "partial-grade"), {
  recognizedTranscript: speaking[1].sampleTranscript + " 저는 재택근무에 찬성합니다.", summary: null, coachingItems: [null, {}],
  modelAnswer: { text: "임시" },
  criteria: { pronunciationClarity: delivery, fluencyPauses: delivery,
    contentGrammar: { met: ["Relevant opinion"], deductions: [{ reason: "Limited detail", points: 9 }] } },
});
assert.equal(prompts.length, beforePartial + 1);
assert.equal(recovered.totalScore, 171);
assert.equal(recovered.recognizedTranscript, speaking[1].sampleTranscript + " 저는 재택근무에 찬성합니다.");
assert.deepEqual(recovered.modelAnswer, speaking[1].demoResult.modelAnswer);
assert.deepEqual(recovered.coachingItems.map(item => item.area), ["Pronunciation", "Fluency", "Grammar"]);
assert.ok(recovered.coachingItems.every(item => recovered.recognizedTranscript.includes(item.original)));
console.log("PASS  Speaking recovers on the first retry, checks silent audio once and preserves partial reports");

function assertRegister(result) {
  const language = result.criteria.naturalnessGrammar;
  assert.equal(language.score, 14);
  assert.doesNotMatch(language.feedback.split("|")[0], /formal style/);
  assert.match(language.feedback, /✗ .*formal style.*\(-2 pt\)/);
  assert.match(result.summary, /Grammar 14\/16/);
}
for (const ending of ["많아질 것 같아요.", "늘어요", "감소해요!", "추세예요.", "원인이에요.",
  "줄었죠.", "늘었네요.", "많아요.", "같아요", "증가했어요. 앞으로도 증가할 전망이다."]) {
  const result = await withEvidence(grade, { essay: ebook.modelAnswer + " " + ending }, {});
  assertRegister(result);
  assert.match(result.criteria.naturalnessGrammar.feedback, /conversational ending/);
  assert.equal(result.totalScore, 28);
}
const registerCard = {
  original: "고작 28퍼밖에", corrected: "28%에 불과", category: "Register",
  impact: "high", explanation: "Avoid colloquial phrasing.",
};
for (const register of [[], [registerCard.original]]) {
  const essay = ebook.modelAnswer + " 고작 28퍼밖에 안 된다." + "가".repeat(register.length);
  assertRegister(await withEvidence(grade, { essay }, { register, corrections: [registerCard] }));
}
const style = await withEvidence(grade, { essay: ebook.modelAnswer + " 향후 수요." }, {
  corrections: [{ category: "Style suggestion", impact: "high", original: "향후", corrected: "앞으로",
    explanation: "Optional alternative." }],
});
assert.equal(style.totalScore, 30);
assert.equal(style.corrections.length, 0);
assert.match(style.summary, /low impact, no deduction/);
console.log("PASS  Conversational endings, card-only register violations, no double deduction, optional style");

const travel = writing[2];
for (const [q, oldRate, replacement, expected, missingPhrase, overrides] of [
  [ebook, "44%", "45%", "2023 is 44%", "2023년 44%를 거쳐", {}],
  [lunch, "36%", "35%", "편의점·도시락 2025 is 36%", "편의점 이용이나 도시락 식사는 20%에서 36%로,", { trend2: "" }],
  [travel, "24%", "25퍼센트", "2025 is 24%", "K-콘텐츠 촬영지 방문도 15%에서 24%로", { trend3: "" }],
]) {
  const wrong = q.modelAnswer.replace(oldRate, replacement);
  const result = await withEvidence(grade, { questionId: q.id, essay: wrong }, overrides);
  assert.equal(result.totalScore, 29);
  assert.equal(result.estimatedLevel, "Level 6");
  const feedback = result.criteria.taskCompletion.feedback;
  assert.match(feedback, /✗ Incorrect figure: .*check your figure.*\(-1 pt\)/);
  assert.ok(feedback.includes(expected), feedback);
  assert.doesNotMatch(feedback, /Missing:/);
  if (q === travel) {
    const ja = await post(grade, { questionId: q.id, essay: wrong, feedbackLanguage: "ja" });
    assert.doesNotMatch(translations.at(-1).input.rubricFeedbacks[0], /K-|콘텐츠|24%/);
    assert.match(ja.criteria.taskCompletion.feedback, /数値の誤り: “K-콘텐츠 촬영지 방문” 2025 は 24%/);
  }
  const omitted = await withEvidence(grade, { questionId: q.id, essay: q.modelAnswer.replace(missingPhrase, "") }, overrides);
  assert.match(omitted.criteria.taskCompletion.feedback, /✗ Missing:/);
  assert.doesNotMatch(omitted.criteria.taskCompletion.feedback, /Incorrect figure:/);
}
const reviewEssay = lunch.modelAnswer.replace("편의점 이용이나 도시락 식사는 20%에서 36%로", "편의점·도시락 35%")
  .replace("확산될 전망이다.", "많아질 것 같아요.");
const review = await withEvidence(grade, { questionId: lunch.id, essay: reviewEssay }, { trend2: "" });
assert.equal(review.totalScore, 27);
assertRegister(review);
assert.match(review.criteria.taskCompletion.feedback, /Incorrect figure: 편의점·도시락/);
assert.doesNotMatch(review.criteria.taskCompletion.feedback, /Missing:/);
const localized = await post(grade, { questionId: lunch.id, essay: reviewEssay, feedbackLanguage: "ja" });
assert.equal(localized.totalScore, review.totalScore);
assert.equal(localized.estimatedLevel, "Level 6");
const masked = translations.at(-1).input.rubricFeedbacks[0];
assert.match(masked, /Incorrect figure: \{\{\d+\}\}/);
assert.doesNotMatch(masked.replace(/\{\{\d+\}\}/g, ""), /[가-힣0-9]/);
assert.match(localized.criteria.taskCompletion.feedback, /数値の誤り: 편의점·도시락 .*2025.*36%/);
const fullTrend = lunch.sampleEssay.replace("36%로", "35%로").replace("늘 것 같다.", "많아질 것 같아요.");
const combined = await withEvidence(grade, { questionId: lunch.id, essay: fullTrend }, { trend2: "" });
assert.equal(combined.totalScore, 27);
assert.equal(combined.estimatedLevel, "Level 6");
assertRegister(combined);
assert.match(combined.criteria.taskCompletion.feedback, /Incorrect figure: 편의점·도시락 2025 is 36% \(check your figure\) \(-1 pt\)/);
console.log("PASS  Incorrect vs missing figures on all sets, combined deductions and translated tokens");

const categoryEssay = "한국직장인생활연구소의 조사 결과 식당을 식사하는 비율이 2020년 68%에서 2025년 45%로 줄었어요. 편의점이나 도시락을 이용하는 비율은 20%에서 35%로 증가했다. 운동·자기계발은 12%에서 19%로늘었다. 외식 물가와 혼자 식사, 간편식.";
const categoryBody = { questionId: lunch.id, essay: categoryEssay };
const cards = [
  ["Register", "줄었어요.", "줄었다."],
  ["Grammar", "식당을", "식당에서"],
  ["Spacing", "19%로늘었다", "19%로 늘었다"],
  ["Syntax", "비율이 2020년", "비율은 2020년"],
  ["Task Completion", "간편식", "간편식 중심의 문화가 확산될 전망이다"],
  ["Syntax", "편의점이나 도시락을 이용하는 비율은 20%에서 35%로", "편의점이나 도시락을 이용하는 비율은 20%에서 36%로"],
].map(([category, original, corrected]) => ({ category, original, corrected, impact: "high", explanation: "Check the wording." }));
const categorized = await withEvidence(grade, categoryBody, { corrections: cards, trend2: "" });
const allowed = prompts.at(-1).config.responseSchema.properties.corrections.items.properties.category.enum;
const labels = Object.keys(categoryTranslations);
assert.ok(labels.every(category => allowed.includes(category)));
assert.deepEqual(categorized.corrections.map(card => card.category), labels);
const japanese = await post(grade, { ...categoryBody, feedbackLanguage: "ja" });
assert.deepEqual(translations.at(-1).input.categories, labels);
assert.deepEqual(japanese.corrections.map(card => card.category), Object.values(categoryTranslations));
assert.equal(japanese.totalScore, categorized.totalScore);
assert.equal(japanese.corrections.at(-1).corrected, cards.at(-1).corrected);
const numeric = await withEvidence(grade, {
  questionId: lunch.id, essay: lunch.sampleEssay.replace("36%", "35퍼센트"),
}, { corrections: [{ ...cards[1], original: "35퍼센트", corrected: "36%" }] });
assert.equal(numeric.corrections[0].category, "Data Accuracy");
console.log("PASS  Numeric correction overrides, six schema categories and Japanese translation round trip");

const multi = await withEvidence(grade, {
  questionId: lunch.id,
  essay: lunch.sampleEssay.replace("36%", "35%").replace(", 운동이나 자기계발을 하는 비율은 12%에서 19%로", "")
    .replace("간편식과 자기계발", "간편식과 개인 활동"),
}, { trend2: "", trend3: "" });
const taskLines = multi.criteria.taskCompletion.feedback.split(" | ").slice(1);
assert.equal(multi.criteria.taskCompletion.score, 5);
assert.equal(taskLines.length, 2);
assert.match(taskLines[0], /^✗ Incorrect figure: .*\(-1 pt\)$/);
assert.match(taskLines[1], /^✗ Missing: 운동·자기계발 .*\(-1 pt\)$/);
const capped = await withEvidence(grade, { essay: "개인 의견입니다. ".repeat(8) }, { opinionOrTitle: "개인 의견입니다." });
assert.equal(capped.criteria.taskCompletion.score, 0);
assert.equal(capped.criteria.taskCompletion.feedback.match(/\(-1 pt\)/g).length, 7);
assert.doesNotMatch(capped.criteria.taskCompletion.feedback, /-0 pt/);
const perfect = await post(grade, { questionId: lunch.id, essay: lunch.modelAnswer });
assert.equal(perfect.totalScore, 30);
checkScore(perfect, 30);
console.log("PASS  Itemized task losses, seven-point cap and clean full-score checklists");

const entry = { email: " test@example.org ", sourceMode: "writing", notifySpeaking: false };
const ip = "198.51.100.1";
for (let i = 0; i < 10; i++) await post(join, entry, 200, ip);
await post(join, entry, 429, ip);
assert.equal(webhooks.length, 10);
assert.deepEqual(webhooks[0], {
  ...entry, email: "test@example.org", interest: "", source: "maru-practice",
  submittedAt: new Date(webhooks[0].submittedAt).toISOString(),
});
await post(grade, { essay: ebook.sampleEssay }, 200, ip);
await post(join, { ...entry, source: "  <b>practice</b> ", interest: "\n " + "한".repeat(81) });
assert.equal(webhooks.at(-1).interest, "한".repeat(80));
assert.equal(webhooks.at(-1).source, "practice");
await post(join, { ...entry, interest: "  1:1 Level 6 Rewrite  " });
assert.equal(webhooks.at(-1).interest, "1:1 Level 6 Rewrite");
console.log("PASS  Waitlist payload, sanitization, isolated 10-request limit");

async function verifyBetaFeedback() {
  const review = {
    email: entry.email, nameOrHandle: " A ", rating: 1, modeUsed: "both",
    feedback: "가".repeat(10), consentPublic: false,
  };
  const beforeBeta = fetchCount;
  for (const field of Object.keys(review)) {
    const error = await post(beta, { ...review, [field]: undefined }, 400);
    assert.ok(error.error.includes(field));
  }
  for (const [field, values] of Object.entries({
    email: ["invalid", "a@b..org", 42], nameOrHandle: [" ", "a".repeat(61), null],
    rating: [0, 6, 2.5, "3"], modeUsed: ["reading", null],
    feedback: [" 123456789 ", "가".repeat(601), false], consentPublic: ["false", 1],
    targetLevel: [null, "a".repeat(31)], language: ["ko", null],
  })) {
    for (const value of values) await post(beta, { ...review, [field]: value }, 400);
  }
  assert.equal((await beta(new Request("https://offline.invalid", { method: "POST", body: "{" }))).status, 400);
  assert.equal(fetchCount, beforeBeta);
  assert.deepEqual(await post(beta, { ...review, submissionType: "other", extra: true }, 200, ip), { ok: true });
  assert.deepEqual(webhooks.at(-1), {
    ...review, email: entry.email.trim(), nameOrHandle: "A", submissionType: "beta_feedback",
    submittedAt: new Date(webhooks.at(-1).submittedAt).toISOString(),
  });
  const fullReview = {
    ...review, nameOrHandle: "가".repeat(60), rating: 5, modeUsed: "speaking",
    feedback: "가".repeat(600), consentPublic: true, targetLevel: "a".repeat(30), language: "vi",
  };
  await post(beta, fullReview, 200, ip);
  assert.equal(webhooks.at(-1).targetLevel, fullReview.targetLevel);
  assert.equal(webhooks.at(-1).language, "vi");
  for (let i = 0; i < 3; i++) await post(beta, { ...review, modeUsed: "writing", targetLevel: "" }, 200, ip);
  await post(beta, review, 429, ip);
  assert.equal(fetchCount, beforeBeta + 5);
  const offlineFetch = globalThis.fetch;
  const originalError = console.error;
  const logs = [];
  try {
    console.error = (...args) => logs.push(args.join(" "));
    globalThis.fetch = async () => new Response("private upstream detail", { status: 500 });
    await post(beta, review, 502);
    globalThis.fetch = async () => { throw new Error("private upstream detail"); };
    await post(beta, review, 502);
    delete process.env.WAITLIST_WEBHOOK_URL;
    await post(beta, review, 503);
  } finally {
    process.env.WAITLIST_WEBHOOK_URL = "https://formspree.io/f/offline";
    globalThis.fetch = offlineFetch;
    console.error = originalError;
  }
  assert.equal(logs.length, 3);
  assert.ok(!logs.some(line => /private|@|가|formspree/.test(line)));
  console.log("PASS  Beta feedback validation, payload, separate five-request limit and safe failures");
}
await verifyBetaFeedback();

function verifyAnalytics() {
  trackEvent("practice_start");
  const calls = [];
  try {
    globalThis.window = {};
    trackEvent("practice_start");
    window.clarity = () => { throw new Error("blocked"); };
    trackEvent("lock_click");
    window.clarity = (...args) => calls.push(args);
    trackEvent("grade_complete", {
      mode: "writing", isSample: false, email: entry.email, essay: "private", transcript: "private",
      source: entry.email, setId: "private", votedFeature: "private", lang: "en",
    });
    trackEvent("waitlist_submit", { source: "landing", votedFeature: "1:1 Level 6 Rewrite" });
    trackEvent("beta_feedback_submit");
    trackEvent("private");
    assert.deepEqual(calls, [
      ["event", "grade_complete"], ["set", "mode", "writing"], ["set", "lang", "en"],
      ["set", "isSample", "false"], ["event", "waitlist_submit"], ["set", "source", "landing"],
      ["set", "votedFeature", "1:1 Level 6 Rewrite"], ["event", "beta_feedback_submit"],
    ]);
    calls.length = 0;
    trackEvent("beta_feedback_submit", { modeUsed: "both", rating: 5 });
    assert.deepEqual(calls, [
      ["event", "beta_feedback_submit"], ["set", "modeUsed", "both"], ["set", "rating", "5"],
    ]);
    calls.length = 0;
    trackEvent("beta_feedback_submit", { modeUsed: "private", rating: 9 });
    assert.deepEqual(calls, [["event", "beta_feedback_submit"]]);
  } finally {
    delete globalThis.window;
  }
  console.log("PASS  Analytics SSR, blocked Clarity and tag allowlist");
}
verifyAnalytics();

assert.equal(cleanTtsText("많아졌습니다 [마나젇씀니다]"), "많아졌습니다");
assert.equal(cleanTtsText("키오스크가 / 정말 많아졌습니다"), "키오스크가, 정말 많아졌습니다");
assert.equal(cleanTtsText("많아졌습니다 [마나젇씀니다] / 확대하되 ↘"), "많아졌습니다, 확대하되");
assert.equal(cleanTtsText("   "), "");
assert.equal(cleanTtsText("[마나젇씀니다]"), "");
assert.equal(cleanTtsText(" / "), "");
assert.equal(cleanTtsText("가".repeat(MAX_TTS_TEXT_LENGTH)).length, 600);
assert.equal(cleanTtsText("가".repeat(MAX_TTS_TEXT_LENGTH + 1)).length, 601);
assert.equal(cleanTtsText("가".repeat(MAX_TTS_TEXT_LENGTH) + " [발음]").length, 600);

const sendTts = (body, ipAddress = "203.0.113." + ++sequence) =>
  synthesize(new Request("https://offline.invalid/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "cf-connecting-ip": ipAddress },
    body: JSON.stringify(body),
  }));

delete process.env.GOOGLE_TTS_API_KEY;
assert.equal((await sendTts({ text: "안녕하세요" })).status, 503);
assert.equal(ttsCalls.length, 0);

process.env.GOOGLE_TTS_API_KEY = "offline-tts-secret-key";
for (const badPayload of [
  {},
  { text: "" },
  { text: "[마나젇씀니다]" },
  { text: " / " },
  { text: "가".repeat(601) },
]) {
  assert.equal((await sendTts(badPayload)).status, 400);
}
assert.equal(ttsCalls.length, 0);

const ttsOk = await sendTts({ text: "많아졌습니다 [마나젇씀니다] / 편리합니다" });
assert.equal(ttsOk.status, 200);
assert.equal(ttsOk.headers.get("content-type"), "audio/mpeg");
assert.equal(ttsOk.headers.get("cache-control"), "private, max-age=86400");
assert.equal(Buffer.from(await ttsOk.arrayBuffer()).toString("utf8"), "ID3-mock-mp3");
assert.deepEqual(ttsCalls.at(-1).body, {
  input: { text: "많아졌습니다, 편리합니다" },
  voice: { languageCode: "ko-KR", name: "ko-KR-Neural2-A" },
  audioConfig: { audioEncoding: "MP3", speakingRate: 1.0 },
});

const ttsMax = await sendTts({ text: "가".repeat(600) + " [발음]" });
assert.equal(ttsMax.status, 200);

failTts = true;
const ttsFailed = await sendTts({ text: "테스트 문장입니다." });
failTts = false;
assert.equal(ttsFailed.status, 502);
const ttsFailedBody = await ttsFailed.text();
assert.ok(!ttsFailedBody.includes("offline-tts-secret-key"));

const ttsRateIp = "203.0.113.9";
for (let i = 0; i < 30; i++) {
  assert.equal((await sendTts({ text: "반복 테스트" }, ttsRateIp)).status, 200);
}
const ttsLimited = await sendTts({ text: "반복 테스트" }, ttsRateIp);
assert.equal(ttsLimited.status, 429);
assert.ok(Number(ttsLimited.headers.get("retry-after")) > 0);
console.log("PASS  TTS text cleaning, 600-char boundary, MP3 synthesis, secret redaction and 30-request limit");

for (const q of speaking) {
  assert.equal("demoTranslations" in q.prompt, false);
  for (const lang of ["ja", "zh", "vi", "id"]) {
    const localized = getLocalizedSpeakingDemo(q, lang);
    assert.equal(localized.usedSampleAudio, true);
    assert.equal(localized.totalScore, q.demoResult.totalScore);
    assert.equal(localized.recognizedTranscript, q.sampleTranscript);
    assert.equal(localized.modelAnswer.text, q.modelAnswer);
    assert.notEqual(localized.summary, q.demoResult.summary);
    nonempty(
      localized.summary,
      localized.criteria.pronunciationClarity.feedback,
      localized.criteria.fluencyPauses.feedback,
      localized.criteria.contentGrammar.feedback,
    );
    for (const [idx, item] of localized.coachingItems.entries()) {
      assert.equal(item.area, q.demoResult.coachingItems[idx].area);
      assert.equal(item.original, q.demoResult.coachingItems[idx].original);
      assert.equal(item.improved, q.demoResult.coachingItems[idx].improved);
      assert.notEqual(item.tip, q.demoResult.coachingItems[idx].tip);
      nonempty(item.tip);
    }
    if (lang === "ja" || lang === "zh") {
      const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
      assert.match(localized.summary, cjk);
      for (const criterion of Object.values(localized.criteria)) {
        assert.match(criterion.feedback, cjk);
      }
      for (const item of localized.coachingItems) assert.match(item.tip, cjk);
    }
  }
}

const directJa = await post(record, audio("task6-kiosk", "ja", "direct-ja-live"));
assert.match(directJa.summary, /^翻訳/);
assert.match(directJa.criteria.pronunciationClarity.feedback, /^翻訳/);
assert.match(directJa.criteria.fluencyPauses.feedback, /^翻訳/);
assert.match(directJa.criteria.contentGrammar.feedback, /^翻訳/);
assert.match(directJa.coachingItems[0].tip, /\[마나젇씀니다\]/);
assert.equal(directJa.coachingItems[0].improved, "많아졌습니다 [마나젇씀니다]");
assert.equal(directJa.totalScore, 194);

const offTopicEn = await withEvidence(record, audio("task6-remote", "en", "offtopic-ja"), {
  recognizedTranscript: "저는 어제 야구를 봤습니다.",
  offTopic: true,
  criteria: undefined,
});
assert.equal(offTopicEn.totalScore, 0);
const offTopicJa = await post(record, audio("task6-remote", "ja", "offtopic-ja"));
assert.equal(offTopicJa.totalScore, 0);
assert.match(offTopicJa.summary, /^翻訳/);
for (const criterion of Object.values(offTopicJa.criteria)) {
  assert.match(criterion.feedback, /^翻訳/);
}
for (const item of offTopicJa.coachingItems) {
  assert.match(item.tip, /^(翻訳|再訳)/);
}

process.env.GEMINI_MODEL = "gemini-primary-test";
failTranslateModel = "gemini-primary-test";
try {
  const fallbackJa = await post(record, audio("task6-early-edu", "ja", "fallback-translate-ja"));
  assert.equal(failTranslateModel, null);
  assert.match(fallbackJa.summary, /^翻訳/);
  assert.match(fallbackJa.criteria.pronunciationClarity.feedback, /^翻訳/);
  assert.match(fallbackJa.coachingItems[0].tip, /\[마나젇씀니다\]/);
} finally {
  failTranslateModel = null;
  delete process.env.GEMINI_MODEL;
}
console.log("PASS  Speaking 5-language sample demos, live ja translation (normal/off-topic) and translation retry");

assert.equal(TOPIK_SCHEDULE_2027.length, 15);
assert.deepEqual(
  TOPIK_SCHEDULE_2027.filter((s) => s.type === "pbt").map((s) => [s.round, s.date]),
  [
    ["110th", "2027-01-10"],
    ["111th", "2027-04-11"],
    ["112th", "2027-05-16"],
    ["113th", "2027-07-04"],
    ["114th", "2027-10-17"],
    ["115th", "2027-11-14"],
  ]
);
assert.deepEqual(
  TOPIK_SCHEDULE_2027.filter((s) => s.type === "ibt").map((s) => [s.round, s.date]),
  [
    ["17th", "2027-02-20"],
    ["18th", "2027-03-20"],
    ["19th", "2027-06-12"],
    ["20th", "2027-08-28"],
    ["21st", "2027-10-23"],
    ["22nd", "2027-11-27"],
  ]
);
assert.deepEqual(
  TOPIK_SCHEDULE_2027.filter((s) => s.type === "speaking").map((s) => [s.round, s.date]),
  [
    ["13th", "2027-03-20"],
    ["14th", "2027-06-12"],
    ["15th", "2027-10-23"],
  ]
);
assert.equal(getKstDateString(new Date("2027-01-09T14:59:59Z")), "2027-01-09");
assert.equal(getKstDateString(new Date("2027-01-09T15:00:00Z")), "2027-01-10");

const on20261228 = getUpcomingTopikExams("2026-12-28");
assert.deepEqual(
  on20261228.map((e) => [e.type, e.session?.round, e.shortDate, e.dDayLabel, e.href]),
  [
    ["pbt", "110th", "Jan 10", "D-13", "/practice?mode=writing"],
    ["ibt", "17th", "Feb 20", "D-54", "/practice?mode=writing"],
    ["speaking", "13th", "Mar 20", "D-82", "/practice?mode=speaking"],
  ]
);

const onPbtDay = getUpcomingTopikExams("2027-01-10")[0];
assert.equal(onPbtDay.session?.round, "110th");
assert.equal(onPbtDay.daysUntil, 0);
assert.equal(onPbtDay.dDayLabel, "D-Day");

const afterPbtDay = getUpcomingTopikExams("2027-01-11")[0];
assert.equal(afterPbtDay.session?.round, "111th");
assert.equal(afterPbtDay.session?.date, "2027-04-11");
assert.equal(afterPbtDay.shortDate, "Apr 11");
assert.equal(afterPbtDay.dDayLabel, "D-90");

const onMar20 = getUpcomingTopikExams("2027-03-20");
assert.equal(onMar20[1].session?.round, "18th");
assert.equal(onMar20[1].dDayLabel, "D-Day");
assert.equal(onMar20[2].session?.round, "13th");
assert.equal(onMar20[2].dDayLabel, "D-Day");

const onMar21 = getUpcomingTopikExams("2027-03-21");
assert.equal(onMar21[1].session?.round, "19th");
assert.equal(onMar21[1].session?.date, "2027-06-12");
assert.equal(onMar21[2].session?.round, "14th");
assert.equal(onMar21[2].session?.date, "2027-06-12");

const afterAll2027 = getUpcomingTopikExams("2027-11-28");
assert.ok(afterAll2027.every((e) => e.session === null && e.dDayLabel === null));
console.log("PASS  2027 TOPIK schedule (15 sessions), KST boundary and D-Day rollover");

assert.deepEqual(resolveWritingModelAnswer("가".repeat(175), ebook.modelAnswer), {
  text: ebook.modelAnswer,
  charCount: ebook.modelAnswer.length,
  isOptimalRange: true,
  usedFallback: true,
});
assert.deepEqual(resolveWritingModelAnswer("가".repeat(175)), {
  text: "가".repeat(175),
  charCount: 175,
  isOptimalRange: false,
  usedFallback: false,
});
assert.deepEqual(resolveWritingModelAnswer("가".repeat(315)), {
  text: "가".repeat(315),
  charCount: 315,
  isOptimalRange: false,
  usedFallback: false,
});
assert.deepEqual(resolveWritingModelAnswer("  " + "가".repeat(199) + "  "), {
  text: "가".repeat(199),
  charCount: 199,
  isOptimalRange: false,
  usedFallback: false,
});
assert.deepEqual(resolveWritingModelAnswer("  " + "가".repeat(200) + "  "), {
  text: "가".repeat(200),
  charCount: 200,
  isOptimalRange: true,
  usedFallback: false,
});
assert.deepEqual(resolveWritingModelAnswer("가".repeat(300)), {
  text: "가".repeat(300),
  charCount: 300,
  isOptimalRange: true,
  usedFallback: false,
});

for (const q of writing) {
  for (const [idx, modelAnswer] of [
    { text: "가".repeat(175) },
    { text: "가".repeat(199) },
    { text: "가".repeat(301) },
    { text: "" },
    null,
  ].entries()) {
    const uniqueEssay = q.modelAnswer + "가".repeat(idx + 1);
    const result = await withEvidence(grade, { questionId: q.id, essay: uniqueEssay }, { modelAnswer });
    assert.equal(result.modelAnswer.text, q.modelAnswer, q.id + " case " + idx);
    assert.equal(result.modelAnswer.charCount, q.modelAnswer.length, q.id + " case " + idx);
    assert.equal(
      resolveModelAnswerBreakdown(q.modelAnswerBreakdown, result.modelAnswer.text, "writing", q.modelAnswer).isDynamic,
      false,
      q.id + " breakdown " + idx
    );
  }
}
for (const [idx, len] of [200, 300].entries()) {
  const validText = "가".repeat(len);
  const result = await withEvidence(
    grade,
    { questionId: ebook.id, essay: ebook.modelAnswer + "나".repeat(idx + 1) },
    { modelAnswer: { text: validText } }
  );
  assert.equal(result.modelAnswer.text, validText);
  assert.equal(result.modelAnswer.charCount, len);
}
console.log("PASS  Writing Q53 modelAnswer 200–300 char fallback, trim boundaries and breakdown alignment");

const hangulError = "Please write your response in Korean (Hangul) to receive a TOPIK Q53 evaluation.";
const promptsBeforeReject = prompts.length;
const englishOnlyEssay =
  "According to the Korea Reading Research Institute, e-book usage among Koreans in their 20s rose from 28% in 2021 to 44% in 2023 and 63% in 2025 due to mobile device convenience and monthly subscriptions, and it will continue to rise.";
assert.equal(englishOnlyEssay.length, 233);
const gibberishEssay = "asdfghjkl ㅋㅋㅋㅋ ".repeat(4).trim();
assert.equal(gibberishEssay.length, 59);
const lowHangulEssay = "한국독서연구소 2021년 28% " + "english ".repeat(8);
for (const badEssay of [englishOnlyEssay, gibberishEssay, lowHangulEssay]) {
  const rejected = await post(grade, { questionId: ebook.id, essay: badEssay }, 400);
  assert.equal(rejected.error, hangulError);
}
assert.equal(prompts.length, promptsBeforeReject);

for (const target of [writing[1], writing[2]]) {
  const offTopic = await post(grade, { questionId: target.id, essay: ebook.modelAnswer });
  checkScore(offTopic, 30);
  assert.equal(offTopic.totalScore, 0);
  assert.equal(offTopic.criteria.taskCompletion.score, 0);
  assert.equal(offTopic.criteria.structure.score, 0);
  assert.equal(offTopic.criteria.naturalnessGrammar.score, 0);
  assert.equal(offTopic.estimatedLevel, "Below Level 3");
  assert.equal(offTopic.modelAnswer.text, target.modelAnswer);
  for (const domain of Object.values(offTopic.criteria)) {
    assert.ok(domain.feedback.includes("Off-topic: Response does not address the selected Q53 prompt."), domain.feedback);
  }
}
const offTopicWritingJa = await post(grade, { questionId: writing[1].id, essay: ebook.modelAnswer, feedbackLanguage: "ja" });
assert.equal(offTopicWritingJa.totalScore, 0);
assert.match(offTopicWritingJa.summary, /^翻訳/);
assert.match(offTopicWritingJa.criteria.taskCompletion.feedback, /^翻訳/);

const wrong35Essay = lunch.modelAnswer.replace("36%", "35%");
const noDoubleCount = await withEvidence(grade, { questionId: lunch.id, essay: wrong35Essay }, {
  trend2: "",
  spelling: ["35%", "2025", "2025년"],
});
assert.equal(noDoubleCount.criteria.taskCompletion.score, 6);
assert.equal(noDoubleCount.criteria.naturalnessGrammar.score, 16);
assert.equal(noDoubleCount.totalScore, 29);
assert.doesNotMatch(noDoubleCount.criteria.naturalnessGrammar.feedback, /35%|2025/);

const mixedSpellingEssay = lunch.modelAnswer.replace("36%", "35%").replace("19%로 증가", "19%로늘었다 증가");
const keepsRealSpelling = await withEvidence(grade, { questionId: lunch.id, essay: mixedSpellingEssay }, {
  trend2: "",
  spelling: ["35%", "19%로늘었다"],
});
assert.equal(keepsRealSpelling.criteria.naturalnessGrammar.score, 15);
assert.match(keepsRealSpelling.criteria.naturalnessGrammar.feedback, /19%로늘었다/);
assert.doesNotMatch(keepsRealSpelling.criteria.naturalnessGrammar.feedback, /“35%”/);

// Observe the requested delays without sleeping during simulated outages.
const realTimeout = globalThis.setTimeout;
const delays = [];
try {
  globalThis.setTimeout = (callback, delay, ...args) => {
    if (delay === 900 || delay === 1800) {
      delays.push(delay);
      return realTimeout(callback, 0, ...args);
    }
    return realTimeout(callback, delay, ...args);
  };
  for (const [handler, failures] of [[grade, gradeFailures], [record, audioFailures]]) {
    for (const [i, [errors, expected]] of [
      [[408, 429], 200], [[503, "bad-json"], 200], [["bad-json", 500, 502], 502], [[403], 502],
    ].entries()) {
      const body = handler === grade ? { essay: ebook.modelAnswer + " 오류검사" + i }
        : audio("task6-kiosk", "en", "outage-" + i);
      const before = fetchCount;
      delays.length = 0;
      failures.push(...errors);
      await post(handler, body, expected);
      assert.equal(failures.length, 0);
      assert.equal(fetchCount - before, i === 3 ? 1 : 3);
      assert.deepEqual(delays, i === 3 ? [] : [900, 1800]);
    }
  }
} finally {
  globalThis.setTimeout = realTimeout;
}
console.log("PASS  Both routes retry 408/429/5xx and malformed JSON twice with 900/1800 ms backoff, no 403 retry");

// Only controlled labels and actual upstream status may reach the Worker logs.
const logged = [];
const savedError = console.error;
try {
  console.error = (...args) => logged.push(args.join(" "));
  for (const [handler, body] of [
    [grade, { essay: ebook.modelAnswer + " 로그 검증용입니다." }],
    [record, audio("task6-kiosk", "en", "diagnostic-case")],
  ]) {
    const before = fetchCount;
    simulatedProviderError = { status: 400, error: { status: "FAILED_PRECONDITION",
      message: "User location is not supported for the API use. private-example " + process.env.GEMINI_API_KEY } };
    const failure = await post(handler, body, 502);
    assert.equal(fetchCount, before + 1);
    assert.equal(failure.error, "Grading is unavailable. Please try again later.");
    assert.match(logged.at(-1), /\[Grade\].*"status":400.*"code":"LOCATION_UNSUPPORTED"/);
  }
  simulatedProviderError = { status: 403, error: { status: "private-example", message: "private-example" } };
  await post(record, audio("task6-kiosk", "en", "diagnostic-private"), 502);
  assert.match(logged.at(-1), /"status":403.*"code":"UPSTREAM_HTTP_ERROR"/);
  simulatedProviderError = null;
  gradeFailures.push(429, 503);
  await post(grade, { essay: ebook.modelAnswer + " 일시적인 오류 복구 확인." });
  assert.match(logged.at(-2), /"status":429.*"retrying":true/);
  assert.match(logged.at(-1), /"status":503.*"retrying":true/);
  assert.doesNotMatch(logged.join(" "), /private-example|offline-test|한국독서연구소|diagnostic-case|User location/);
} finally {
  simulatedProviderError = null;
  console.error = savedError;
}
console.log("PASS  Safe Gemini diagnostics for both routes, region rejection, retries and secret redaction");

const localizedId = await post(record, audio("task6-kiosk", "id", "indonesian-labels"));
assert.match(localizedId.criteria.contentGrammar.feedback, /Bahasa: /);
assert.match(localizedId.criteria.contentGrammar.feedback, /Isi dan pemenuhan tugas:/);
assert.match(localizedId.criteria.contentGrammar.feedback, /Pengurangan nilai:/);
assert.doesNotMatch(JSON.stringify(localizedId), /\b(?:Language|Content & task|Met|Deductions):/i);
assert.match(localizedId.coachingItems[0].tip, /마나젇씀니다/);
assert.match(localizedId.summary, /Bahasa:/);
assert.equal(localizedId.totalScore, 194);
console.log("PASS  Indonesian Speaking checklist, summary and tips use localized labels");

const fallbackBefore = prompts.length;
const modelsBefore = gradeModels.length;
process.env.GEMINI_MODEL = "gemini-primary-test";
try {
  gradeFailures.push(503);
  const recoveredFallback = await post(grade, { questionId: ebook.id, essay: ebook.modelAnswer + "가".repeat(10) });
  assert.equal(recoveredFallback.totalScore, 30);
  assert.equal(gradeFailures.length, 0);
  assert.equal(prompts.length, fallbackBefore + 2);
  assert.deepEqual(gradeModels.slice(modelsBefore), ["gemini-primary-test", "gemini-primary-test"]);
} finally {
  gradeFailures.length = 0;
  delete process.env.GEMINI_MODEL;
}

const badJsonBefore = prompts.length;
gradeFailures.push("bad-json");
const recoveredJson = await post(grade, { questionId: ebook.id, essay: ebook.modelAnswer + "나".repeat(10) });
assert.equal(recoveredJson.totalScore, 30);
assert.equal(gradeFailures.length, 0);
assert.equal(prompts.length, badJsonBefore + 2);

const failedEssay = ebook.modelAnswer + "다".repeat(10);
gradeFailures.push(503, 503, 503);
const failedResp = await post(grade, { questionId: ebook.id, essay: failedEssay }, 502);
assert.equal(failedResp.error, "Grading is unavailable. Please try again later.");
assert.equal(gradeFailures.length, 0);
const retriedAfterFailure = await post(grade, { questionId: ebook.id, essay: failedEssay }, 200);
assert.equal(retriedAfterFailure.totalScore, 30);

console.log("PASS  Writing Q53 Hangul gate, off-topic 0/30, numeric spelling filter and configured model retries");

const insufficientMsg = "Insufficient speech / Off-topic: Please speak in Korean addressing the prompt.";
const greetingResult = await withEvidence(record, audio("task6-kiosk", "en", "ultra-short-greeting"), {
  recognizedTranscript: "안녕하세요.",
  offTopic: false,
  criteria: {
    pronunciationClarity: { met: ["Clear"], deductions: [{ reason: "Too short", points: 25 }] },
    fluencyPauses: { met: [], deductions: [{ reason: "Too short", points: 35 }] },
    contentGrammar: { met: [], deductions: [{ reason: "No content", points: 70 }] },
  },
});
assert.equal(greetingResult.totalScore, 0);
assert.equal(greetingResult.criteria.pronunciationClarity.score, 0);
assert.equal(greetingResult.criteria.fluencyPauses.score, 0);
assert.equal(greetingResult.criteria.contentGrammar.score, 0);
assert.equal(greetingResult.estimatedLevel, "Below Level 1");
assert.equal(greetingResult.modelAnswer.text, speaking[0].modelAnswer);
assert.ok(greetingResult.summary.includes(insufficientMsg));
for (const domain of Object.values(greetingResult.criteria)) {
  assert.ok(domain.feedback.includes(insufficientMsg), domain.feedback);
}

const shortWithCredits = await withEvidence(record, audio("task6-kiosk", "en", "ultra-short-nonzero"), {
  recognizedTranscript: "안녕하세요.",
  offTopic: false,
  criteria: {
    pronunciationClarity: { met: ["Clear"], deductions: [] },
    fluencyPauses: { met: ["Fluent"], deductions: [] },
    contentGrammar: { met: ["Greeting"], deductions: [{ reason: "Brief", points: 20 }] },
  },
});
assert.equal(shortWithCredits.totalScore, 0);
assert.equal(shortWithCredits.estimatedLevel, "Below Level 1");
assert.ok(shortWithCredits.summary.includes(insufficientMsg));

const zeroContentFullSpeech = await withEvidence(record, audio("task6-kiosk", "en", "zero-content-full"), {
  recognizedTranscript: "오늘 날씨가 아주 좋습니다. 저는 공원에서 산책을 오래 했습니다.",
  offTopic: false,
  criteria: {
    pronunciationClarity: { met: ["Clear"], deductions: [{ reason: "Minor", points: 25 }] },
    fluencyPauses: { met: ["Steady"], deductions: [{ reason: "Minor", points: 35 }] },
    contentGrammar: { met: [], deductions: [{ reason: "No relevant content", points: 70 }] },
  },
});
assert.equal(zeroContentFullSpeech.totalScore, 0);
assert.equal(zeroContentFullSpeech.criteria.pronunciationClarity.score, 0);
assert.equal(zeroContentFullSpeech.criteria.fluencyPauses.score, 0);
assert.equal(zeroContentFullSpeech.criteria.contentGrammar.score, 0);
assert.equal(zeroContentFullSpeech.estimatedLevel, "Below Level 1");
assert.ok(zeroContentFullSpeech.summary.includes(insufficientMsg));
for (const domain of Object.values(zeroContentFullSpeech.criteria)) {
  assert.ok(domain.feedback.includes(insufficientMsg), domain.feedback);
}

const greetingJa = await post(record, audio("task6-kiosk", "ja", "ultra-short-greeting"));
assert.equal(greetingJa.totalScore, 0);
assert.match(greetingJa.summary, /^翻訳/);
assert.ok(translations.at(-1).prompt.includes("文体"));
assert.ok(translations.at(-1).prompt.includes("敬語レベル"));
assert.ok(translations.at(-1).prompt.includes("登録"));

console.log("PASS  Speaking ultra-short/zero-content 0/200 guard and Japanese register translation prompt");
