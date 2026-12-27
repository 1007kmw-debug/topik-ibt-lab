import type { FeedbackLanguage } from "@/lib/grading";

export const breakdownLabels = {
  en: {
    heading: "Why this scores Level 6", analysis: "Level 6 Analysis",
    structure: "Discourse Structure", expressions: "Level 5–6 Expressions",
    recommended: "Recommended Topic Expressions (Level 5–6)",
    note: "Practise these expressions for this topic alongside the AI model answer above.",
    register: "Formal Register", strategy: "Exam Strategy Tip",
    recording: "Target: 55–75s · Formal -ㅂ니다/-습니다",
    count: (n: number, total: number, badge: string) =>
      (n === total ? "All " + total : n + " of " + total) + " sentences use formal " + badge + " endings.",
  },
  ja: {
    heading: "この解答が6級レベルの理由", analysis: "6級の解答分析",
    structure: "文章・発話の構成", expressions: "5〜6級の表現",
    recommended: "このテーマで使える表現（5〜6級）",
    note: "上のAI模範解答とあわせて、このテーマで使える表現を練習しましょう。",
    register: "フォーマルな文体", strategy: "試験対策のコツ",
    recording: "目標は55–75秒 · フォーマルな語尾 -ㅂ니다/-습니다",
    count: (n: number, total: number, badge: string) =>
      "全" + total + "文のうち" + n + "文で、フォーマルな語尾「" + badge + "」を使っています。",
  },
  zh: {
    heading: "为什么这篇回答能达到6级水平", analysis: "6级范例解析",
    structure: "篇章结构", expressions: "5–6级常用表达",
    recommended: "本话题推荐表达（5–6级）",
    note: "结合上面的 AI 参考答案，练习适合本话题的表达。",
    register: "正式语体", strategy: "应试技巧",
    recording: "建议作答55–75秒 · 正式句尾 -ㅂ니다/-습니다",
    count: (n: number, total: number, badge: string) =>
      "共" + total + "句，其中" + n + "句使用了正式句尾“" + badge + "”。",
  },
  vi: {
    heading: "Vì sao bài này đạt cấp 6?", analysis: "Phân tích bài cấp 6",
    structure: "Bố cục bài làm", expressions: "Cách diễn đạt cấp 5–6",
    recommended: "Gợi ý diễn đạt theo chủ đề (cấp 5–6)",
    note: "Hãy luyện các cách diễn đạt theo chủ đề này cùng với bài mẫu do AI tạo ở trên.",
    register: "Văn phong trang trọng", strategy: "Mẹo làm bài",
    recording: "Mục tiêu 55–75 giây · Đuôi câu trang trọng -ㅂ니다/-습니다",
    count: (n: number, total: number, badge: string) =>
      n + " trong số " + total + " câu dùng đuôi câu trang trọng " + badge + ".",
  },
  id: {
    heading: "Mengapa jawaban ini mencapai level 6?", analysis: "Analisis level 6",
    structure: "Struktur jawaban", expressions: "Ungkapan level 5–6",
    recommended: "Rekomendasi ungkapan sesuai topik (level 5–6)",
    note: "Latih ungkapan untuk topik ini bersama contoh jawaban AI di atas.",
    register: "Ragam bahasa formal", strategy: "Tip menghadapi ujian",
    recording: "Target 55–75 detik · Akhiran formal -ㅂ니다/-습니다",
    count: (n: number, total: number, badge: string) =>
      n + " dari " + total + " kalimat menggunakan akhiran formal " + badge + ".",
  },
} satisfies Record<FeedbackLanguage, object>;

interface BreakdownTranslation {
  flow: string[];
  summary: string;
  meanings: string[];
  register: string;
  title: string;
  tip: string;
}

export interface ModelAnswerExpression {
  phraseKo: string;
  meaningEn: string;
}

export interface ModelAnswerBreakdown {
  translations: Record<Exclude<FeedbackLanguage, "en">, BreakdownTranslation>;
  structure: {
    flow: string[];
    summary: string;
    connectors: string[];
  };
  expressions: ModelAnswerExpression[];
  register: {
    badge: string;
    summary: string;
    endings: string[];
  };
  strategyTip: {
    title: string;
    summary: string;
  };
}

export interface ResolvedModelAnswerBreakdown {
  structure: ModelAnswerBreakdown["structure"];
  expressions: { phraseKo: string; meaning: string }[];
  register: ModelAnswerBreakdown["register"];
  strategyTip: ModelAnswerBreakdown["strategyTip"];
  isDynamic: boolean;
}

const SPEAKING_CONNECTOR_CANDIDATES = [
  "이런 문제를 줄이려면",
  "이렇게 하면",
  "그러므로",
  "반면에",
  "그러나",
  "하지만",
  "따라서",
  "그래서",
  "이러한",
  "그래야",
  "또한",
  "최근",
  "우선",
  "먼저",
  "특히",
  "반면",
  "다만",
  "결국",
  "이처럼",
  "또",
] as const;

const WRITING_CONNECTOR_CANDIDATES = [
  "이러한 변화는",
  "조사에 따르면",
  "조사한 결과",
  "같은 기간",
  "이러한",
  "반면에",
  "더불어",
  "앞으로",
  "향후",
  "첫째",
  "둘째",
  "거쳐",
  "반면",
  "이는",
  "데다",
  "또한",
  "결국",
] as const;

function extractConnectors(
  actualText: string,
  baseConnectors: string[],
  mode: "speaking" | "writing"
): string[] {
  const candidates = Array.from(
    new Set([
      ...baseConnectors,
      ...(mode === "speaking"
        ? SPEAKING_CONNECTOR_CANDIDATES
        : WRITING_CONNECTOR_CANDIDATES),
    ])
  );

  const hits: Array<{ phrase: string; index: number }> = [];
  for (const phrase of candidates) {
    const index = actualText.indexOf(phrase);
    if (index >= 0) {
      hits.push({ phrase, index });
    }
  }

  hits.sort((a, b) => a.index - b.index || b.phrase.length - a.phrase.length);

  const selected: Array<{ phrase: string; start: number; end: number }> = [];
  for (const hit of hits) {
    const end = hit.index + hit.phrase.length;
    const overlapsExisting = selected.some(
      (item) => hit.index >= item.start && end <= item.end
    );
    if (overlapsExisting) continue;
    selected.push({ phrase: hit.phrase, start: hit.index, end });
    if (selected.length >= 6) break;
  }

  return selected.map((item) => item.phrase);
}

function extractEndingToken(sentence: string): string {
  const clean = sentence.trim().replace(/[.!?。]+$/, "");
  const tokens = clean.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return "";
  const last = tokens[tokens.length - 1];
  if (tokens.length >= 2 && last.length <= 4) {
    const combined = `${tokens[tokens.length - 2]} ${last}`;
    if (combined.length <= 12) return combined;
  }
  return last;
}

function extractSentenceEndings(
  actualText: string,
  mode: "speaking" | "writing"
): { endings: string[]; formalCount: number; totalCount: number } {
  const sentences = actualText
    .split(/[.!?。]+\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  const endings: string[] = [];
  const seen = new Set<string>();
  let formalCount = 0;

  for (const sentence of sentences) {
    const isFormal =
      mode === "speaking"
        ? /[가-힣]+니다$/.test(sentence)
        : /[가-힣]+다$/.test(sentence) && !/[가-힣]+니다$/.test(sentence);
    if (!isFormal) continue;
    formalCount += 1;

    const ending = extractEndingToken(sentence);
    if (ending && !seen.has(ending)) {
      seen.add(ending);
      if (endings.length < 4) endings.push(ending);
    }
  }

  return { endings, formalCount, totalCount: sentences.length };
}

export function resolveModelAnswerBreakdown(
  breakdown: ModelAnswerBreakdown,
  actualText: string,
  mode: "speaking" | "writing",
  referenceText?: string,
  language: FeedbackLanguage = "en"
): ResolvedModelAnswerBreakdown {
  const actual = actualText.trim();
  const isDynamic = Boolean(referenceText && actual !== referenceText.trim());
  const copy = language === "en" ? undefined : breakdown.translations[language];
  const { structure, register, strategyTip } = breakdown;
  const connectors = isDynamic ? extractConnectors(actual, structure.connectors, mode) : structure.connectors;
  const counts = isDynamic ? extractSentenceEndings(actual, mode) : undefined;

  return {
    isDynamic,
    structure: {
      flow: copy?.flow ?? structure.flow,
      summary: copy?.summary ?? structure.summary,
      connectors,
    },
    expressions: breakdown.expressions.map(({ phraseKo, meaningEn }, i) => ({
      phraseKo, meaning: copy?.meanings[i] ?? meaningEn,
    })),
    register: {
      badge: register.badge,
      summary: counts?.totalCount
        ? breakdownLabels[language].count(counts.formalCount, counts.totalCount, register.badge)
        : copy?.register ?? register.summary,
      endings: counts?.endings ?? register.endings,
    },
    strategyTip: copy ? { title: copy.title, summary: copy.tip } : strategyTip,
  };
}

export const WRITING_MODEL_MIN_CHARS = 200;
export const WRITING_MODEL_MAX_CHARS = 300;

export interface ResolvedWritingModelAnswer {
  text: string;
  charCount: number;
  isOptimalRange: boolean;
  usedFallback: boolean;
}

export function isOptimalWritingModelLength(
  charCount: number,
  minChars = WRITING_MODEL_MIN_CHARS,
  maxChars = WRITING_MODEL_MAX_CHARS
): boolean {
  return charCount >= minChars && charCount <= maxChars;
}

export function resolveWritingModelAnswer(
  rawText: string,
  referenceText?: string,
  minChars = WRITING_MODEL_MIN_CHARS,
  maxChars = WRITING_MODEL_MAX_CHARS
): ResolvedWritingModelAnswer {
  const trimmed = rawText.trim();
  if (isOptimalWritingModelLength(trimmed.length, minChars, maxChars)) {
    return {
      text: trimmed,
      charCount: trimmed.length,
      isOptimalRange: true,
      usedFallback: false,
    };
  }

  const fallback = referenceText?.trim() ?? "";
  if (fallback && isOptimalWritingModelLength(fallback.length, minChars, maxChars)) {
    return {
      text: fallback,
      charCount: fallback.length,
      isOptimalRange: true,
      usedFallback: true,
    };
  }

  return {
    text: trimmed,
    charCount: trimmed.length,
    isOptimalRange: false,
    usedFallback: false,
  };
}
