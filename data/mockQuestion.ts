import type { GradeResult, QuestionData } from "@/types/grade";
import type { ModelAnswerBreakdown } from "@/lib/modelAnswerBreakdown";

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

type Figure = { category?: string; year: string; value: number };

function comparisonChart(start: string, rows: [string, number, number][]) {
  return rows.flatMap(([category, before, after]) => [
    { category, year: start, value: before, barColor: "#BFDBFE", strokeColor: "#93C5FD" },
    { category, year: "2025년", value: after, barColor: "#1D4ED8", strokeColor: "#1E40AF" },
  ]);
}

function writingSet(
  question: Omit<QuestionData, "chartData"> & { chartData: (QuestionData["chartData"][number] & Figure)[] },
  sampleEssay: string,
  modelAnswer: string,
  causeLabels: [string, string],
  modelAnswerBreakdown: ModelAnswerBreakdown,
) {
  const { source, chartData, causes, outlook } = question;
  const figures = chartData.map(({ category, year, value }: Figure) => ({
    category, year: year.replace(/년$/, ""), value,
  }));
  return {
    ...question,
    prompt: question,
    sampleEssay,
    modelAnswer,
    groundTruth: { source, figures, causes, causeLabels, outlook },
    modelAnswerBreakdown,
  };
}

export const WRITING_QUESTIONS = [
  writingSet(
    { ...Q53_QUESTION, id: "q53-ebook" }, SAMPLE_ESSAY, MODEL_ANSWER_TEXT,
    ["mobile access & convenience", "subscription savings"],
    {
      structure: {
        flow: ["Survey Intro", "3-Point Trend", "Cause 1", "Cause 2", "Outlook"],
        summary:
          "Compresses the survey source and all three data points into one opening sentence, numbers both causes, and closes with an objective outlook.",
        connectors: ["조사한 결과", "거쳐", "이러한", "첫째", "둘째", "앞으로"],
      },
      expressions: [
        {
          phraseKo: "2023년 44%를 거쳐 2025년에는 63%로 두 배 이상 급증하였다",
          meaningEn: "“passed through 44% and surged more than twofold to 63%” — compact multi-year trend",
        },
        {
          phraseKo: "이러한 증가 원인은 크게 두 가지이다",
          meaningEn: "“there are largely two reasons for this increase” — standard Q53 cause transition",
        },
        {
          phraseKo: "휴대 편의성이 높아졌기 때문이다",
          meaningEn: "“because portability increased” — exact formal -기 때문이다 causal ending",
        },
        {
          phraseKo: "지속적으로 상승할 전망이다",
          meaningEn: "“is projected to rise continuously” — objective academic forecast",
        },
      ],
      register: {
        badge: "-다 / -ㄴ다 / -는다",
        summary:
          "Uses objective written report endings across all 5 sentences with zero conversational -아요/-어요 or personal opinion.",
        endings: ["급증하였다", "두 가지이다", "때문이다", "전망이다"],
      },
      strategyTip: {
        title: "Compress All Figures & Stay Within 200–300 Chars",
        summary:
          "Chain all 3 years inside one sentence using “~를 거쳐”, then number causes (“첫째 / 둘째”) to land comfortably in the 250–270 char sweet spot.",
      },
    },
  ),
  writingSet({
    ...Q53_QUESTION,
    id: "q53-lunch",
    titleKo: "한국 직장인의 점심시간 활용 방식 변화",
    titleEn: "Changes in How Korean Office Workers Spend Their Lunch Breaks",
    instructionKo: "다음을 참고하여 ‘한국 직장인의 점심시간 활용 방식 변화’에 대한 글을 200~300자로 쓰시오. 단, 글의 제목을 쓰지 마시오.",
    source: "한국직장인생활연구소",
    chartData: comparisonChart("2020년", [
      ["식당 식사", 68, 45], ["편의점·도시락", 20, 36], ["운동·자기계발", 12, 19],
    ]),
    changeSummary: "2020 → 2025 (−23 / +16 / +7%p)",
    causes: ["외식 물가 상승으로 인한 식비 부담 증가", "1인 식사 문화 확산 및 건강 관리 관심 증가"],
    outlook: "간편식과 자기계발 중심의 개인화된 점심 문화가 더욱 확산될 전망",
  },
  "한국직장인생활연구소의 조사에 따르면 한국 직장인 중 점심시간에 식당에서 밥을 먹는 사람은 2020년 68%에서 2025년 45%로 줄었다. 같은 기간 편의점을 이용하거나 도시락을 먹는 비율은 20%에서 36%로, 운동이나 자기계발을 하는 비율은 12%에서 19%로 늘었다. 외식 물가가 올라 식비가 부담되고 혼자 밥을 먹는 문화가 퍼지면서 건강에도 관심이 많아졌기 때문이다. 앞으로는 간편식과 자기계발 등 각자 원하는 방식으로 점심시간을 보내는 사람이 늘 것 같다.",
  "한국직장인생활연구소가 한국 직장인의 점심시간 활용 방식을 조사한 결과, 식당에서 식사하는 비율은 2020년 68%에서 2025년 45%로 23%포인트 하락하였다. 반면 편의점 이용이나 도시락 식사는 20%에서 36%로, 운동·자기계발은 12%에서 19%로 증가하였다. 이는 외식 물가 상승으로 식비 부담이 커진 데다 혼자 식사하는 문화가 확산되고 건강 관리에 대한 관심도 높아진 데 따른 것이다. 향후 간편식과 자기계발을 중심으로 개인의 필요에 맞춰 점심시간을 보내는 문화가 더욱 확산될 전망이다.",
  ["rising cost of eating out", "solo dining and health awareness"],
  {
    structure: {
      flow: ["Survey Intro", "Decline", "Dual Rise", "Combined Causes", "Outlook"],
      summary:
        "Isolates the falling category first, pivots via “반면” to group both rising categories, and merges causes into one cohesive sentence.",
      connectors: ["조사한 결과", "반면", "이는", "데다", "향후"],
    },
    expressions: [
      {
        phraseKo: "23%포인트 하락하였다",
        meaningEn: "“declined by 23 percentage points” — exact %p unit with formal trend verb",
      },
      {
        phraseKo: "반면 편의점 이용이나 도시락 식사는 20%에서 36%로",
        meaningEn: "“by contrast, convenience stores/lunchboxes rose from 20% to 36%” — concise contrast",
      },
      {
        phraseKo: "식비 부담이 커진 데다",
        meaningEn: "“on top of the meal-cost burden growing” — Level 6 additive clause (-ㄴ 데다)",
      },
      {
        phraseKo: "더욱 확산될 전망이다",
        meaningEn: "“is projected to spread further” — objective report forecast",
      },
    ],
    register: {
      badge: "-다 / -ㄴ다 / -는다",
      summary:
        "Consistently closes every sentence in plain formal report style (-하였다 / -것이다 / -전망이다) as required for TOPIK II Q53.",
      endings: ["하락하였다", "증가하였다", "따른 것이다", "확산될 전망이다"],
    },
    strategyTip: {
      title: "Contrast Opposite Trends with 반면",
      summary:
        "Lead with the single declining bar, then place both rising categories after “반면” so all 6 chart figures fit smoothly under 300 characters.",
    },
  }),
  writingSet({
    ...Q53_QUESTION,
    id: "q53-travel",
    titleKo: "외국인 관광객의 한국 여행 시 선호 활동 변화",
    titleEn: "Changes in Foreign Tourists’ Preferred Activities in Korea",
    instructionKo: "다음을 참고하여 ‘외국인 관광객의 한국 여행 시 선호 활동 변화’에 대한 글을 200~300자로 쓰시오. 단, 글의 제목을 쓰지 마시오.",
    source: "한국관광문화연구원",
    chartData: comparisonChart("2021년", [
      ["쇼핑", 58, 34], ["미식·카페 탐방", 27, 42], ["K-콘텐츠 촬영지 방문", 15, 24],
    ]),
    changeSummary: "2021 → 2025 (−24 / +15 / +9%p)",
    causes: ["SNS를 통한 로컬 맛집·카페 정보 공유 확산", "K-드라마·영화의 글로벌 인기로 체험형 여행 수요 증가"],
    outlook: "단순 쇼핑에서 벗어나 한국 일상을 체험하는 여행 비중이 지속적으로 늘어날 전망",
  },
  "한국관광문화연구원 조사에 따르면 한국을 여행하는 외국인 관광객 중 쇼핑을 가장 좋아하는 비율은 2021년 58%에서 2025년 34%로 줄었다. 반면 맛집과 카페 탐방은 27%에서 42%로 늘었고 K-콘텐츠 촬영지 방문도 15%에서 24%로 늘었다. SNS로 지역 맛집과 카페 정보를 쉽게 나누고 한국 드라마와 영화가 세계적으로 인기를 얻어 직접 체험하려는 사람이 많아졌기 때문이다. 앞으로는 쇼핑보다 한국의 일상을 경험하는 여행이 더 늘 것 같다.",
  "한국관광문화연구원이 방한 외국인 관광객의 선호 활동을 조사한 결과, 2021년 58%로 1위였던 쇼핑은 2025년 34%로 하락하였다. 같은 기간 미식·카페 탐방은 27%에서 42%로 상승해 쇼핑을 앞질렀으며 K-콘텐츠 촬영지 방문도 15%에서 24%로 증가하였다. 이러한 변화는 SNS를 통해 현지 맛집과 카페 정보가 널리 공유되고 한국 드라마와 영화의 세계적인 인기로 체험형 여행 수요가 커진 데 기인한다. 향후 단순 쇼핑에서 벗어나 한국의 일상을 체험하는 여행의 비중이 꾸준히 늘어날 전망이다.",
  ["local food and café recommendations on social media", "demand for experiences inspired by Korean dramas and films"],
  {
    structure: {
      flow: ["Survey Intro", "Rank Drop", "Overtaking Rise", "Combined Causes", "Outlook"],
      summary:
        "Highlights the #1 rank drop first, synthesizes the overtaking shift in sentence two, and links both drivers with formal causal phrasing.",
      connectors: ["조사한 결과", "같은 기간", "이러한 변화는", "향후"],
    },
    expressions: [
      {
        phraseKo: "1위였던 쇼핑은 2025년 34%로 하락하였다",
        meaningEn: "“shopping, formerly 1st, dropped to 34% in 2025” — rank-context lead",
      },
      {
        phraseKo: "42%로 상승해 쇼핑을 앞질렀으며",
        meaningEn: "“rose to 42%, overtaking shopping” — high-scoring rank-reversal verb",
      },
      {
        phraseKo: "체험형 여행 수요가 커진 데 기인한다",
        meaningEn: "“stems from growing demand for experiential travel” — Level 6 -ㄴ 데 기인한다",
      },
      {
        phraseKo: "단순 쇼핑에서 벗어나",
        meaningEn: "“moving beyond simple shopping” — polished outlook framing",
      },
    ],
    register: {
      badge: "-다 / -ㄴ다 / -는다",
      summary:
        "Maintains strict plain formal written style (-하였다 / -기인한다 / -전망이다) across all 4 sentences with academic verbs.",
      endings: ["하락하였다", "증가하였다", "기인한다", "늘어날 전망이다"],
    },
    strategyTip: {
      title: "Highlight the Rank Reversal",
      summary:
        "Pair accurate figures with comparative synthesis (“1위였던”, “앞질렀으며”) and “~에 기인한다” to move beyond mechanical list-style reporting.",
    },
  }),
];

export function getWritingQuestionById(id: string = "q53-ebook") {
  if (id === Q53_QUESTION.id) return WRITING_QUESTIONS[0];
  return WRITING_QUESTIONS.find(question => question.id === id);
}
