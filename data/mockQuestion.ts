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
      translations: {
        ja: {
          flow: ["調査の概要", "3時点の推移", "原因1", "原因2", "見通し"],
          summary: "冒頭の一文に調査機関と3年分の数値をまとめ、二つの原因を順に挙げてから、客観的な見通しで締めくくっています。",
          meanings: [
            "「2023年の44%を経て、2025年には当初の2倍以上の63%に急増した」と複数年の推移をまとめています。",
            "「この増加の原因は大きく二つある」と原因の説明に移る定番表現です。",
            "「持ち運びが便利になったためだ」と、理由を「-기 때문이다」で示します。",
            "「今後も上昇が続く見通しだ」と客観的に予測します。"
          ],
          register: "全5文を報告文の常体で統一し、話し言葉の「-아요/-어요」や個人的な意見を避けています。",
          title: "数値をまとめて200〜300字に収める",
          tip: "「~를 거쳐」で3年分の数値を一文につなぎ、原因を「첫째 / 둘째」で整理すると、250〜270字程度にまとめやすくなります。"
        },
        zh: {
          flow: ["调查概况", "三个年份的趋势", "原因一", "原因二", "展望"],
          summary: "首句交代调查机构和三个年份的数据，接着分点说明两个原因，最后客观预测趋势。",
          meanings: [
            "“经2023年的44%，到2025年猛增至63%，达到最初的两倍以上”，一句概括多年变化。",
            "“增长的原因主要有两个”，自然引出原因分析。",
            "“因为携带更方便了”，用正式句式“-기 때문이다”说明原因。",
            "“预计将持续上升”，客观表述未来趋势。"
          ],
          register: "五句话都采用客观的报告体，避免口语句尾“-아요/-어요”和个人观点。",
          title: "精简数据描述，控制在200–300字",
          tip: "用“~를 거쳐”把三个年份的数据写在一句里，再用“첫째 / 둘째”分述原因，篇幅就容易控制在250–270字。"
        },
        vi: {
          flow: ["Giới thiệu khảo sát", "Xu hướng qua 3 mốc", "Nguyên nhân 1", "Nguyên nhân 2", "Triển vọng"],
          summary: "Câu mở đầu nêu đơn vị khảo sát và số liệu của cả ba năm. Bài viết lần lượt giải thích hai nguyên nhân rồi đưa ra dự báo khách quan.",
          meanings: [
            "“Qua mốc 44% năm 2023, tỉ lệ tăng mạnh lên 63% năm 2025, hơn gấp đôi mức ban đầu” gói gọn xu hướng nhiều năm.",
            "“Có hai nguyên nhân chính dẫn đến mức tăng này” mở đầu phần giải thích.",
            "“Vì việc mang theo trở nên tiện lợi hơn” dùng đuôi câu chỉ nguyên nhân -기 때문이다.",
            "“Dự kiến sẽ tiếp tục tăng” diễn đạt dự báo khách quan."
          ],
          register: "Cả 5 câu đều dùng văn phong báo cáo khách quan, tránh đuôi câu hội thoại -아요/-어요 và ý kiến cá nhân.",
          title: "Tóm gọn số liệu trong 200–300 ký tự",
          tip: "Dùng “~를 거쳐” để nối số liệu ba năm trong một câu, rồi nêu các nguyên nhân bằng “첫째 / 둘째” để bài dài khoảng 250–270 ký tự."
        },
        id: {
          flow: ["Pengantar survei", "Tren di 3 titik waktu", "Penyebab 1", "Penyebab 2", "Prospek"],
          summary: "Kalimat pembuka memuat lembaga survei dan data tiga tahun. Dua penyebab diuraikan secara berurutan, lalu ditutup dengan proyeksi objektif.",
          meanings: [
            "“Setelah mencapai 44% pada 2023, angkanya melonjak menjadi 63% pada 2025, lebih dari dua kali angka awal” merangkum tren beberapa tahun.",
            "“Ada dua penyebab utama kenaikan ini” mengantar uraian penyebab.",
            "“Karena lebih mudah dibawa” menyatakan sebab dengan akhiran formal -기 때문이다.",
            "“Diperkirakan akan terus meningkat” menyajikan proyeksi objektif."
          ],
          register: "Kelima kalimat memakai gaya laporan yang objektif tanpa akhiran percakapan -아요/-어요 atau pendapat pribadi.",
          title: "Ringkas data dalam 200–300 karakter",
          tip: "Hubungkan angka dari ketiga tahun dalam satu kalimat dengan “~를 거쳐”. Gunakan “첫째 / 둘째” untuk merinci penyebab agar panjang tulisan sekitar 250–270 karakter."
        }
      },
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
    translations: {
      ja: {
        flow: ["調査の概要", "減少", "2項目の増加", "原因の整理", "見通し"],
        summary: "減少した項目を先に示し、「반면」で増加した2項目に話を移してから、複数の原因を一文で説明しています。",
        meanings: [
          "「23ポイント低下した」と割合の差を正確な単位と報告文の動詞で示します。",
          "「一方、コンビニの利用や弁当での食事は20%から36%へ」と簡潔に対比します。",
          "「食費の負担が増した上に」と「-ㄴ 데다」で原因を重ねます。",
          "「今後さらに広がる見通しだ」と客観的な予測を述べます。"
        ],
        register: "全ての文末を「-하였다 / -것이다 / -전망이다」など、書き言葉の常体で統一しています。",
        title: "「반면」で逆の傾向を対比する",
        tip: "減少した項目から書き始め、「반면」の後に増加した2項目をまとめると、六つの数値を300字以内に収められます。"
      },
      zh: {
        flow: ["调查概况", "下降", "两项上升", "归纳原因", "展望"],
        summary: "先写下降的项目，用“반면”转向两个上升的项目，再用一句话串联各项原因。",
        meanings: [
          "“下降了23个百分点”，用准确的单位和正式动词说明变化。",
          "“相比之下，选择便利店或自带便当的比例从20%升至36%”，简洁地作对比。",
          "“加上餐费负担加重”，用“-ㄴ 데다”补充另一项原因。",
          "“预计将进一步普及”，用客观的报告语气预测趋势。"
        ],
        register: "全篇采用“-하였다 / -것이다 / -전망이다”等书面报告体句尾，符合第53题的写作风格。",
        title: "用“반면”对比相反的趋势",
        tip: "先写唯一下降的项目，再用“반면”引出两项上升趋势，便于在300字内涵盖全部六个数据。"
      },
      vi: {
        flow: ["Giới thiệu khảo sát", "Mục giảm", "Hai mục tăng", "Tổng hợp nguyên nhân", "Triển vọng"],
        summary: "Bài nêu mục giảm trước, dùng “반면” để chuyển sang hai mục tăng rồi kết nối các nguyên nhân trong một câu.",
        meanings: [
          "“Giảm 23 điểm phần trăm” dùng đúng đơn vị và động từ chỉ xu hướng trong báo cáo.",
          "“Trong khi đó, tỉ lệ chọn cửa hàng tiện lợi hoặc cơm hộp tăng từ 20% lên 36%” làm rõ sự tương phản.",
          "“Thêm vào đó, gánh nặng chi phí ăn uống tăng lên” dùng -ㄴ 데다 để bổ sung nguyên nhân.",
          "“Dự kiến sẽ còn phổ biến hơn” thể hiện dự báo khách quan."
        ],
        register: "Các câu đều kết thúc theo lối viết báo cáo của câu 53 với -하였다 / -것이다 / -전망이다.",
        title: "Dùng 반면 để đối chiếu hai xu hướng",
        tip: "Nêu mục duy nhất giảm trước, sau đó dùng “반면” để gộp hai mục tăng. Cách này giúp trình bày đủ 6 số liệu trong 300 ký tự."
      },
      id: {
        flow: ["Pengantar survei", "Penurunan", "Dua kenaikan", "Gabungan penyebab", "Prospek"],
        summary: "Jawaban mendahulukan kategori yang turun, memakai “반면” untuk mengelompokkan dua kategori yang naik, lalu merangkai penyebabnya dalam satu kalimat.",
        meanings: [
          "“Turun 23 poin persentase” memakai satuan dan kata kerja yang tepat untuk laporan.",
          "“Sebaliknya, pilihan minimarket atau bekal naik dari 20% menjadi 36%” menunjukkan kontras secara ringkas.",
          "“Ditambah lagi beban biaya makan meningkat” memakai -ㄴ 데다 untuk menambahkan sebab.",
          "“Diperkirakan akan semakin meluas” menyampaikan proyeksi objektif."
        ],
        register: "Semua kalimat memakai akhiran laporan tertulis seperti -하였다 / -것이다 / -전망이다 secara konsisten untuk soal 53.",
        title: "Bandingkan tren berlawanan dengan 반면",
        tip: "Awali dengan satu kategori yang turun. Gabungkan dua kategori yang naik setelah “반면” agar keenam angka termuat dalam 300 karakter."
      }
    },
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
    translations: {
      ja: {
        flow: ["調査の概要", "順位の低下", "逆転", "二つの要因", "見通し"],
        summary: "首位だった買い物の割合が下がったことを示し、次の文で順位の逆転を説明しています。二つの要因は因果関係を示す表現でまとめています。",
        meanings: [
          "「首位だった買い物は2025年に34%まで低下した」と元の順位を示します。",
          "「42%に上がって買い物を抜き」と、順位の逆転を動詞で表します。",
          "「体験型旅行の需要が高まったことに起因する」と、原因を -ㄴ 데 기인한다 で示します。",
          "「単なる買い物から脱して」と、今後の変化を印象づけます。"
        ],
        register: "全4文で -하였다 / -기인한다 / -전망이다 など、報告文にふさわしい常体を使っています。",
        title: "順位の逆転に注目",
        tip: "正確な数値に「1위였던」「앞질렀으며」を添えて順位を比較し、「~에 기인한다」で変化の原因を説明しましょう。"
      },
      zh: {
        flow: ["引入调查", "排名下降", "反超", "归纳原因", "展望"],
        summary: "先指出原本排名第一的购物占比下降，第二句概括排名逆转，再用正式的因果表达串联两个原因。",
        meanings: [
          "“原居首位的购物在2025年降至34%”，交代原来的排名。",
          "“升至42%，超过了购物”，用动词突出排名逆转。",
          "“源于体验式旅游需求的增长”，用 -ㄴ 데 기인한다 说明原因。",
          "“走出单纯购物的模式”，自然引出未来趋势。"
        ],
        register: "全文四句均采用正式书面语，使用 -하였다 / -기인한다 / -전망이다 等表达。",
        title: "突出排名逆转",
        tip: "用“1위였던”和“앞질렀으며”结合准确数据比较排名，再用“~에 기인한다”解释变化的原因，避免罗列数字。"
      },
      vi: {
        flow: ["Giới thiệu khảo sát", "Tụt hạng", "Vượt lên", "Tổng hợp nguyên nhân", "Triển vọng"],
        summary: "Bài viết nêu mức giảm của hoạt động từng đứng đầu, giải thích sự đảo chiều thứ hạng ở câu thứ hai rồi liên kết hai nguyên nhân bằng cách diễn đạt trang trọng.",
        meanings: [
          "“Mua sắm từng đứng đầu nhưng giảm xuống 34% vào năm 2025” cho biết thứ hạng ban đầu.",
          "“Tăng lên 42% và vượt qua mua sắm” nhấn mạnh sự đổi ngôi.",
          "“Bắt nguồn từ nhu cầu du lịch trải nghiệm ngày càng tăng” dùng -ㄴ 데 기인한다 để nêu nguyên nhân.",
          "“Vượt ra khỏi khuôn khổ mua sắm đơn thuần” dẫn vào phần dự báo."
        ],
        register: "Cả bốn câu đều dùng văn phong báo cáo nhất quán với các dạng -하였다 / -기인한다 / -전망이다.",
        title: "Làm nổi bật sự đổi ngôi",
        tip: "Kết hợp số liệu chính xác với “1위였던” và “앞질렀으며” để so sánh thứ hạng, rồi dùng “~에 기인한다” để giải thích nguyên nhân."
      },
      id: {
        flow: ["Pengantar survei", "Penurunan peringkat", "Perubahan posisi", "Gabungan penyebab", "Prospek"],
        summary: "Jawaban menyoroti turunnya persentase kegiatan yang semula teratas, menjelaskan pergeseran peringkat pada kalimat kedua, lalu mengaitkan kedua penyebab secara formal.",
        meanings: [
          "“Belanja yang semula di posisi pertama turun menjadi 34% pada 2025” menjelaskan peringkat awal.",
          "“Naik menjadi 42% dan melampaui belanja” menekankan perubahan peringkat.",
          "“Bersumber dari meningkatnya permintaan wisata berbasis pengalaman” memakai -ㄴ 데 기인한다 untuk menjelaskan sebab.",
          "“Beralih dari sekadar berbelanja” mengantar pembaca ke bagian proyeksi."
        ],
        register: "Keempat kalimat memakai ragam tulis formal secara konsisten dengan bentuk -하였다 / -기인한다 / -전망이다.",
        title: "Soroti perubahan peringkat",
        tip: "Padukan angka yang akurat dengan “1위였던” dan “앞질렀으며” untuk membandingkan peringkat, lalu jelaskan penyebabnya dengan “~에 기인한다”."
      }
    },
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
