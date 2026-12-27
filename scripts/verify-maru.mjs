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
const { SPEAKING_QUESTIONS: speaking, SPEAKING_TASK4_QUESTION } = await import("@/data/mockSpeaking");
const { translationMask } = await import("@/lib/grading");
const { POST: grade } = await import("@/app/api/grade/route");
const { POST: record } = await import("@/app/api/grade-speaking/route");
const { POST: join } = await import("@/app/api/waitlist/route");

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
  }
}

assert.deepEqual(writing.map(q => q.id), ["q53-ebook", "q53-lunch", "q53-travel"]);
assert.deepEqual(speaking.map(q => q.id), ["task6-kiosk", "task6-remote", "task6-early-edu"]);
assert.equal(new Set([...writing, ...speaking].map(q => q.id)).size, 6);
for (const q of [...writing, ...speaking]) {
  nonempty(q.titleKo, q.titleEn, q.instructionKo, q.instructionEn, q.formatLabel, q.modelAnswer);
  assert.equal(q.prompt.id, q.id);
}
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
let failTranslation = false;
globalThis.fetch = async (url, options) => {
  const body = JSON.parse(options.body);
  if (url === process.env.WAITLIST_WEBHOOK_URL) {
    webhooks.push(body);
    return Response.json({});
  }
  const prompt = body.systemInstruction.parts[0].text;
  const part = body.contents[0].parts[0];
  let output;
  if (prompt.startsWith("Target language:")) {
    const input = JSON.parse(part.text);
    translations.push({ prompt, input });
    const retry = prompt.includes("Previous attempt");
    const localize = value => (retry ? "再訳 " : "翻訳 ") +
      (value.match(/\{\{\d+\}\}/g) ?? []).join(" ").replaceAll("{{", "{{ ").replaceAll("}}", " }}");
    output = Object.fromEntries(Object.entries(input).map(([key, value]) =>
      [key, Array.isArray(value) ? value.map(localize) : localize(value)]));
    const key = input.tips ? "tips" : "reasons";
    if (!retry || failTranslation) output[key][0] = input[key][0];
    if (!retry && input.tips) output.tips.pop();
  } else {
    prompts.push({ prompt, part, config: body.generationConfig });
    if (part.text) {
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
      const criterion = { met: ["Clear speech"], deductions: [{ points: 2, reason: "Short pause" }] };
      output = {
        recognizedTranscript: "한국어 발화", estimatedLevel: "Level 5", summary: "Good pacing for 20대.",
        criteria: { pronunciationClarity: criterion, fluencyPauses: criterion, contentGrammar: criterion },
        coachingItems: ["Pronunciation", "Fluency", "Grammar"].map((area, i) => ({
          area, original: "발화", improved: "발음", tip: "Practise saying 많이 [마니] " + i,
        })),
        modelAnswer: { text: "답변", estimatedSeconds: 60 },
      };
    }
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
    await check(essay);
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
}
assert.equal(prompts.length, initial + 3);
const count = prompts.length;
await post(record, audio(undefined));
await post(record, audio(SPEAKING_TASK4_QUESTION.id));
await post(grade, { questionId: Q53_QUESTION.id, essay: ebook.sampleEssay });
const translated = await post(record, audio("task6-remote", "ja"));
assert.equal(translations.length, 2);
assert.match(translations[1].prompt, /tips\[0\], tips\[2\]/);
assert.match(translated.summary, /^翻訳 .*20대/);
assert.equal(translated.recognizedTranscript, "한국어 발화");
assert.ok(translated.coachingItems.every(item => item.tip.includes("많이 [마니]")));
assert.deepEqual(translated.coachingItems.map(item => item.tip.slice(0, 2)), ["再訳", "翻訳", "再訳"]);
await post(record, audio("task6-remote", "ja"));
assert.equal(translations.length, 2);
const written = await post(grade, { essay: ebook.sampleEssay, feedbackLanguage: "ja" });
assert.equal(translations.length, 4);
assert.match(translations[3].prompt, /reasons\[0\]/);
assert.match(written.corrections[0].explanation, /^再訳 .*때문에이다/);
assert.equal(written.modelAnswer.text, ebook.sampleEssay);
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
console.log("PASS  Speaking inputs and prompts, cache isolation, recovery and single retry budget");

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
