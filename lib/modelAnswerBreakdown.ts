export interface ModelAnswerExpression {
  phraseKo: string;
  meaningEn: string;
}

export interface ModelAnswerBreakdown {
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
  expressions: ModelAnswerExpression[];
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
  referenceText?: string
): ResolvedModelAnswerBreakdown {
  const trimmedActual = actualText.trim();
  const isDynamic = Boolean(
    referenceText && trimmedActual !== referenceText.trim()
  );

  if (!isDynamic) {
    return {
      ...breakdown,
      isDynamic: false,
    };
  }

  const matchedConnectors = extractConnectors(
    trimmedActual,
    breakdown.structure.connectors,
    mode
  );
  const { endings, formalCount, totalCount } = extractSentenceEndings(
    trimmedActual,
    mode
  );

  const registerSummary =
    totalCount > 0 && formalCount === totalCount
      ? `All ${totalCount} sentences consistently maintain formal ${breakdown.register.badge} endings.`
      : breakdown.register.summary;

  return {
    structure: {
      ...breakdown.structure,
      connectors:
        matchedConnectors.length >= 2
          ? matchedConnectors
          : breakdown.structure.connectors,
    },
    expressions: breakdown.expressions,
    register: {
      ...breakdown.register,
      summary: registerSummary,
      endings: endings.length > 0 ? endings : breakdown.register.endings,
    },
    strategyTip: breakdown.strategyTip,
    isDynamic: true,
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
