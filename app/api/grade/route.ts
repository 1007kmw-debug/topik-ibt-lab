import { Q53_QUESTION as question } from "@/data/mockQuestion";
import { criterion, generate, gradingError, object, text } from "@/lib/gemini";
import { rateLimit } from "@/lib/rateLimit";
import type { GradeResult } from "@/types/grade";

function requiredObject(properties: Record<string, object>) {
  return { type: "OBJECT", properties, required: Object.keys(properties) };
}

const stringField = { type: "STRING" };
const criterionSchema = requiredObject({ score: { type: "INTEGER" }, feedback: stringField });
const writingSchema = requiredObject({
  estimatedLevel: stringField,
  summary: stringField,
  criteria: requiredObject({
    taskCompletion: criterionSchema,
    structure: criterionSchema,
    naturalnessGrammar: criterionSchema,
  }),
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

const rubric = `Grade TOPIK II IBT writing task 2 (graph summary, recommended 200–300 characters).
Question: ${JSON.stringify(question)}
Task completion /7: accurate figures, percentage point change, causes, outlook and instructions.
Structure /7: coherent progression, comparisons, transitions and paragraph organization.
Naturalness and grammar /16: formal written Korean, vocabulary, particles, spelling and endings.
Award zero for no relevant evidence. Each criterion must be {"score":integer,"feedback":string}.
Return {estimatedLevel:string,summary:string,criteria:{taskCompletion,structure,naturalnessGrammar},
corrections:[{category:string,original:string,corrected:string,explanation:string}],
modelAnswer:{text:string}}.

Length: Trust only the server count and verdict before the essay. Never recount or estimate.
For 200–300 characters inclusive, never penalize length or say "under the minimum limit",
"too short", "too long" or equivalent anywhere. Discuss missing content separately from length.

Strict Grounding: Only text after the Essay marker is student evidence. The question is a
reference for accuracy, never evidence of what the student wrote. Before scoring, privately
match each year/rate pair, percentage-point change, cause and outlook to an exact essay span.
Mark each item accurate, partial, incorrect or missing. Credit clear paraphrases only to the
extent stated. Never infer 2023년 44% from the chart, +35%p from the endpoints, or 월정액 구독
서비스 from a generic mention of lower costs. Label absent facts as missing when discussing them.
Cross-Field Consistency: Use that same assessment for scoring, summary and criteria.taskCompletion.feedback.
Before returning JSON, reconcile both fields so every inclusion, omission and accuracy judgment
agrees with the essay and the other field. Never credit details added in corrections or modelAnswer.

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
Never write ungrammatical Korean grammar patterns in English explanations (for example, always write '-기 때문이다', never '기 때문에 이다').
Every concrete language error explicitly mentioned in the summary or criteria feedback must be included in corrections.
Ensure modelAnswer reads cleanly without repeating the same time phrase (such as '5년간') twice in one sentence.`;

export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const body = await request.json().catch(() => null);
  const essay = typeof body?.essay === "string" ? body.essay.trim() : "";
  const charCount = essay.length;
  if (body?.questionId !== question.id || charCount < 50 || charCount > 1000 ||
      (body.elapsedSeconds !== undefined && (!Number.isInteger(body.elapsedSeconds) || body.elapsedSeconds < 0))) {
    return Response.json({ error: "Provide a valid question and an essay of 50–1000 characters." }, { status: 400 });
  }

  const info = { route: "grade" };
  try {
    const lengthVerdict = charCount < question.minChars ? "below range"
      : charCount > question.maxChars ? "above range" : "within range";
    const prompt = `Submitted character count (including spaces): ${charCount} chars. Official TOPIK II Q53 target range: 200–300 chars.
Server length verdict: ${lengthVerdict}.
Essay:
${essay}`;
    const data = await generate(rubric, { text: prompt }, info, writingSchema);
    const c = object(data.criteria, "criteria");
    const criteria = {
      taskCompletion: criterion(c.taskCompletion, "task_completion", "Task Completion", "과제 수행", 7),
      structure: criterion(c.structure, "structure", "Structure", "글의 구성", 7),
      naturalnessGrammar: criterion(c.naturalnessGrammar, "naturalness_grammar", "Naturalness & Grammar", "언어 사용", 16),
    };
    const answer = text(object(data.modelAnswer, "modelAnswer").text, "modelAnswer.text");
    if (!Array.isArray(data.corrections)) throw new Error("Invalid corrections");
    const result: GradeResult = {
      totalScore: Object.values(criteria).reduce((sum, item) => sum + item.score, 0),
      maxScore: 30,
      estimatedLevel: text(data.estimatedLevel, "estimatedLevel"),
      summary: text(data.summary, "summary"),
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
    return Response.json(result);
  } catch (error) {
    return gradingError(info, error);
  }
}
