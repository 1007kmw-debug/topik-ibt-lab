import type { GradeResult, QuestionData } from "@/types/grade";

export const Q53_QUESTION: QuestionData = {
  id: "ibt-2027-q53-ebook-20s",
  questionNumber: 53,
  points: 30,
  minChars: 200,
  maxChars: 300,
  formatLabel: "Q53 · 2027 IBT Format",
  titleKo: "최근 5년간 한국 20대의 전자책(e-book) 이용률 변화",
  titleEn: "Changes in E-book Usage Rate Among Koreans in Their 20s (Past 5 Years)",
  instructionKo:
    "다음을 참고하여 ‘한국 20대의 전자책 이용률 변화’에 대한 글을 200~300자로 쓰시오. 단, 글의 제목을 쓰지 마시오.",
  instructionEn:
    "Write a 200–300 character essay based on the data below. Do not include a title.",
  source: "한국독서연구소",
  metricUnit: "%",
  chartData: [
    {
      year: "2021년",
      value: 28,
      barColor: "#BFDBFE",
      strokeColor: "#93C5FD",
    },
    {
      year: "2023년",
      value: 44,
      barColor: "#60A5FA",
      strokeColor: "#3B82F6",
    },
    {
      year: "2025년",
      value: 63,
      barColor: "#1D4ED8",
      strokeColor: "#1E40AF",
    },
  ],
  changeSummary: "+35%p (5yr)",
  causes: [
    "스마트폰·태블릿 등 모바일 기기 보급 확대 및 휴대 편의성 증가",
    "월정액 구독 서비스 활성화로 인한 도서 구매 비용 부담 감소",
  ],
  outlook:
    "오디오북 결합 및 AI 요약 기능 도입으로 20대의 전자책 이용률은 지속적으로 상승할 전망",
};

/**
 * Realistic intermediate foreign-learner Korean essay (230–265 chars incl. spaces)
 * containing 3 intentional errors matching MOCK_GRADE_RESULT.corrections verbatim.
 */
export const SAMPLE_ESSAY =
  "한국독서연구소 조사에 따르면 최근 5년간 한국 20대의 전자책 이용률은 2021년 28%에서 2023년 44%로 늘었고 2025년에는 63%까지 많아졌다. 이러한 변화의 원인은 첫째, 스마트폰 등 모바일 기기 보급이 확대되어 편리하게 독서할 수 있기 때문에이다. 둘째, 월정액 구독 서비스가 활성화되어 도서 구매 비용 부담이 줄었기 때문이다. 향후 오디오북 결합 및 AI 요약 기능이 도입되면 이용률은 앞으로도 계속 올라갈 것 같다.";

/**
 * Polished TOPIK Level 6 reference model answer (250–285 chars incl. spaces).
 */
export const MODEL_ANSWER_TEXT =
  "한국독서연구소가 최근 5년간 한국 20대의 전자책 이용률 변화를 조사한 결과, 2021년 28%였던 이용률은 2023년 44%를 거쳐 2025년에는 63%로 두 배 이상 급증하였다. 이러한 증가 원인은 크게 두 가지이다. 첫째, 스마트폰·태블릿 등 모바일 기기 보급이 확대되며 휴대 편의성이 높아졌기 때문이다. 둘째, 월정액 구독 서비스 활성화로 도서 구매 비용 부담이 감소했기 때문이다. 앞으로 오디오북 결합 및 AI 요약 기능이 도입되면서 이용률은 지속적으로 상승할 전망이다.";

export const MOCK_GRADE_RESULT: GradeResult = {
  totalScore: 23,
  maxScore: 30,
  estimatedLevel: "Estimated TOPIK Level 5",
  summary:
    "All key figures, causes, and the future outlook are clearly included within the optimal 200–300 character range. Refining formal verb collocations and written report endings will push this into Level 6.",
  criteria: {
    taskCompletion: {
      id: "task_completion",
      label: "Task Completion",
      labelKo: "과제 수행",
      score: 6,
      maxScore: 7,
      feedback:
        "Accurately cites 한국독서연구소, all three years (28% → 44% → 63%), both causes, and the outlook with no title.",
    },
    structure: {
      id: "structure",
      label: "Structure",
      labelKo: "글의 구성",
      score: 6,
      maxScore: 7,
      feedback:
        "Logical flow from data summary to numbered causes (첫째/둘째) and future projection; minor transition tightening possible.",
    },
    naturalnessGrammar: {
      id: "naturalness_grammar",
      label: "Naturalness & Grammar",
      labelKo: "언어 사용",
      score: 11,
      maxScore: 16,
      feedback:
        "Three typical intermediate slips in percentage verbs, causal endings, and objective academic register cost key points.",
    },
  },
  corrections: [
    {
      id: "corr-collocation",
      category: "Collocation",
      original: "2025년에는 63%까지 많아졌다.",
      corrected: "2025년에는 63%로 크게 상승하였다.",
      explanation:
        "Avoid using '많아졌다' with percentages; use formal trend verbs like '상승하였다' or '증가하였다'.",
    },
    {
      id: "corr-grammar",
      category: "Grammar",
      original: "편리하게 독서할 수 있기 때문에이다.",
      corrected: "편리하게 독서할 수 있기 때문이다.",
      explanation:
        "Never attach '-이다' directly to '때문에'; use the standard written causal ending '-기 때문이다'.",
    },
    {
      id: "corr-register",
      category: "Academic Register",
      original: "앞으로도 계속 올라갈 것 같다.",
      corrected: "지속적으로 상승할 것으로 전망된다.",
      explanation:
        "Replace conversational guesswork ('-을 것 같다') with objective TOPIK report phrasing ('-을 것으로 전망된다').",
    },
  ],
  modelAnswer: {
    text: MODEL_ANSWER_TEXT,
    charCount: MODEL_ANSWER_TEXT.length,
  },
  gradedAt: new Date().toISOString(),
  charCountAtSubmission: SAMPLE_ESSAY.length,
};

export function createMockGradeResult(essay: string): GradeResult {
  return {
    ...MOCK_GRADE_RESULT,
    gradedAt: new Date().toISOString(),
    charCountAtSubmission: essay.length,
  };
}
