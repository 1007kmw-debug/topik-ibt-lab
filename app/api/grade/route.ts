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
modelAnswer:{text:string}}. Quote exact contiguous original essay spans. Use [] if no errors.
Write an original 200–300 character Korean model answer without a title.
Never write ungrammatical Korean grammar patterns in English explanations (for example, always write '-기 때문이다', never '기 때문에 이다').
Every concrete language error explicitly mentioned in the summary or criteria feedback must be included in corrections.
Ensure modelAnswer reads cleanly without repeating the same time phrase (such as '5년간') twice in one sentence.`;

export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const body = await request.json().catch(() => null);
  const essay = typeof body?.essay === "string" ? body.essay.trim() : "";
  if (body?.questionId !== question.id || essay.length < 50 || essay.length > 1000 ||
      (body.elapsedSeconds !== undefined && (!Number.isInteger(body.elapsedSeconds) || body.elapsedSeconds < 0))) {
    return Response.json({ error: "Provide a valid question and an essay of 50–1000 characters." }, { status: 400 });
  }

  const info = { route: "grade" };
  try {
    const data = await generate(rubric, { text: essay }, info, writingSchema);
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
      charCountAtSubmission: essay.length,
    };
    return Response.json(result);
  } catch (error) {
    return gradingError(info, error);
  }
}
