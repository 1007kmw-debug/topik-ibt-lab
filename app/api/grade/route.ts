import { getWritingQuestionById } from "@/data/mockQuestion";
import { criterion, gradingError, object, text } from "@/lib/gemini";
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
type WritingSet = NonNullable<ReturnType<typeof getWritingQuestionById>>;
const ebookFields = ["mobile", "subscription"] as const;
const comparisonFields = ["firstCause", "secondCause"] as const;

function writingSchema(question: WritingSet) {
  const comparison = question.id !== "q53-ebook";
  return requiredObject({
    estimatedLevel: stringField,
    ...(comparison ? {
      firstCause: stringField, secondCause: stringField,
      trend1: stringField, trend2: stringField, trend3: stringField,
    } : { mobile: stringField, subscription: stringField }),
    outlook: stringField, opinionOrTitle: stringField,
    introduction: stringField, figures: stringField, causes: stringField,
    transitions: spans, repetitions: spans,
    syntax: spans, register: spans, spelling: spans,

    corrections: {
      type: "ARRAY",
      items: requiredObject({
        category: stringField,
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
Use these same findings for the estimated level and corrections. Never invent missing facts in edits.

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

function checklist(question: WritingSet, data: Record<string, unknown>, essay: string, facts: Record<string, boolean>, t: typeof english) {
  function present(key: string) {
    const span = data[key];
    if (typeof span !== "string") throw new Error("Invalid evidence: " + key);
    return !!span.trim() && essay.includes(span.trim());
  }
  function errors(key: string, label: string, cost: number) {
    const values = data[key];
    if (!Array.isArray(values)) throw new Error("Invalid errors: " + key);
    const occurrences = new Map<string, number>();
    return values.flatMap(value => {
      const span = text(value, key);
      const index = essay.indexOf(span, occurrences.get(span) ?? 0);
      if (index < 0) return [];
      occurrences.set(span, index + span.length);
      return [{ label: `${label} “${span}”`, cost }];
    });
  }
  function evaluate(checks: Record<string, boolean>, issues: string[], heading: "missing" | "issue") {
    const met = Object.keys(checks).filter(label => checks[label]);
    const missing = Object.keys(checks).filter(label => !checks[label]);
    const lost = Math.min(7, missing.length + issues.length);
    const problems = heading === "missing" ? missing : [...missing.map(label => t.missing + ": " + label), ...issues];
    const extra = heading === "missing" && issues.length ? ` | ✗ ${t.issue}: ` + issues.join(", ") : "";
    return {
      score: 7 - lost,
      feedback: `✓ ${t.met}: ${met.join(", ") || t.none} | ✗ ${t[heading]}: ${problems.join(", ") || t.none}${extra} (-${lost}${t.pt})`,
    };
  }

  const outlook = present("outlook");
  const { source, figures, causeLabels } = question.groundTruth;
  const trends: Record<string, boolean> = {};
  const comparison = question.id !== "q53-ebook";
  if (comparison) {
    // One point per category, including both dates and rates, for a seven-point task.
    const categories = [...new Set(figures.map(point => point.category))];
    categories.forEach((category, i) => {
      const points = figures.filter(point => point.category === category);
      const label = category + " " + points.map(p => `${p.year} ${p.value}%`).join(" → ");
      const key = `trend${i + 1}`;
      const rates = present(key) ? percentages(text(data[key], key)) : [];
      trends[label] = points.every(p => facts[p.year] && facts[p.value + "%"] &&
        rates.some(rate => rate.value === p.value));
    });
  } else {
    for (const { year, value } of figures) {
      trends[`${year} ${value}%`] = facts[year] && facts[value + "%"];
    }
  }
  const [first, second] = comparison ? comparisonFields : ebookFields;
  const task = evaluate({
    [`“${source}”`]: facts[source],
    ...trends,
    [causeLabels[0]]: present(first),
    [causeLabels[1]]: present(second),
    [t.outlook]: outlook,
  }, present("opinionOrTitle") ? [t.opinion] : [], "missing");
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
  let remaining = 16;
  for (const [key, label, cost] of groups) {
    const problems = errors(key, label, cost);
    if (!problems.length) met.push(label);
    for (const problem of problems) {
      const lost = Math.min(remaining, problem.cost);
      remaining -= lost;
      deductions.push(`${problem.label} (${lost ? "-" + lost + t.pt : t.cap})`);
    }
  }
  const language = {
    score: remaining,
    feedback: `✓ ${t.met}: ${met.join(", ") || t.none} | ✗ ${t.deductions}: [${deductions.join(", ") || t.none}]`,
  };
  return { taskCompletion: task, structure, naturalnessGrammar: language };
}

export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const body = await request.json().catch(() => null);
  const question = getWritingQuestionById(body?.questionId);
  const essay = typeof body?.essay === "string" ? body.essay.trim() : "";
  const charCount = essay.length;
  if (!question || charCount < 50 || charCount > 1000 ||
      (body.elapsedSeconds !== undefined && (!Number.isInteger(body.elapsedSeconds) || body.elapsedSeconds < 0))) {
    return Response.json({ error: "Provide a valid question and an essay of 50–1000 characters." }, { status: 400 });
  }

  const info = { route: "grade" };
  try {
    const feedbackLanguage = parseFeedbackLanguage(body.feedbackLanguage);
    const result = await gradeOnce(`${question.id}:${essay}`, feedbackLanguage, () => gradeEssay(question, essay, info), info);
    return Response.json(result);
  } catch (error) {
    return gradingError(info, error);
  }
}

async function gradeEssay(question: WritingSet, essay: string, info: { route: string }) {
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
  const t = english;
  const instructions = rubric(question) + `
Grade once in English. Write estimatedLevel exactly as "Level N" with N from 1 to 6.
Write all explanatory text naturally in English.
Every corrections[].explanation and corrections[].category must be entirely in English.
Never write explanatory sentences in Korean. Only short verbatim Korean examples inside quotation
marks are allowed within explanations. Explain the error and the fix in English, even for grammar.
Keep corrections[].original, corrections[].corrected, evidence spans and modelAnswer.text in Korean.
Before returning JSON, check every card and rewrite any noncompliant explanation or category
in English. Preserve JSON keys and level codes.`;
  const data = await generate(instructions, { text: prompt }, info, writingSchema(question));
  const c = checklist(question, data, essay, facts, t);
  if (lengthPenalty) {
    const task = c.taskCompletion;
    const applied = Math.min(task.score, lengthPenalty);
    task.score -= applied;
    const deduction = applied === lengthPenalty ? `-${applied}${t.pt}`
      : `-${applied}${t.pt} of ${lengthPenalty}${t.pt}, ${t.cap}`;
    task.feedback += ` | ✗ ${t.length}: ${charCount}${t.unit}, target ${question.minChars}–${question.maxChars} (${deduction})`;
  }
  const criteria = {
    taskCompletion: criterion(c.taskCompletion, "task_completion", t.task, "과제 수행", 7),
    structure: criterion(c.structure, "structure", t.structure, "글의 구성", 7),
    naturalnessGrammar: criterion(c.naturalnessGrammar, "naturalness_grammar", t.language, "언어 사용", 16),
  };
  const answer = text(object(data.modelAnswer, "modelAnswer").text, "modelAnswer.text");
  if (!Array.isArray(data.corrections)) throw new Error("Invalid corrections");
  const result: GradeResult = {
    totalScore: Object.values(criteria).reduce((sum, item) => sum + item.score, 0),
    maxScore: 30,
    estimatedLevel: text(data.estimatedLevel, "estimatedLevel"),
    summary: `${t.task} ${c.taskCompletion.score}/7, ${t.structure} ${c.structure.score}/7, ${t.language} ${c.naturalnessGrammar.score}/16. ${t.length}: ${charCount}${t.unit} (${t[lengthVerdict]}).`,
    criteria,
    corrections: data.corrections.map((value, index) => {
      const path = `corrections[${index}]`;
      const item = object(value, path);
      return {
        id: `corr-${index}`,
        category: text(item.category, path + ".category"),
        original: text(item.original, path + ".original"),
        corrected: text(item.corrected, path + ".corrected"),
        explanation: text(item.explanation, path + ".explanation"),
      };
    }).filter(item => essay.includes(item.original)),
    modelAnswer: { text: answer, charCount: answer.length },
    gradedAt: new Date().toISOString(),
    charCountAtSubmission: charCount,
  };
  return result;
}
