import type {
  SpeakingGradeResult,
  SpeakingQuestionData,
} from "@/types/speaking";
import type { ModelAnswerBreakdown } from "@/lib/modelAnswerBreakdown";
import type { FeedbackLanguage } from "@/lib/grading";

export interface SpeakingDemoTranslation {
  summary: string;
  criteriaFeedback: {
    pronunciationClarity: string;
    fluencyPauses: string;
    contentGrammar: string;
  };
  coachingTips: [string, string, string];
}

type SpeakingDemoTranslations = Record<
  Exclude<FeedbackLanguage, "en">,
  SpeakingDemoTranslation
>;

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

function speakingDemo(
  transcript: string,
  seconds: number,
  model: string,
  summary: string,
  coachingItems: SpeakingGradeResult["coachingItems"],
): SpeakingGradeResult {
  const { pronunciationClarity, fluencyPauses, contentGrammar } = MOCK_SPEAKING_RESULT.criteria;
  return {
    ...MOCK_SPEAKING_RESULT,
    recognizedTranscript: transcript,
    recordedDurationSeconds: seconds,
    summary,
    criteria: {
      pronunciationClarity: { ...pronunciationClarity, feedback: coachingItems[0].tip },
      fluencyPauses: { ...fluencyPauses, feedback: coachingItems[1].tip },
      contentGrammar: { ...contentGrammar, feedback: coachingItems[2].tip },
    },
    coachingItems,
    modelAnswer: { text: model, estimatedSeconds: 65 },
  };
}

const remoteDemo = speakingDemo(
  "저는 재택근무를 더 많이 해도 된다고 생각합니다. 회사에 가지 않으면 출퇴근 시간을 아낄 수 있습니다. 아침에 운동도 하고 집중이 잘되는 시간에 일을 할 수 있어서 좋습니다. 음... 그런데 집에서 일하면 동료에게 간단한 질문을 해도 답을 오래 기다릴 때가 있습니다. 또 퇴근 시간이 지나도 자꾸 업무 메시지를 보게 됩니다. 그래서 매일 같은 시간에 짧게 회의를 하면 좋겠어요. 그리고 퇴근 후에는 서로 연락하지 않는 것이 좋다고 생각합니다.",
  49,
  "저는 업무의 성격에 따라 재택근무를 확대하는 데 찬성합니다. 출퇴근에 쓰던 시간을 휴식에 쓸 수 있고, 집중이 잘되는 시간에 맞춰 업무 일정을 유연하게 조정할 수도 있기 때문입니다. 다만 동료와 바로 의견을 나누기 어려워 작은 오해가 오래가기도 합니다. 또 집이 곧 일터가 되면 퇴근 후에도 업무에서 벗어나기 어렵습니다. 이런 문제를 줄이려면 팀원들이 함께 일하는 시간을 정해 그때 회의나 상담을 진행하고, 나머지 시간은 각자 활용하도록 하는 것이 좋습니다. 근무 시간이 끝나면 긴급한 경우를 제외하고는 연락을 자제해야 합니다. 그래야 협업에 지장을 주지 않으면서 개인의 휴식도 보장할 수 있습니다.",
  "You explain how working from home saves time and why messages can intrude on rest. Clarify how a short meeting would reduce delays in getting answers.",
  [
    { id: "spk-pronunciation", area: "Pronunciation", original: "집에서", improved: "집에서 [지베서]", tip: "Link the final ㅂ in 집 to the following vowel in 에서." },
    { id: "spk-fluency", area: "Fluency", original: "음... 그런데 집에서 일하면", improved: "반면에 집에서 일하면", tip: "Use 반면에 after a short pause to signal the shift to drawbacks." },
    { id: "spk-grammar", area: "Grammar", original: "짧게 회의를 하면 좋겠어요.", improved: "짧게 회의를 하면 좋겠습니다.", tip: "Keep the meeting proposal in the same formal register as your opening." },
  ],
);

const educationDemo = speakingDemo(
  "저는 어린이가 외국어를 일찍 배워도 좋다고 생각합니다. 아이들은 노래를 들으면서 자연스럽게 새로운 말을 배울 수 있습니다. 또 다른 나라의 문화를 알게 되고 외국인과 이야기하는 것도 덜 무서워합니다. 어... 하지만 매일 시험을 보면 아이들이 스트레스를 많이 받습니다. 외국어 공부만 하면 우리말로 자기 생각을 말할 기회도 줄어듭니다. 그래서 저는 아이와 함께 짧은 외국어 노래를 부르고 우리말로 이야기를 많이 하면 좋겠어요.",
  47,
  "저는 외국어 교육을 언제 시작하느냐보다 어떤 방식으로 하느냐가 더 중요하다고 생각합니다. 어린 시절에 놀이를 통해 외국어를 접하면 발음과 표현을 자연스럽게 익힐 수 있습니다. 여러 나라의 동화를 읽으며 다양한 문화를 이해하는 감각도 기를 수 있습니다. 그러나 단어를 억지로 외우게 하거나 자주 시험을 치르게 하면 아이는 큰 부담을 느낍니다. 외국어에만 시간을 쏟다 보면 모국어로 생각을 정리하고 표현하는 능력이 충분히 발달하지 못할 수도 있습니다. 그래서 저는 아이가 좋아하는 외국어 그림책을 함께 본 뒤 그 내용을 모국어로 자유롭게 이야기해 보도록 권하고 싶습니다. 이렇게 하면 두 언어에 대한 흥미를 함께 키울 수 있습니다.",
  "Your examples of songs and daily tests make both sides clear. Explain how talking about a song in the child's first language supports language development.",
  [
    { id: "spk-pronunciation", area: "Pronunciation", original: "많이", improved: "많이 [마니]", tip: "Drop ㅎ and link ㄴ to the vowel in 많이." },
    { id: "spk-fluency", area: "Fluency", original: "어... 하지만 매일 시험을 보면", improved: "하지만 매일 시험을 보면", tip: "Pause briefly before 하지만 and continue without the filler 어." },
    { id: "spk-grammar", area: "Grammar", original: "이야기를 많이 하면 좋겠어요.", improved: "이야기를 많이 하면 좋겠습니다.", tip: "Use the formal ending -겠습니다 to match the rest of your recommendation." },
  ],
);

const KIOSK_DEMO_TRANSLATIONS: SpeakingDemoTranslations = {
  ja: {
    summary:
      "80秒の制限時間内に問題の両面に触れ、明確な提案までまとめられています。連音の明瞭度を高め、展開の切り替え時のフィラーを減らし、フォーマルな語尾を一貫して維持すればLevel 5に近づきます。",
    criteriaFeedback: {
      pronunciationClarity:
        "主要な語彙ははっきり聞き取れています。'많아졌습니다'や'불편을 겪을'のように子音がつながる表現で、より滑らかな연음（連音）を意識しましょう。",
      fluencyPauses:
        "48秒全体のペースは良好ですが、メリットから補足説明へ移る際にフィラーのポーズ（'음... 그리고'）が目立ちました。",
      contentGrammar:
        "メリット・デメリット・現実的な解決策を効果的に述べています。途中で'-습니다'から'-겠어요'に切り替えず、フォーマルな語尾を一貫させましょう。",
    },
    coachingTips: [
      "'ㅎ'を弱めて'ㄴ'を滑らかに連音化し（[마나]、연음）、終声'ㅆ'を[ㄷ]で発音した後、'ㅅ'を濃音化・'ㄴ'の前で'ㅂ'を鼻音化しましょう（[젇씀니다]、끝소리 규칙·경음화·비음화）。",
      "フィラー（'음... 그리고'）を'또한'のような接続表現に置き換えると、話の流れが安定し自信のある印象になります。",
      "Task 6の意見発表では全体を通してフォーマルな'-ㅂ니다/습니다'体を使い、結び付近で'-어요'体が混ざらないようにしましょう。",
    ],
  },
  zh: {
    summary:
      "你在80秒内兼顾了问题的正反两面，并提出了清晰的建议。若能提升连音清晰度、减少过渡时的停顿填充词，并保持正式语体一致，分数有望迈向Level 5。",
    criteriaFeedback: {
      pronunciationClarity:
        "大部分核心词汇发音清晰；建议在'많아졌습니다'和'불편을 겪을'等辅音衔接处加强更自然的연음（连音）。",
      fluencyPauses:
        "48秒的整体语速不错，但在从优点过渡到细节说明时出现了明显的填充词停顿（'음... 그리고'）。",
      contentGrammar:
        "有效涵盖了优点、缺点与可行方案。请避免结尾处从'-습니다'短暂切换到'-겠어요'，保持正式敬语结尾一致。",
    },
    coachingTips: [
      "弱化'ㅎ'并将'ㄴ'顺畅连音（[마나]，연음），再将收音'ㅆ'读作[ㄷ]、'ㅅ'紧音化，并在'ㄴ'前将'ㅂ'鼻音化（[젇씀니다]，끝소리 규칙·경음화·비음화）。",
      "用'또한'等事先练熟的衔接词替代迟疑的填充词（'음... 그리고'），让表达更流畅自信。",
      "在Task 6陈述观点时全程保持正式的'-ㅂ니다/습니다'语体，避免在结尾混入随意的'-어요'。",
    ],
  },
  vi: {
    summary:
      "Bài nói đã đề cập cả hai mặt của vấn đề và đưa ra đề xuất rõ ràng trong giới hạn 80 giây. Cải thiện độ mượt của nối âm, giảm từ đệm khi chuyển ý và giữ đuôi câu trang trọng nhất quán sẽ giúp bạn tiến gần hơn tới Level 5.",
    criteriaFeedback: {
      pronunciationClarity:
        "Hầu hết từ vựng chính được phát âm rõ ràng; hãy chú ý nối âm (연음) mượt hơn ở các cụm như '많아졌습니다' và '불편을 겪을'.",
      fluencyPauses:
        "Tốc độ tổng thể trong 48 giây khá tốt, tuy nhiên xuất hiện khoảng ngắt với từ đệm ('음... 그리고') khi chuyển từ ưu điểm sang chi tiết hỗ trợ.",
      contentGrammar:
        "Trình bày hiệu quả ưu điểm, nhược điểm và giải pháp thực tế. Hãy giữ đuôi câu trang trọng nhất quán thay vì chuyển ngắn từ '-습니다' sang '-겠어요'.",
    },
    coachingTips: [
      "Lược âm 'ㅎ' và nối 'ㄴ' mượt mà ([마나], 연음), sau đó trung hòa âm cuối 'ㅆ' thành [ㄷ], căng hóa 'ㅅ' và mũi hóa 'ㅂ' trước 'ㄴ' ([젇씀니다], 끝소리 규칙·경음화·비음화).",
      "Thay từ đệm ngập ngừng ('음... 그리고') bằng từ nối đã luyện sẵn như '또한' để mạch nói ổn định và tự tin hơn.",
      "Duy trì thể trang trọng '-ㅂ니다/습니다' xuyên suốt Task 6; tránh xen kẽ đuôi '-어요' thân mật ở phần kết luận.",
    ],
  },
  id: {
    summary:
      "Jawaban Anda mencakup kedua sisi isu dan memberikan saran yang jelas dalam batas 80 detik. Memperhalus kelancaran sambungan bunyi, mengurangi jeda pengisi saat transisi, dan menjaga konsistensi akhiran formal akan mendorong skor ke arah Level 5.",
    criteriaFeedback: {
      pronunciationClarity:
        "Sebagian besar kosakata utama terdengar jelas; fokuslah pada연음 (sambungan bunyi) yang lebih halus pada bentuk seperti '많아졌습니다' dan '불편을 겪을'.",
      fluencyPauses:
        "Ritme bicara keseluruhan selama 48 detik sudah baik, meskipun masih muncul jeda kata pengisi ('음... 그리고') saat berpindah dari kelebihan ke detail pendukung.",
      contentGrammar:
        "Menjelaskan kelebihan, kekurangan, dan solusi praktis secara efektif. Pertahankan akhiran formal agar konsisten dan jangan beralih sebentar dari '-습니다' ke '-겠어요'.",
    },
    coachingTips: [
      "Hilangkan bunyi 'ㅎ' dan sambungkan 'ㄴ' dengan halus ([마나], 연음), lalu netralkan konsonan akhir 'ㅆ' menjadi [ㄷ], pertegas bunyi 'ㅅ', dan nasalisasi 'ㅂ' sebelum 'ㄴ' ([젇씀니다], 끝소리 규칙·경음화·비음화).",
      "Ganti kata pengisi ragu-ragu ('음... 그리고') dengan penanda transisi yang terlatih seperti '또한' agar alur bicara tetap mantap dan percaya diri.",
      "Pertahankan ragam formal '-ㅂ니다/습니다' di seluruh pendapat Task 6; hindari mencampurkan akhiran santai '-어요' di dekat kesimpulan.",
    ],
  },
};

const REMOTE_DEMO_TRANSLATIONS: SpeakingDemoTranslations = {
  ja: {
    summary:
      "在宅勤務によって時間を節約できる点と、メッセージが休息を妨げる理由が分かりやすく説明されています。短い会議を開くことで返信の遅れをどう減らせるかまで補足するとさらに説得力が増します。",
    criteriaFeedback: {
      pronunciationClarity:
        "집の終声ㅂを後ろの에서の母音につなげて発音しましょう。",
      fluencyPauses:
        "短い間の後に반면에を使い、デメリットへの切り替えを明確に示しましょう。",
      contentGrammar:
        "会議の提案部分も冒頭と同じフォーマルな語尾（-습니다／좋겠습니다）に統一しましょう。",
    },
    coachingTips: [
      "집の終声ㅂを後ろの에서の母音につなげて発音しましょう。",
      "短い間の後に반면에を使い、デメリットへの切り替えを明確に示しましょう。",
      "会議の提案部分も冒頭と同じフォーマルな語尾（-습니다／좋겠습니다）に統一しましょう。",
    ],
  },
  zh: {
    summary:
      "你清楚说明了居家办公如何节省通勤时间，以及工作消息为何会打扰休息。若能进一步解释简短会议如何减少等待回复的延迟，论证会更充分。",
    criteriaFeedback: {
      pronunciationClarity:
        "将집的收音ㅂ与后面에서的元音自然连读。",
      fluencyPauses:
        "短暂换气后使用반면에，明确提示转向讨论缺点。",
      contentGrammar:
        "让会议建议的结尾与开头保持一致的正式语体（-습니다／좋겠습니다）。",
    },
    coachingTips: [
      "将집的收音ㅂ与后面에서的元音自然连读。",
      "短暂换气后使用반면에，明确提示转向讨论缺点。",
      "让会议建议的结尾与开头保持一致的正式语体（-습니다／좋겠습니다）。",
    ],
  },
  vi: {
    summary:
      "Bạn đã giải thích rõ cách làm việc từ xa tiết kiệm thời gian và lý do tin nhắn công việc ảnh hưởng đến thời gian nghỉ ngơi. Hãy làm rõ hơn cuộc họp ngắn sẽ giúp giảm độ trễ khi nhận phản hồi như thế nào.",
    criteriaFeedback: {
      pronunciationClarity:
        "Nối phụ âm cuối ㅂ của 집 với nguyên âm mở đầu của 에서.",
      fluencyPauses:
        "Dùng 반면에 sau một khoảng nghỉ ngắn để báo hiệu chuyển sang phần nhược điểm.",
      contentGrammar:
        "Giữ đề xuất họp ngắn ở cùng thể trang trọng với phần mở đầu (-습니다/좋겠습니다).",
    },
    coachingTips: [
      "Nối phụ âm cuối ㅂ của 집 với nguyên âm mở đầu của 에서.",
      "Dùng 반면에 sau một khoảng nghỉ ngắn để báo hiệu chuyển sang phần nhược điểm.",
      "Giữ đề xuất họp ngắn ở cùng thể trang trọng với phần mở đầu (-습니다/좋겠습니다).",
    ],
  },
  id: {
    summary:
      "Anda menjelaskan dengan baik bagaimana kerja jarak jauh menghemat waktu dan mengapa pesan kerja bisa mengganggu istirahat. Perjelas bagaimana rapat singkat dapat mengurangi keterlambatan mendapat jawaban.",
    criteriaFeedback: {
      pronunciationClarity:
        "Sambungkan konsonan akhir ㅂ pada 집 ke vokal awal pada 에서.",
      fluencyPauses:
        "Gunakan 반면에 setelah jeda singkat untuk menandai peralihan ke kekurangan.",
      contentGrammar:
        "Jaga usulan rapat tetap dalam ragam formal yang sama seperti kalimat pembuka (-습니다/좋겠습니다).",
    },
    coachingTips: [
      "Sambungkan konsonan akhir ㅂ pada 집 ke vokal awal pada 에서.",
      "Gunakan 반면에 setelah jeda singkat untuk menandai peralihan ke kekurangan.",
      "Jaga usulan rapat tetap dalam ragam formal yang sama seperti kalimat pembuka (-습니다/좋겠습니다).",
    ],
  },
};

const EARLY_EDU_DEMO_TRANSLATIONS: SpeakingDemoTranslations = {
  ja: {
    summary:
      "歌や毎日のテストという具体例によって賛否両面が明確に伝わっています。歌の内容を母語で話すことが子どもの言語発達をどう支えるのかも説明してみましょう。",
    criteriaFeedback: {
      pronunciationClarity:
        "많이ではㅎを落とし、ㄴを後ろの母音につなげて発音しましょう。",
      fluencyPauses:
        "하지만の前で短く間を取り、フィラーの어を入れずに話し続けましょう。",
      contentGrammar:
        "提案の残りの部分と合わせるため、フォーマルな語尾-겠습니다を使いましょう。",
    },
    coachingTips: [
      "많이ではㅎを落とし、ㄴを後ろの母音につなげて発音しましょう。",
      "하지만の前で短く間を取り、フィラーの어を入れずに話し続けましょう。",
      "提案の残りの部分と合わせるため、フォーマルな語尾-겠습니다を使いましょう。",
    ],
  },
  zh: {
    summary:
      "通过歌曲和每日测验的例子，你把正反两面都表达得很清楚。若能进一步说明用母语讨论歌曲如何促进孩子的语言发展，内容会更完整。",
    criteriaFeedback: {
      pronunciationClarity:
        "读많이时弱化ㅎ，并将ㄴ顺畅连到后面的元音上。",
      fluencyPauses:
        "在하지만前短暂停顿，去掉填充词어后自然接续。",
      contentGrammar:
        "使用正式结尾-겠습니다，与建议部分其余句子保持语体一致。",
    },
    coachingTips: [
      "读많이时弱化ㅎ，并将ㄴ顺畅连到后面的元音上。",
      "在하지만前短暂停顿，去掉填充词어后自然接续。",
      "使用正式结尾-겠습니다，与建议部分其余句子保持语体一致。",
    ],
  },
  vi: {
    summary:
      "Các ví dụ về bài hát và kiểm tra hằng ngày giúp cả hai mặt của vấn đề trở nên rõ ràng. Hãy giải thích thêm việc trò chuyện về bài hát bằng tiếng mẹ đẻ hỗ trợ phát triển ngôn ngữ cho trẻ như thế nào.",
    criteriaFeedback: {
      pronunciationClarity:
        "Lược bỏ âm ㅎ và nối ㄴ với nguyên âm phía sau trong 많이.",
      fluencyPauses:
        "Nghỉ ngắn trước 하지만 và tiếp tục nói mà không dùng từ đệm 어.",
      contentGrammar:
        "Dùng đuôi trang trọng -겠습니다 để đồng nhất với phần còn lại của đề xuất.",
    },
    coachingTips: [
      "Lược bỏ âm ㅎ và nối ㄴ với nguyên âm phía sau trong 많이.",
      "Nghỉ ngắn trước 하지만 và tiếp tục nói mà không dùng từ đệm 어.",
      "Dùng đuôi trang trọng -겠습니다 để đồng nhất với phần còn lại của đề xuất.",
    ],
  },
  id: {
    summary:
      "Contoh lagu dan ujian harian membuat kedua sisi isu terlihat jelas. Jelaskan bagaimana membicarakan isi lagu dalam bahasa pertama anak dapat mendukung perkembangan bahasa mereka.",
    criteriaFeedback: {
      pronunciationClarity:
        "Hilangkan bunyi ㅎ dan sambungkan ㄴ ke vokal berikutnya pada 많이.",
      fluencyPauses:
        "Beri jeda singkat sebelum 하지만 dan lanjutkan tanpa kata pengisi 어.",
      contentGrammar:
        "Gunakan akhiran formal -겠습니다 agar selaras dengan sisa saran Anda.",
    },
    coachingTips: [
      "Hilangkan bunyi ㅎ dan sambungkan ㄴ ke vokal berikutnya pada 많이.",
      "Beri jeda singkat sebelum 하지만 dan lanjutkan tanpa kata pengisi 어.",
      "Gunakan akhiran formal -겠습니다 agar selaras dengan sisa saran Anda.",
    ],
  },
};

function speakingSet(
  question: SpeakingQuestionData,
  demoResult: SpeakingGradeResult,
  modelAnswerBreakdown: ModelAnswerBreakdown,
  demoTranslations: SpeakingDemoTranslations,
) {
  return {
    ...question,
    prompt: question,
    sampleTranscript: demoResult.recognizedTranscript,
    modelAnswer: demoResult.modelAnswer.text,
    demoResult,
    modelAnswerBreakdown,
    demoTranslations,
  };
}

export const SPEAKING_QUESTIONS = [
  speakingSet(
    { ...SPEAKING_TASK4_QUESTION, id: "task6-kiosk" },
    MOCK_SPEAKING_RESULT,
    {
      structure: {
        flow: ["Intro", "Benefit", "Drawback", "Solution", "Conclusion"],
        summary:
          "Moves cleanly from trend framing to both sides of the issue, then pairs a concrete policy fix with an inclusive takeaway.",
        connectors: ["최근", "이러한", "특히", "반면에", "따라서", "그래야"],
      },
      expressions: [
        {
          phraseKo: "이용할 수 있다는 점에서 긍정적입니다",
          meaningEn: "“is positive in that it can be used…” — analytical stance frame",
        },
        {
          phraseKo: "큰 장벽이 될 수 있으며",
          meaningEn: "“can become a major barrier, and…” — objective drawback framing",
        },
        {
          phraseKo: "최소한의 지원 체계를 함께 마련해야 합니다",
          meaningEn: "“must establish a minimum support system alongside it” — actionable fix",
        },
        {
          phraseKo: "모든 세대가 편리하게 이용할 수 있는 환경",
          meaningEn: "“an environment all generations can use comfortably” — inclusive close",
        },
      ],
      register: {
        badge: "-ㅂ니다 / -습니다",
        summary:
          "All 6 sentences maintain formal declarative endings without slipping into conversational -아요/-어요, meeting NIIED Task 6 register expectations.",
        endings: [
          "늘어나고 있습니다",
          "긍정적입니다",
          "마련해야 합니다",
          "될 것입니다",
        ],
      },
      strategyTip: {
        title: "50–60s Pacing & Connector Pauses",
        summary:
          "Aim for a calm ~52s rhythm and take a clear 0.5-second breath pause right before “반면에” and “따라서” so examiners hear each logical pivot cleanly.",
      },
    },
    KIOSK_DEMO_TRANSLATIONS,
  ),
  speakingSet({
    ...SPEAKING_TASK4_QUESTION,
    id: "task6-remote",
    sampleDurationSeconds: remoteDemo.recordedDurationSeconds,
    titleKo: "재택근무 확대에 대한 생각",
    titleEn: "Expanding Remote Work",
    scenarioKo: "최근 회사에 출근하지 않고 집에서 일할 수 있는 기회를 늘리는 기업이 많아지고 있습니다.",
    instructionKo: "재택근무의 장점과 문제점은 무엇이며, 이를 어떻게 보완할 수 있을지 자신의 의견을 80초 동안 말하십시오.",
    instructionEn: "Discuss the benefits and drawbacks of remote work and suggest how to address the problems. Speak for about 80 seconds.",
    checkpoints: [
      { labelKo: "장점 제시 (출퇴근 시간 절약, 업무 유연성 등)", labelEn: "Explain a benefit such as saving commuting time or flexible scheduling" },
      { labelKo: "문제점 제시 (팀 소통 부족, 일과 생활의 경계 모호 등)", labelEn: "Discuss a drawback such as reduced team communication or blurred work-life boundaries" },
      { labelKo: "해결 방안과 본인 의견", labelEn: "Suggest a practical solution and give your opinion" },
    ],
  }, remoteDemo, {
    structure: {
      flow: ["Stance", "Benefits", "Drawbacks", "Solution", "Conclusion"],
      summary:
        "States a clear thesis up front, balances personal flexibility against team friction, and closes with a concrete workplace rule.",
      connectors: ["다만", "또", "이런 문제를 줄이려면", "그래야"],
    },
    expressions: [
      {
        phraseKo: "확대하는 데 찬성합니다",
        meaningEn: "“I support expanding…” — decisive opening thesis",
      },
      {
        phraseKo: "업무 일정을 유연하게 조정할 수도 있기 때문입니다",
        meaningEn: "“because work schedules can be adjusted flexibly” — formal causal support",
      },
      {
        phraseKo: "긴급한 경우를 제외하고는 연락을 자제해야 합니다",
        meaningEn: "“should refrain from contacting except in emergencies” — concrete policy rule",
      },
      {
        phraseKo: "협업에 지장을 주지 않으면서",
        meaningEn: "“without hindering collaboration” — balanced concluding condition",
      },
    ],
    register: {
      badge: "-ㅂ니다 / -습니다",
      summary:
        "Keeps formal -ㅂ니다/-습니다 endings steady across opening thesis, drawbacks, policy proposals, and final conclusion.",
      endings: [
        "찬성합니다",
        "때문입니다",
        "어렵습니다",
        "자제해야 합니다",
      ],
    },
    strategyTip: {
      title: "Lead with a Clear Thesis & Concrete Rules",
      summary:
        "State “찬성합니다” in the first sentence, then pause ~0.5 seconds before “다만” and “이런 문제를 줄이려면” to pace a crisp 60–65s response.",
    },
  }, REMOTE_DEMO_TRANSLATIONS),
  speakingSet({
    ...SPEAKING_TASK4_QUESTION,
    id: "task6-early-edu",
    sampleDurationSeconds: educationDemo.recordedDurationSeconds,
    titleKo: "어린 시절부터의 조기 외국어 교육에 대한 생각",
    titleEn: "Foreign Language Education in Early Childhood",
    scenarioKo: "요즘 초등학교에 입학하기 전부터 자녀에게 외국어를 가르치는 부모가 많습니다.",
    instructionKo: "조기 외국어 교육의 장점과 문제점은 무엇이며, 어떤 방식으로 균형을 잡아야 할지 자신의 의견을 80초 동안 말하십시오.",
    instructionEn: "Discuss the benefits and drawbacks of early foreign language education and propose a balanced approach. Speak for about 80 seconds.",
    checkpoints: [
      { labelKo: "장점 제시 (자연스러운 언어 습득, 글로벌 감각 등)", labelEn: "Explain a benefit such as natural language acquisition or global awareness" },
      { labelKo: "문제점 제시 (과도한 학업 스트레스, 모국어 발달 저해 등)", labelEn: "Discuss a drawback such as academic pressure or impaired first-language development" },
      { labelKo: "적절한 균형점과 본인 의견", labelEn: "Propose a balanced approach and explain your position" },
    ],
  }, educationDemo, {
    structure: {
      flow: ["Thesis", "Benefits", "Drawbacks", "Method", "Conclusion"],
      summary:
        "Reframes the pros/cons debate around teaching method, then resolves both concerns with a realistic picture-book routine.",
      connectors: ["그러나", "그래서", "이렇게 하면"],
    },
    expressions: [
      {
        phraseKo: "언제 시작하느냐보다 어떤 방식으로 하느냐",
        meaningEn: "“how it is done matters more than when it starts” — nuanced reframing",
      },
      {
        phraseKo: "다양한 문화를 이해하는 감각도 기를 수 있습니다",
        meaningEn: "“can cultivate a sense for understanding diverse cultures” — strong collocation",
      },
      {
        phraseKo: "능력이 충분히 발달하지 못할 수도 있습니다",
        meaningEn: "“the ability may fail to develop sufficiently” — hedged academic critique",
      },
      {
        phraseKo: "자유롭게 이야기해 보도록 권하고 싶습니다",
        meaningEn: "“I would recommend letting them discuss freely” — polite persuasive proposal",
      },
    ],
    register: {
      badge: "-ㅂ니다 / -습니다",
      summary:
        "Maintains formal polite declarative endings throughout all 7 sentences, matching Level 6 presentation tone.",
      endings: [
        "생각합니다",
        "기를 수 있습니다",
        "느낍니다",
        "권하고 싶습니다",
      ],
    },
    strategyTip: {
      title: "Reframe the Debate & Give One Concrete Example",
      summary:
        "Avoid simple yes/no answers by contrasting timing vs. method, and pause ~0.5 seconds before “그러나” and “그래서” to highlight your concrete recommendation.",
    },
  }, EARLY_EDU_DEMO_TRANSLATIONS),
];

export function getLocalizedSpeakingDemo(
  question: (typeof SPEAKING_QUESTIONS)[number],
  language: FeedbackLanguage,
  gradedAt: string = new Date().toISOString()
): SpeakingGradeResult {
  const base = question.demoResult;
  if (language === "en") {
    return {
      ...base,
      recordedDurationSeconds: question.sampleDurationSeconds,
      usedSampleAudio: true,
      gradedAt,
    };
  }
  const translated = question.demoTranslations[language];
  return {
    ...base,
    summary: translated.summary,
    criteria: {
      pronunciationClarity: {
        ...base.criteria.pronunciationClarity,
        feedback: translated.criteriaFeedback.pronunciationClarity,
      },
      fluencyPauses: {
        ...base.criteria.fluencyPauses,
        feedback: translated.criteriaFeedback.fluencyPauses,
      },
      contentGrammar: {
        ...base.criteria.contentGrammar,
        feedback: translated.criteriaFeedback.contentGrammar,
      },
    },
    coachingItems: base.coachingItems.map((item, idx) => ({
      ...item,
      tip: translated.coachingTips[idx] ?? item.tip,
    })),
    recordedDurationSeconds: question.sampleDurationSeconds,
    usedSampleAudio: true,
    gradedAt,
  };
}

export function getSpeakingQuestionById(id: string = "task6-kiosk") {
  if (id === SPEAKING_TASK4_QUESTION.id) return SPEAKING_QUESTIONS[0];
  return SPEAKING_QUESTIONS.find(question => question.id === id);
}
