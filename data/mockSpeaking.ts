import type {
  SpeakingGradeResult,
  SpeakingQuestionData,
} from "@/types/speaking";

export const SPEAKING_TASK4_QUESTION: SpeakingQuestionData = {
  id: "topik-speaking-t4-kiosk-expansion",
  taskNumber: 6,
  taskTypeKo: "의견 제시하기",
  taskTypeEn: "Give an Opinion",
  formatLabel: "Task 6 · Prep 70s / Speak 80s",
  prepSeconds: 70,
  speakSeconds: 80,
  titleKo: "무인 매장(키오스크) 확대에 대한 생각",
  titleEn: "Opinions on the Expansion of Unmanned Stores & Kiosks",
  scenarioKo:
    "요즘 카페나 식당, 편의점 등에서 직원 대신 키오스크를 이용하는 무인 매장이 빠르게 늘어나고 있습니다.",
  instructionKo:
    "이러한 변화의 장점과 문제점은 무엇이며, 앞으로 어떤 방향으로 발전해야 하는지 자신의 의견을 80초 동안 말하십시오.",
  instructionEn:
    "Explain the advantages and drawbacks of expanding unmanned stores/kiosks, and share your opinion on how they should develop in the future. Speak for about 80 seconds.",
  checkpoints: [
    {
      labelKo: "장점 1가지 이상 언급",
      labelEn: "Mention at least one benefit (e.g., speed, convenience)",
    },
    {
      labelKo: "문제점 1가지 이상 언급",
      labelEn: "Mention a drawback (e.g., digital barrier for older adults)",
    },
    {
      labelKo: "해결 방향 및 본인 의견",
      labelEn: "Conclude with a balanced opinion or practical suggestion",
    },
  ],
  sampleDurationSeconds: 48,
};

export const SAMPLE_SPEAKING_TRANSCRIPT =
  "요즘 우리 주변에 키오스크를 쓰는 무인 매장이 정말 많아졌습니다. 저는 이런 변화에 좋은 점도 있고 문제가 되는 점도 있다고 생각합니다. 먼저 좋은 점은 줄을 오래 기다리지 않고 빨리 주문할 수 있다는 것입니다. 음... 그리고 밤늦은 시간에도 편하게 물건을 살 수 있어서 바쁜 사람들에게 편리합니다. 반면에 나이가 많으신 어르신들은 기계 사용이 어려워서 불편을 겪을 수 있습니다. 또 화면이 복잡하면 실수로 잘못 주문하기도 합니다. 그래서 앞으로는 글씨를 크게 만들고 쉬운 안내를 추가하면 좋겠어요. 그렇게 하면 누구나 편하게 이용할 수 있을 것입니다.";

export const SPEAKING_MODEL_ANSWER_TEXT =
  "최근 카페와 식당을 중심으로 키오스크를 활용하는 무인 매장이 빠르게 늘어나고 있습니다. 이러한 변화는 대기 시간을 줄이고 언제든 편리하게 이용할 수 있다는 점에서 긍정적입니다. 특히 바쁜 직장인이나 20대 소비자에게는 비대면 주문이 효율적입니다. 반면에 디지털 기기에 익숙하지 않은 고령층에게는 주문 과정 자체가 큰 장벽이 될 수 있으며, 작은 글씨와 복잡한 화면 때문에 실수가 발생하기도 합니다. 따라서 앞으로는 큰 글씨 모드와 음성 안내 기능을 확대하고, 필요할 때 도움을 받을 수 있는 최소한의 지원 체계를 함께 마련해야 합니다. 그래야 모든 세대가 편리하게 이용할 수 있는 환경이 될 것입니다.";

export const MOCK_SPEAKING_RESULT: SpeakingGradeResult = {
  totalScore: 128,
  maxScore: 200,
  estimatedLevel: "Estimated TOPIK Speaking Level 4",
  summary:
    "Your response covers both sides of the issue and offers a clear suggestion within the 80-second window. Tightening liaison clarity, reducing filler pauses at transitions, and keeping formal speech endings consistent will lift this toward Level 5.",
  criteria: {
    pronunciationClarity: {
      id: "pronunciation_clarity",
      label: "Pronunciation & Clarity",
      labelKo: "발음 및 명료도",
      score: 42,
      maxScore: 65,
      feedback:
        "Most key vocabulary is clearly understood; focus on smoother liaison (연음) in consonant-linked endings like '많아졌습니다' and '불편을 겪을'.",
    },
    fluencyPauses: {
      id: "fluency_pauses",
      label: "Fluency & Pauses",
      labelKo: "유창성 및 휴지",
      score: 40,
      maxScore: 65,
      feedback:
        "Good overall pacing across 48 seconds, though noticeable filler pauses ('음... 그리고') appeared when shifting from benefits to supporting details.",
    },
    contentGrammar: {
      id: "content_grammar",
      label: "Content & Grammar",
      labelKo: "내용 및 문법",
      score: 46,
      maxScore: 70,
      feedback:
        "Effectively addresses pros, cons, and a practical solution. Keep formal endings consistent instead of switching briefly from '-습니다' to '-겠어요'.",
    },
  },
  recognizedTranscript: SAMPLE_SPEAKING_TRANSCRIPT,
  coachingItems: [
    {
      id: "spk-pronunciation",
      area: "Pronunciation",
      original: "많아졌습니다 [만아졌씀니다]",
      improved: "많아졌습니다 [마나젇씀니다]",
      tip: "Drop 'ㅎ' and liaise 'ㄴ' smoothly ([마나], 연음), then neutralize final 'ㅆ' to [ㄷ], apply tensification on 'ㅅ', and nasalize 'ㅂ' before 'ㄴ' ([젇씀니다], 끝소리 규칙·경음화·비음화).",
    },
    {
      id: "spk-fluency",
      area: "Fluency",
      original: "음... 그리고 밤늦은 시간에도",
      improved: "또한 심야 시간대에도",
      tip: "Replace filler hesitation ('음... 그리고') with a rehearsed transition cue like '또한' to keep your speaking flow steady and confident.",
    },
    {
      id: "spk-grammar",
      area: "Grammar",
      original: "쉬운 안내를 추가하면 좋겠어요.",
      improved: "음성 안내 기능을 추가해야 합니다.",
      tip: "Maintain formal '-ㅂ니다/습니다' register throughout Task 6 opinions; avoid mixing in casual '-어요' endings near the conclusion.",
    },
  ],
  modelAnswer: {
    text: SPEAKING_MODEL_ANSWER_TEXT,
    estimatedSeconds: 52,
  },
  recordedDurationSeconds: SPEAKING_TASK4_QUESTION.sampleDurationSeconds,
  usedSampleAudio: true,
  gradedAt: new Date().toISOString(),
};

export function createMockSpeakingResult(
  durationSeconds: number,
  usedSampleAudio: boolean
): SpeakingGradeResult {
  return {
    ...MOCK_SPEAKING_RESULT,
    recordedDurationSeconds:
      durationSeconds > 0
        ? durationSeconds
        : SPEAKING_TASK4_QUESTION.sampleDurationSeconds,
    usedSampleAudio,
    gradedAt: new Date().toISOString(),
  };
}
