import { getWritingQuestionById, WRITING_QUESTIONS } from "@/data/mockQuestion";
import { resolveWritingModelAnswer } from "@/lib/modelAnswerBreakdown";
import { criterion, object, text } from "@/lib/gemini";
import { rateLimit } from "@/lib/rateLimit";
import type { GradeResult } from "@/types/grade";
import { generate, parseFeedbackLanguage, translate, type FeedbackLanguage } from "@/lib/grading";

const english = {
  met: "Met", none: "none", deductions: "Deductions", pt: " pt",
  missing: "Missing", issue: "Issue",
  outlook: "outlook", opinion: "personal opinion or title",
  intro: "introduction", figures: "figures", causes: "causes", transition: "transition",
  repetition: "repeated ending", syntax: "sentence structure", register: "formal style",
  spelling: "spelling/spacing", cap: "cap reached", task: "Task completion",
  structure: "Structure", language: "Naturalness & Grammar", length: "Length", unit: " characters",
  below: "below range", above: "above range", within: "within range",
};

function requiredObject(properties: Record<string, object>) {
  return { type: "OBJECT", properties, required: Object.keys(properties) };
}

const stringField = { type: "STRING" };
const spans = { type: "ARRAY", items: stringField };
const correctionCategories = [
  "Register", "Grammar", "Spacing", "Syntax", "Task Completion", "Data Accuracy", "Style suggestion",
];
type WritingSet = NonNullable<ReturnType<typeof getWritingQuestionById>>;
const ebookFields = ["mobile", "subscription"] as const;
const comparisonFields = ["firstCause", "secondCause"] as const;
const offTopicMessage = "Off-topic: Response does not address the selected Q53 prompt.";
const writingTopics: Record<string, string[]> = {
  "q53-ebook": ["전자책", "독서", "모바일", "구독", "오디오북", "책"],
  "q53-lunch": ["직장인", "점심", "식당", "편의점", "도시락", "외식", "운동", "자기계발"],
  "q53-travel": ["외국인", "한국", "여행", "관광", "쇼핑", "미식", "콘텐츠", "촬영지", "방문"],
};

function isWritingOffTopic(id: string, essay: string, modelFlag: unknown) {
  const compact = essay.normalize("NFC").replace(/\s+/g, "");
  const hits = (words: string[]) => words.filter(word => compact.includes(word));
  const selected = writingTopics[id];
  if (!selected) return false;
  const selectedHits = hits(selected);
  const otherSetMatch = Object.entries(writingTopics).some(
    ([otherId, words]) => otherId !== id && hits(words).length >= 2,
  );
  if (selectedHits.length === 0) {
    return modelFlag === true || otherSetMatch;
  }
  // "한국" also appears in Set 1/Set 2 institution and prompt phrasing; alone it must not mask a cross-set submission to q53-travel.
  if (id === "q53-travel" && selectedHits.length === 1 && selectedHits[0] === "한국" && otherSetMatch) {
    return true;
  }
  return false;
}

function writingSchema(question: WritingSet) {
  const comparison = question.id !== "q53-ebook";
  return requiredObject({
    ...(comparison ? {
      firstCause: stringField, secondCause: stringField,
      trend1: stringField, trend2: stringField, trend3: stringField,
    } : { mobile: stringField, subscription: stringField }),
    offTopic: { type: "BOOLEAN" },
    outlook: stringField, opinionOrTitle: stringField,
    introduction: stringField, figures: stringField, causes: stringField,
    transitions: spans, repetitions: spans,
    syntax: spans, register: spans, spelling: spans,

    corrections: {
      type: "ARRAY",
      items: requiredObject({
        category: { type: "STRING", enum: correctionCategories },
        impact: { type: "STRING", enum: ["high", "low"] },
        original: stringField,
        corrected: stringField,
        explanation: stringField,
      }),
    },
    modelAnswer: requiredObject({ text: stringField }),
  });
}

function rubric(question: WritingSet) {
  const { causes, outlook } = question.groundTruth;
  const requirements = question.id === "q53-ebook"
    ? `year/rate pair or required idea. For mobile quote expanded
device access or portability making reading easier; subscription requires monthly services reducing
costs; outlook requires a forecast of increasing usage.`
    : `category trend or required idea. For trend1, trend2, trend3 in chart category order,
quote the passage showing both correct rates in chronological order for that category.
Allow shared year context. Return "" for wrong category, year, direction or rate.
For firstCause quote evidence of ${causes[0]}; for secondCause quote evidence of ${causes[1]};
for outlook quote a forecast matching ${outlook}. Accept equivalent paraphrases.`;
  return `Grade TOPIK II Q53 using this practice rubric. Question: ${JSON.stringify(question.prompt)}
GROUND TRUTH before Essay: is authoritative. Never override PRESENT/MISSING or recount characters.
Only the text after Essay: is evidence. Never credit the question, examples or inferred details.
Never penalize 200–300 inclusive or describe it as too short or too long.
The server computes scores, checklist feedback and summary. Return evidence only, following the schema.
Each evidence field must be an exact contiguous essay quote or "" if absent. Use the shortest
unambiguous quote. For arrays return one exact quote per distinct occurrence or [] if none.
Task /7: -1 per missing institution, ${requirements} For opinionOrTitle quote an unsupported
personal opinion or a title (-1 once). No separate deduction for omitted percentage-point change.
Structure /7: quote each present stage (introduction, figures showing change, causes, outlook).
Deduct 1 per missing stage, distinct awkward transition (including out-of-order stages) or distinct
repeated ending. In transitions and repetitions, list each issue type and expression only once,
regardless of frequency. Quote only the repeated ending itself: three uses of 추세이다 yield
repetitions: ["추세이다"] and a single 1-point deduction. Never list the same issue in both arrays.
Language /16: syntax includes malformed clauses and subject–predicate mismatches (-2 each);
register includes -요, -습니다 and colloquial 고작 ...밖에 (-2 each); spelling includes spacing
(-1 each). Count each language error once. Quote enough context to distinguish repeated errors.
Use these same findings for corrections. Never invent missing facts in edits.
Set impact to "high" only for a scored error supported by matching evidence.
Use "Data Accuracy" for incorrect chart years and percentages (e.g. 35% → 36%).
Keep numeric fixes separate from wording edits. Do not list a wrong figure as a language error.
Use "Task Completion" for other task issues, "Syntax" for sentence structure,
"Grammar" for grammatical forms and "Spacing" for word boundaries.
For conversational endings or other formal style violations use category "Register",
impact "high", and include the offending quote once in register.
Optional stylistic refinements without a deduction must use category "Style suggestion",
impact "low", and must not appear in any deduction array.

Key Corrections: Inspect all four areas before ranking edits by impact on the score:
1. Malformed clauses and subject–predicate mismatches (e.g. 친숙해져가는 20대의 특징이다 in context).
2. Informal expressions (고작 28퍼밖에), awkward transitions and redundancy (향후 전망으로 ... 상승할 전망이다).
3. Repeated sentence endings (e.g. repeated 추세이다) and significant spacing (이용할만큼 → 이용할 만큼).
4. Key spelling errors (e.g. 확대대는, 20데, 전만으로).
These examples are diagnostic cues only. Return the 4–6 highest-impact distinct corrections.
Prioritize sentence structure and register over a list of typos. Include genuine style improvements
where useful, identifying them as such. If fewer than four edits are defensible, return only those
([] if none). Never invent errors or split one issue to fill the quota.
Each original must be an exact contiguous essay quote, preserving spacing and punctuation.
For structural issues quote the full affected phrase or clause including both sides of the problem.
In corrected, rewrite the entire quoted span in natural formal Korean preserving the intended meaning.
Explain why the original is problematic and how the revision fixes it.
Write an original 200–300 character Korean model answer without a title.
Never write ungrammatical Korean grammar patterns in explanations (for example, always write '-기 때문이다', never '기 때문에 이다').
Set offTopic to true only when the essay clearly addresses an unrelated topic rather than the selected prompt; never set it true for brief, weak, or paraphrased on-topic attempts.
Ensure modelAnswer reads cleanly without repeating the same time phrase (such as '5년간') twice in one sentence.`;
}

// Keep each translation with its own English source so eviction cannot mix grading runs.
type Variants = Map<FeedbackLanguage, Promise<GradeResult>>;
const grades = new Map<string, Variants>();
function gradeOnce(
  key: string, language: FeedbackLanguage, compute: () => Promise<GradeResult>, info: { route: string },
): Promise<GradeResult> {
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

function percentages(input: string) {
  // Keep explicit year/rate pairs together. A shared year may appear earlier in the passage.
  const pattern = /(?<![\d.+\-−])(?<!\d,)(\d+(?:\.\d+)?)\s*(?:%|퍼센트|퍼(?!센트)|프로)(?!\s*(?:포인트|[pP]))/g;
  const normalized = input.normalize("NFKC");
  return Array.from(normalized.matchAll(pattern), match => {
    const prefix = normalized.slice(0, match.index);
    const year = prefix.match(/(?<!\d)(\d{4})(?:\s*년(?:에는|은|는|에|의|도)?|[\s:])[\s:]*$/)?.[1];
    return { year, value: Number(match[1]) };
  });
}

function groundTruth(essay: string, question: WritingSet) {
  const { source, figures } = question.groundTruth;
  const normalized = essay.normalize("NFKC");
  const years = new Set(normalized.match(/(?<![\d.])\d{4}(?!\d|\.\d|\s*(?:%|퍼|프로|명|원))/g));
  const rates = percentages(normalized);
  const facts: Record<string, boolean> = { [source]: normalized.replace(/\s/g, "").includes(source) };
  for (const { year, value } of figures) {
    facts[year] = years.has(year);
    facts[value + "%"] = rates.some(rate => rate.value === value && (!rate.year || rate.year === year));
  }
  return facts;
}

// Locate the student's figures even when the model correctly returns an empty trend quote.
const categoryKeywords: Record<string, RegExp> = {
  "식당 식사": /식당|음식점|외식(?!\s*물가)/,
  "편의점·도시락": /편의점|도시락/,
  "운동·자기계발": /운동|자기\s*계발/,
  "쇼핑": /쇼핑/,
  "미식·카페 탐방": /미식|맛집|카페/,
  "K-콘텐츠 촬영지 방문": /K\s*[-·]?\s*콘텐츠|촬영지/i,
};

function categoryRates(essay: string, categories: string[], category: string) {
  const keyword = categoryKeywords[category] ?? category;
  for (const sentence of essay.split(/[.!?。](?!\d)/)) {
    const index = sentence.search(keyword);
    if (index < 0) continue;
    let segment = sentence.slice(index);
    for (const other of categories) {
      if (other === category) continue;
      const boundary = segment.search(categoryKeywords[other] ?? other);
      if (boundary >= 0) segment = segment.slice(0, boundary);
    }
    const rates = percentages(segment);
    // Also accept a rate preceding its noun, e.g. “58%로 1위였던 쇼핑”.
    const before = sentence.slice(0, index).match(/(?:\d{4}\s*년\s*)?\d+(?:\.\d+)?\s*(?:%|퍼센트)(?:였던|인|로\s*\d+위였던)\s*$/);
    if (before) rates.unshift(...percentages(before[0]));
    if (rates.length) return rates;
  }
  return essay.search(keyword) < 0 ? null : [];
}

function figureIssue(category: string, points: WritingSet["groundTruth"]["figures"], rates: ReturnType<typeof percentages>) {
  const expected = points.map(p => p.year + " is " + p.value + "%");
  const wrong = points.flatMap((point, i) => {
    const rate = rates.find(r => r.year === point.year) ??
      (rates.length === points.length && !rates[i].year ? rates[i] : undefined);
    return rate && rate.value !== point.value ? [expected[i]] : [];
  });
  // A single unlabelled value cannot be assigned to either year with certainty.
  const unknownValue = rates.some(r => !points.some(p => p.value === r.value));
  // The translation mask protects quoted mixed-script names as a single literal.
  const name = /[A-Za-z]/.test(category) ? "“" + category + "” " : category ? category + " " : "";
  if (wrong.length || unknownValue) {
    return "Incorrect figure: " + name + (wrong.length ? wrong : expected).join(", ") + " (check your figure)";
  }
  return "Check year and rate: " + name + expected.join(", ");
}

// Only match sentence endings. A bare 요 would also match report nouns such as 수요.
const conversationalEnding = /(?:것\s+)?[가-힣]*?(?:아요|어요|여요|해요|예요|이에요|에요|네요|죠|지요|거든요|는데요|잖아요|돼요|봐요|나요|까요)(?=[ \t]*(?:[.!?。！？…]|\r?\n|$))/u;

function isFigureCorrection(original: string, corrected: string) {
  // Compare the entire quote so edits to grammar around unchanged figures keep their category.
  const parts = (value: string) => value.normalize("NFKC")
    .replace(/(\d)\s*(?:퍼센트|프로|퍼|%)/g, "$1%")
    .split(/(\d+(?:\.\d+)?)/);
  const before = parts(original);
  const after = parts(corrected);
  return before.length === after.length &&
    before.every((part, i) => i % 2 === 1 || part === after[i]) &&
    before.some((part, i) => i % 2 === 1 && Number(part) !== Number(after[i]));
}

function isPureFigureToken(span: string) {
  const normalized = span.normalize("NFKC").trim().replace(/^["'“”‘’(\[]+|["'“”‘’)\],.;:]+$/g, "").trim();
  if (!normalized) return false;
  return /^(?:(?:\d{4}\s*년?\s*)?\d+(?:\.\d+)?\s*(?:%|퍼센트|프로|퍼센트\s*포인트|%\s*(?:포인트|[pP]))?|\d{4}\s*년?)$/.test(normalized);
}

function readCorrections(data: Record<string, unknown>, essay: string) {
  if (!Array.isArray(data.corrections)) throw new Error("Invalid corrections");
  return data.corrections.map((value, index) => {
    const path = `corrections[${index}]`;
    const item = object(value, path);
    const original = text(item.original, path + ".original");
    const corrected = text(item.corrected, path + ".corrected");
    const category = isFigureCorrection(original, corrected)
      ? "Data Accuracy" : text(item.category, path + ".category");
    const explanation = text(item.explanation, path + ".explanation");
    const optional = item.impact === "low" || /suggestion|optional|refinement/i.test(category) ||
      /\b(?:optional|no deduction|not an error)\b/i.test(explanation);
    const violation = /register|informal|formal style|colloquial|conversational|구어체/i;
    const register = !optional && category !== "Data Accuracy" && (violation.test(category) ||
      (item.impact === "high" && violation.test(explanation)));
    const styleOnly = !register && /style|stylistic/i.test(category);
    return {
      impact: optional || styleOnly ? "low" : "high",
      register,
      card: { id: `corr-${index}`, category, original, corrected, explanation },
    };
  }).filter(item => essay.includes(item.card.original));
}

function checklist(
  question: WritingSet, data: Record<string, unknown>, essay: string, facts: Record<string, boolean>,
  t: typeof english, corrections: ReturnType<typeof readCorrections>,
) {
  function present(key: string) {
    const span = data[key];
    if (typeof span !== "string") throw new Error("Invalid evidence: " + key);
    return !!span.trim() && essay.includes(span.trim());
  }
  function errors(key: string, label: string, cost: number, ignore?: (span: string) => boolean) {
    const values = data[key];
    if (!Array.isArray(values)) throw new Error("Invalid errors: " + key);
    const occurrences = new Map<string, number>();
    return values.flatMap(value => {
      const span = text(value, key);
      if (ignore?.(span)) return [];
      const index = essay.indexOf(span, occurrences.get(span) ?? 0);
      if (index < 0) return [];
      occurrences.set(span, index + span.length);
      return [{ label: `${label} “${span}”`, cost }];
    });
  }
  function evaluate(
    checks: Record<string, boolean>, issues: string[], heading: "missing" | "issue",
    figureIssues: string[] = [],
  ) {
    const met = Object.keys(checks).filter(label => checks[label]);
    const missing = Object.keys(checks).filter(label => !checks[label]);
    const missingItems = missing.map(label => t.missing + ": " + label);
    const lost = Math.min(7, missingItems.length + issues.length + figureIssues.length);
    const feedback = [`✓ ${t.met}: ${met.join(", ") || t.none}`];
    if (heading === "missing") {
      const problems = [...figureIssues, ...missingItems, ...issues.map(label => t.issue + ": " + label)];
      problems.forEach((problem, i) => {
        feedback.push(`✗ ${problem} (${i < lost ? "-1" + t.pt : t.cap})`);
      });
    } else if (lost) {
      feedback.push(`✗ ${t.issue}: ${[...missingItems, ...issues].join(", ")} (-${lost}${t.pt})`);
    }
    return { score: 7 - lost, feedback: feedback.join(" | ") };
  }

  const outlook = present("outlook");
  const { source, figures, causeLabels } = question.groundTruth;
  const trends: Record<string, boolean> = {};
  const figureIssues: string[] = [];
  const comparison = question.id !== "q53-ebook";
  if (comparison) {
    // One point per category, including both dates and rates, for a seven-point task.
    const categories = [...new Set(figures.map(point => point.category ?? ""))];
    categories.forEach((category, i) => {
      const points = figures.filter(point => point.category === category);
      const label = category + " " + points.map(p => `${p.year} ${p.value}%`).join(" → ");
      const key = `trend${i + 1}`;
      const rates = present(key) ? percentages(text(data[key], key)) : [];
      const valid = points.every(p => facts[p.year] && facts[p.value + "%"] &&
        rates.some(rate => rate.value === p.value));
      if (valid) {
        trends[label] = true;
        return;
      }
      const local = categoryRates(essay, categories, category);
      if (local === null) trends[label] = false;
      else figureIssues.push(figureIssue(category, points, local));
    });
  } else {
    const rates = percentages(essay);
    for (const [i, point] of figures.entries()) {
      const { year, value } = point;
      const label = year + " " + value + "%";
      if (facts[year] && facts[value + "%"]) trends[label] = true;
      else if (!facts[year]) trends[label] = false;
      else {
        const afterYear = essay.normalize("NFKC").split(year)[1].split(/\d{4}\s*년|[.!?。](?!\d)/, 1)[0];
        const local = rates.find(rate => rate.year === year) ??
          (rates.length === figures.length && !rates[i].year ? rates[i] : percentages(afterYear)[0]);
        figureIssues.push(figureIssue("", [point], local ? [local] : []));
      }
    }
  }
  const [first, second] = comparison ? comparisonFields : ebookFields;
  const task = evaluate({
    [`“${source}”`]: facts[source],
    ...trends,
    [causeLabels[0]]: present(first),
    [causeLabels[1]]: present(second),
    [t.outlook]: outlook,
  }, present("opinionOrTitle") ? [t.opinion] : [], "missing", figureIssues);
  const structureIssues = new Set([
    ...errors("transitions", t.transition, 1),
    ...errors("repetitions", t.repetition, 1),
  ].map(issue => issue.label));
  const structure = evaluate({
    [t.intro]: present("introduction"), [t.figures]: present("figures"),
    [t.causes]: present("causes"), [t.outlook]: outlook,
  }, [...structureIssues], "issue");

  const groups = [
    ["syntax", t.syntax, 2], ["register", t.register, 2], ["spelling", t.spelling, 1],
  ] as const;
  const met: string[] = [];
  const deductions: string[] = [];
  const dataAccuracySpans = new Set(
    corrections.filter(item => item.card.category === "Data Accuracy").map(item => item.card.original),
  );
  const ending = essay.match(conversationalEnding)?.[0];
  const registerSpan = ending ?? corrections.find(item => item.register)?.card.original;
  let remaining = 16;
  for (const [key, label, cost] of groups) {
    const reason = key === "register" && ending ? label + " (conversational ending)" : label;
    const problems = errors(
      key,
      reason,
      cost,
      key === "spelling" ? span => isPureFigureToken(span) || dataAccuracySpans.has(span) : undefined,
    );
    // Backstop missing model evidence once, without charging again for the same register error.
    if (key === "register" && registerSpan && !problems.length) {
      problems.push({ label: reason + " “" + registerSpan + "”", cost });
    }
    if (!problems.length) met.push(label);
    for (const problem of problems) {
      const lost = Math.min(remaining, problem.cost);
      remaining -= lost;
      deductions.push(`${problem.label} (${lost ? "-" + lost + t.pt : t.cap})`);
    }
  }
  const language = {
    score: remaining,
    feedback: `✓ ${t.met}: ${met.join(", ") || t.none}` +
      (deductions.length ? ` | ✗ ${t.deductions}: [${deductions.join(", ")}]` : ""),
  };
  return { taskCompletion: task, structure, naturalnessGrammar: language };
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const question = getWritingQuestionById(body?.questionId);
  const essay = typeof body?.essay === "string" ? body.essay.trim() : "";
  const charCount = essay.length;
  const sample = question && essay === question.sampleEssay.trim() ? sampleGrades.get(question.id) : undefined;
  if (!sample) {
    const limited = rateLimit(request, "writing");
    if (limited) return limited;
  }
  if (!question || charCount < 50 || charCount > 1000 ||
      (body.elapsedSeconds !== undefined && (!Number.isInteger(body.elapsedSeconds) || body.elapsedSeconds < 0))) {
    return Response.json({ error: "Provide a valid question and an essay of 50–1000 characters." }, { status: 400 });
  }
  const feedbackLanguage = parseFeedbackLanguage(body.feedbackLanguage);
  if (sample) {
    return Response.json({ ...sample[feedbackLanguage], gradedAt: new Date().toISOString() });
  }
  const nonSpace = essay.normalize("NFC").replace(/\s+/g, "");
  const hangulCount = (nonSpace.match(/[가-힣]/g) ?? []).length;
  if (hangulCount < 20 || (nonSpace.length > 0 && hangulCount / nonSpace.length < 0.35)) {
    return Response.json(
      { error: "Please write your response in Korean (Hangul) to receive a TOPIK Q53 evaluation." },
      { status: 400 },
    );
  }

  const info: { route: string; stage?: string; status?: number; model?: string; attempt?: number } = { route: "grade" };
  try {
    const result = await gradeOnce(`${question.id}:${essay}`, feedbackLanguage, () => gradeEssay(question, essay, info), info);
    return Response.json(result);
  } catch {
    console.error("[Grade]", JSON.stringify({ route: info.route, stage: info.stage, status: info.status }));
    return Response.json(
      { error: "Grading is unavailable. Please try again later." },
      { status: process.env.GEMINI_API_KEY ? 502 : 503 },
    );
  }
}

async function gradeEssay(
  question: WritingSet, essay: string,
  info: { route: string; stage?: string; status?: number; model?: string; attempt?: number },
) {
  const charCount = essay.length;
  const facts = groundTruth(essay, question);
  const lengthVerdict = charCount < question.minChars ? "below"
    : charCount > question.maxChars ? "above" : "within";
  const lengthPenalty = charCount < 150 ? 3 : charCount > 350 ? 2 : lengthVerdict === "within" ? 0 : 1;
  const prompt = `GROUND TRUTH\nSubmitted character count (including spaces): ${charCount} chars. Official TOPIK II Q53 target range: 200–300 chars.
Server length verdict: ${lengthVerdict} range.
${Object.entries(facts).map(([key, found]) => key + ": " + (found ? "PRESENT" : "MISSING")).join("\n")}
Essay:
${essay}`;
  const instructions = rubric(question) + `
Grade once in English. The server determines the score and level.
Write all explanatory text naturally in English.
Every corrections[].explanation and corrections[].category must be entirely in English.
Never write explanatory sentences in Korean. Only short verbatim Korean examples inside quotation
marks are allowed within explanations. Explain the error and the fix in English, even for grammar.
Keep corrections[].original, corrections[].corrected, evidence spans and modelAnswer.text in Korean.
Before returning JSON, check every card and rewrite any noncompliant explanation or category
in English. Preserve JSON keys.`;
  const data = await generate(instructions, { text: prompt }, info, result => result, "grade", writingSchema(question));
  const corrections = readCorrections(data, essay);
  const t = english;
  if (isWritingOffTopic(question.id, essay, data.offTopic)) {
    return {
      totalScore: 0,
      maxScore: 30,
      estimatedLevel: "Below Level 3",
      summary: `${offTopicMessage} ${t.task} 0/7, ${t.structure} 0/7, ${t.language} 0/16. ${t.length}: ${charCount}${t.unit} (${t[lengthVerdict]}).`,
      criteria: {
        taskCompletion: criterion({ score: 0, feedback: `✗ ${offTopicMessage} (-7 pt)` }, "task_completion", t.task, "과제 수행", 7),
        structure: criterion({ score: 0, feedback: `✗ ${offTopicMessage} (-7 pt)` }, "structure", t.structure, "글의 구성", 7),
        naturalnessGrammar: criterion({ score: 0, feedback: `✗ ${offTopicMessage} (-16 pt)` }, "naturalness_grammar", t.language, "언어 사용", 16),
      },
      corrections: corrections.filter(item => item.impact === "high").map(item => item.card),
      modelAnswer: {
        text: question.modelAnswer,
        charCount: question.modelAnswer.length,
      },
      gradedAt: new Date().toISOString(),
      charCountAtSubmission: charCount,
    };
  }
  const c = checklist(question, data, essay, facts, t, corrections);
  if (lengthPenalty) {
    const task = c.taskCompletion;
    const applied = Math.min(task.score, lengthPenalty);
    task.score -= applied;
    const deduction = !applied ? t.cap : applied === lengthPenalty ? `-${applied}${t.pt}`
      : `-${applied}${t.pt} of ${lengthPenalty}${t.pt}, ${t.cap}`;
    task.feedback += ` | ✗ ${t.length}: ${charCount}${t.unit}, target ${question.minChars}–${question.maxChars} (${deduction})`;
  }
  const criteria = {
    taskCompletion: criterion(c.taskCompletion, "task_completion", t.task, "과제 수행", 7),
    structure: criterion(c.structure, "structure", t.structure, "글의 구성", 7),
    naturalnessGrammar: criterion(c.naturalnessGrammar, "naturalness_grammar", t.language, "언어 사용", 16),
  };
  const rawModelAnswer =
    data.modelAnswer &&
    typeof data.modelAnswer === "object" &&
    !Array.isArray(data.modelAnswer)
      ? (data.modelAnswer as Record<string, unknown>).text
      : "";
  const resolvedModelAnswer = resolveWritingModelAnswer(
    typeof rawModelAnswer === "string" ? rawModelAnswer : "",
    question.modelAnswer,
    question.minChars,
    question.maxChars
  );
  const totalScore = Object.values(criteria).reduce((sum, item) => sum + item.score, 0);
  // Every card has a fixed "High impact" badge. Keep unscored edits in the translated summary.
  const suggestions = corrections.filter(item => item.impact === "low")
    .map(({ card }) => "Optional style suggestion (low impact, no deduction): “" + card.original + "” → “" + card.corrected + "”. " + card.explanation);
  const result: GradeResult = {
    totalScore,
    maxScore: 30,
    estimatedLevel: writingLevel(totalScore),
    summary: [`${t.task} ${c.taskCompletion.score}/7, ${t.structure} ${c.structure.score}/7, ${t.language} ${c.naturalnessGrammar.score}/16. ${t.length}: ${charCount}${t.unit} (${t[lengthVerdict]}).`, ...suggestions].join(" "),
    criteria,
    corrections: corrections.filter(item => item.impact === "high").map(item => item.card),
    modelAnswer: {
      text: resolvedModelAnswer.text,
      charCount: resolvedModelAnswer.charCount,
    },
    gradedAt: new Date().toISOString(),
    charCountAtSubmission: charCount,
  };
  return result;
}

// Server-only feedback for the exact, unedited Try Sample Essay texts.
// Keep the evidence and scoring shared across locales. Only explanations change.
function localized(en: string, ja: string, zh: string, vi: string, id: string) {
  return { en, ja, zh, vi, id };
}

const sampleCategories = {
  Syntax: localized("Syntax", "構文", "句法", "Cấu trúc câu", "Struktur kalimat"),
  Grammar: localized("Grammar", "文法", "语法", "Ngữ pháp", "Tata bahasa"),
  Register: localized("Register", "文体", "语体", "Văn phong", "Ragam bahasa"),
};
const sampleMet = localized("Met: ", "達成：", "已做到：", "Đạt: ", "Terpenuhi: ");
const sampleSpelling = localized("spelling and spacing", "正書法と分かち書き", "拼写和分词空格",
  "chính tả và khoảng cách giữa các từ", "ejaan dan spasi");
const sampleReports = {
  "q53-ebook": {
    summary: localized(
      "You covered the full trend. Pair 이용률 with 상승하다 and finish the forecast in an objective report style.",
      "推移はすべて示せています。이용률 には 상승하다 を使い、最後は客観的な見通しで締めましょう。",
      "趋势描述完整。用 상승하다 搭配 이용률，结尾以客观的报告语气说明前景。",
      "Bạn đã nêu đủ diễn biến. Hãy dùng 상승하다 với 이용률 và kết bài bằng một dự báo khách quan.",
      "Trennya lengkap. Pasangkan 이용률 dengan 상승하다 dan tutup laporan dengan proyeksi yang objektif."),
    task: localized(
      "The three rates, mobile access, subscription savings and the outlook are all present.",
      "3時点の利用率、携帯端末の普及、定額制による負担軽減、見通しを網羅しています。",
      "涵盖三个年份的使用率、移动设备普及、订阅减负及未来趋势。",
      "Đủ ba mốc tỷ lệ, sự phổ biến của thiết bị di động, lợi ích tiết kiệm từ thuê bao và dự báo.",
      "Ketiga angka, akses lewat perangkat seluler, penghematan biaya berlangganan, dan proyeksi sudah lengkap."),
    structure: localized(
      "The timeline leads into two numbered causes (첫째, 둘째) and a forecast (향후).",
      "時系列の後に 첫째、둘째 で原因を整理し、향후 で見通しに移っています。",
      "先按时间顺序列数据，再用 첫째、둘째 列出原因，最后用 향후 引出展望。",
      "Sau các mốc thời gian, bạn dùng 첫째, 둘째 để nêu nguyên nhân và 향후 để dự báo.",
      "Urutan waktu diikuti dua sebab dengan 첫째 dan 둘째, lalu proyeksi dengan 향후."),
    edits: [
      { category: "Syntax", original: "63%까지 많아졌다", corrected: "63%까지 상승하였다",
        reason: localized(
          "이용률 is a rate. Use 상승하다 for a rising percentage and 많아지다 for a growing count.",
          "이용률 は割合なので 상승하다 を使います。많아지다 は人数などの増加に適しています。",
          "이용률 是比率，上升用 상승하다。많아지다 更适合人数等数量的增加。",
          "이용률 là tỷ lệ nên dùng 상승하다. 많아지다 phù hợp khi số người hoặc số lượng tăng.",
          "Gunakan 상승하다 untuk kenaikan persentase 이용률. 많아지다 lebih tepat untuk pertambahan jumlah.") },
      { category: "Grammar", original: "있기 때문에이다", corrected: "있기 때문이다",
        reason: localized(
          "Attach 이다 to 때문 directly. In a sentence ending, drop the particle 에 from 때문에.",
          "文末では 때문에 の助詞 에 を外し、때문 に直接 이다 を付けます。",
          "在句末去掉 때문에 中的助词 에，把 이다 直接接在 때문 后。",
          "Ở cuối câu, bỏ tiểu từ 에 trong 때문에 rồi gắn 이다 trực tiếp vào 때문.",
          "Di akhir kalimat, hilangkan partikel 에 dari 때문에 dan tambahkan 이다 langsung ke 때문.") },
      { category: "Register", original: "앞으로도 계속 올라갈 것 같다", corrected: "지속적으로 상승할 전망이다",
        reason: localized(
          "향후 already signals the future. Remove 앞으로도 and replace the personal guess with a forecast.",
          "향후 があるので 앞으로도 は不要です。個人的な推測を 전망이다 で客観的に示します。",
          "향후 已表示将来，删去重复的 앞으로도，用 전망이다 表达客观预测。",
          "향후 đã chỉ tương lai. Bỏ 앞으로도 và dùng 전망이다 để dự báo khách quan.",
          "향후 sudah menunjukkan masa depan. Hapus 앞으로도 dan gunakan 전망이다 untuk proyeksi objektif.") },
    ],
  },
  "q53-lunch": {
    summary: localized(
      "The figures are accurate. Make the unit explicit and separate rising costs from the two social trends.",
      "数値は正確です。割合を主語にし、外食費の上昇と二つの社会的変化を分けて説明しましょう。",
      "数据准确。明确变化的是比例，并把外食成本上升与两种社会趋势分开说明。",
      "Số liệu chính xác. Hãy nêu rõ tỷ lệ và tách chi phí ăn ngoài tăng khỏi hai xu hướng xã hội.",
      "Angkanya akurat. Perjelas bahwa yang berubah adalah persentase dan pisahkan kenaikan biaya dari kedua tren sosial."),
    task: localized(
      "All six rates, food costs, solo dining, health awareness and the outlook are included.",
      "6つの数値、食費、一人での食事、健康意識、今後の見通しを押さえています。",
      "六项数据、餐费、独自用餐、健康意识和展望都已写到。",
      "Có đủ sáu tỷ lệ, chi phí ăn uống, thói quen ăn một mình, ý thức sức khỏe và dự báo.",
      "Keenam angka, biaya makan, kebiasaan makan sendiri, kesadaran kesehatan, dan proyeksi sudah tercakup."),
    structure: localized(
      "The decline comes before the two increases.",
      "減少した項目の後に増加した2項目を示しています。",
      "先写下降项，再写两项增长。",
      "Bạn nêu mục giảm trước hai mục tăng.",
      "Penurunan dibahas lebih dulu, disusul dua kenaikan."),
    edits: [
      { category: "Syntax", original: "식당에서 밥을 먹는 사람은", corrected: "식당에서 식사하는 비율은",
        reason: localized(
          "68% and 45% describe a share of workers. Use 비율 as the subject to match the unit.",
          "68%と45%は職場で働く人の割合です。単位に合わせて 비율 を主語にします。",
          "68%和45%表示职员所占比例。用 비율 作主语，让主语与单位一致。",
          "68% và 45% là tỷ lệ người đi làm. Dùng 비율 làm chủ ngữ để khớp với đơn vị.",
          "68% dan 45% menunjukkan persentase pekerja. Gunakan 비율 sebagai subjek agar sesuai dengan satuannya.") },
      { category: "Syntax", structure: true, original: "문화가 퍼지면서 건강에도 관심이 많아졌기 때문이다",
        corrected: "문화가 확산된 데다 건강 관리에 대한 관심도 커졌기 때문이다",
        reason: localized(
          "퍼지면서 can suggest that eating alone led to health awareness. Use 데다 to present parallel reasons.",
          "퍼지면서 では一人での食事が健康意識を高めたように読めます。데다 で二つの要因を並べます。",
          "퍼지면서 容易让人以为独自用餐带来了健康意识的提高。用 데다 并列两个原因。",
          "퍼지면서 dễ khiến người đọc hiểu ăn một mình làm tăng ý thức sức khỏe. Dùng 데다 để nêu hai yếu tố song song.",
          "퍼지면서 bisa menyiratkan bahwa makan sendiri meningkatkan kesadaran kesehatan. Gunakan 데다 untuk menyejajarkan dua faktor.") },
      { category: "Register", original: "보내는 사람이 늘 것 같다", corrected: "보내는 사람이 늘어날 전망이다",
        reason: localized(
          "Use 전망이다 to report the survey forecast without adding a personal impression.",
          "調査の見通しは、個人の感想を交えず 전망이다 で示します。",
          "用 전망이다 陈述调查中的预测，避免加入个人猜测。",
          "Dùng 전망이다 để trình bày dự báo của khảo sát một cách khách quan.",
          "Gunakan 전망이다 untuk menyatakan proyeksi survei secara objektif.") },
    ],
  },
  "q53-travel": {
    summary: localized(
      "The changes are clear. Name the group behind each percentage and highlight how food tours overtook shopping.",
      "変化は明確です。割合の対象を示し、グルメ・カフェ巡りが買い物を上回った点を強調しましょう。",
      "变化很清楚。说明比例对应的人群，并突出美食探店反超购物这一变化。",
      "Bạn đã nêu rõ biến động. Hãy chỉ rõ nhóm du khách tương ứng và nhấn mạnh việc khám phá ẩm thực vượt mua sắm.",
      "Perubahannya jelas. Sebutkan kelompok wisatawan yang dimaksud dan tekankan bahwa wisata kuliner mengungguli belanja."),
    task: localized(
      "All three activities, both years, social media, Korean films and dramas, and the outlook are covered.",
      "3種類の活動、両年の数値、SNS、韓国映画・ドラマ、見通しを網羅しています。",
      "涵盖三类活动、两年的数据、社交媒体、韩国影视作品和展望。",
      "Đủ ba hoạt động, số liệu hai năm, mạng xã hội, phim Hàn Quốc và dự báo.",
      "Ketiga kegiatan, data dua tahun, media sosial, film dan drama Korea, serta proyeksi sudah tercakup."),
    structure: localized(
      "반면 introduces the contrast with shopping.",
      "반면 で買い物との対比を示しています。",
      "用 반면 引出与购物的对比。",
      "반면 giúp đối chiếu với hoạt động mua sắm.",
      "반면 menandai perbandingan dengan belanja."),
    edits: [
      { category: "Syntax", original: "쇼핑을 가장 좋아하는 비율은", corrected: "쇼핑을 가장 선호하는 사람의 비율은",
        reason: localized(
          "Insert 사람의 so the reader knows whose preference the percentage measures.",
          "割合が誰の好みを示すかが分かるように 사람의 を補います。",
          "补上 사람의，明确该比例指的是偏爱购物的人。",
          "Thêm 사람의 để làm rõ đây là tỷ lệ người thích mua sắm nhất.",
          "Tambahkan 사람의 untuk memperjelas bahwa persentase itu mengacu pada orang yang paling menyukai belanja.") },
      { category: "Syntax", structure: true, original: "42%로 늘었고", corrected: "42%로 늘어 쇼핑을 앞질렀으며",
        reason: localized(
          "Avoid repeating 늘었다. Link 42% to shopping at 34% with 앞질렀으며 to show the ranking change.",
          "늘었다 の繰り返しを避け、앞질렀으며 で42%が買い物の34%を上回ったことを示します。",
          "避免重复 늘었다。用 앞질렀으며 点明42%超过购物的34%，突出排名变化。",
          "Tránh lặp 늘었다. Dùng 앞질렀으며 để cho thấy mức 42% đã vượt mức 34% của mua sắm.",
          "Hindari pengulangan 늘었다. Pakai 앞질렀으며 untuk menunjukkan bahwa 42% melampaui angka belanja sebesar 34%.") },
      { category: "Register", original: "여행이 더 늘 것 같다", corrected: "여행의 비중이 계속 늘어날 전망이다",
        reason: localized(
          "비중 specifies the share of trips. 전망이다 presents the trend as a forecast.",
          "비중 で旅行の割合を明示し、전망이다 で今後の傾向を客観的に述べます。",
          "비중 明确指旅行占比，전망이다 用来客观预测趋势。",
          "비중 chỉ rõ tỷ trọng các chuyến đi. 전망이다 diễn đạt xu hướng dưới dạng dự báo.",
          "비중 memperjelas proporsi perjalanan. 전망이다 menyatakan tren sebagai proyeksi.") },
    ],
  },
} as const;

// GradeResultsSection.WRITING_LEVEL_CUTOFFS starts at Level 3.
function writingLevel(total: number) {
  const bands = [12, 16, 21, 26].filter(cutoff => total >= cutoff).length;
  return bands ? "Level " + (bands + 2) : "Below Level 3";
}

function sampleGrade(question: WritingSet, lang: FeedbackLanguage): Omit<GradeResult, "gradedAt"> {
  const report = sampleReports[question.id as keyof typeof sampleReports];
  const met = "✓ " + sampleMet[lang];
  const figures = question.groundTruth.figures
    .map(p => [p.category, p.year, p.value + "%"].filter(Boolean).join(" ")).join(", ");
  const task = met + question.source + " · " + figures + " · " + report.task[lang];
  const structure = { score: 7, feedback: met + report.structure[lang] };
  const language = { score: 16, feedback: met + sampleSpelling[lang] };
  const corrections = report.edits.map((edit, index) => {
    const category = sampleCategories[edit.category][lang];
    const structural = "structure" in edit && edit.structure;
    const domain = structural ? structure : language;
    const points = structural ? 1 : 2;
    domain.score -= points;
    domain.feedback += ` | ✗ ${category} “${edit.original}” (-${points} pt)`;
    return { id: `corr-${index}`, category, original: edit.original, corrected: edit.corrected,
      explanation: edit.reason[lang] };
  });
  const totalScore = 7 + structure.score + language.score;
  return {
    totalScore, maxScore: 30, estimatedLevel: writingLevel(totalScore),
    summary: report.summary[lang],
    criteria: {
      taskCompletion: criterion({ score: 7, feedback: task }, "task_completion", english.task, "과제 수행", 7),
      structure: criterion(structure, "structure", english.structure, "글의 구성", 7),
      naturalnessGrammar: criterion(language, "naturalness_grammar", english.language, "언어 사용", 16),
    },
    corrections,
    modelAnswer: { text: question.modelAnswer, charCount: question.modelAnswer.length },
    charCountAtSubmission: question.sampleEssay.trim().length,
  };
}

// Build the 15 immutable response templates once per worker, outside the live-grade LRU.
const sampleGrades = new Map(WRITING_QUESTIONS.filter(q => Object.hasOwn(sampleReports, q.id)).map(q => [
  q.id, {
    en: sampleGrade(q, "en"), ja: sampleGrade(q, "ja"), zh: sampleGrade(q, "zh"),
    vi: sampleGrade(q, "vi"), id: sampleGrade(q, "id"),
  },
]));
