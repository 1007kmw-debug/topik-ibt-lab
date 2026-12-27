"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  Copy,
  Check,
  ArrowRight,
  Award,
  BookOpen,
  Loader2,
} from "lucide-react";
import type { GradeResult, GradeCriterion } from "@/types/grade";
import { EarlyBirdCard } from "@/components/EarlyBirdCard";
import {
  resolveWritingModelAnswer,
  type ModelAnswerBreakdown,
} from "@/lib/modelAnswerBreakdown";
import type { FeedbackLanguage } from "@/lib/grading";
import { ModelAnswerBreakdownGrid } from "@/components/ModelAnswerBreakdownGrid";

interface GradeResultsSectionProps {
  result: GradeResult;
  isTranslating?: boolean;
  previousScore?: number | null;
  isEssayEdited?: boolean;
  onSelectNextSet?: () => void;
  feedbackLanguage?: FeedbackLanguage;
  modelAnswerBreakdown?: ModelAnswerBreakdown;
  referenceModelAnswer?: string;
}

const WRITING_LEVEL_CUTOFFS = [
  { level: "Level 3", cutoff: 12 },
  { level: "Level 4", cutoff: 16 },
  { level: "Level 5", cutoff: 21 },
  { level: "Level 6", cutoff: 26 },
] as const;

function getWritingLevelProgress(score: number) {
  let prevCutoff = 0;
  for (const band of WRITING_LEVEL_CUTOFFS) {
    if (score < band.cutoff) {
      const gap = band.cutoff - score;
      const pct = Math.max(
        0,
        Math.min(100, ((score - prevCutoff) / (band.cutoff - prevCutoff)) * 100)
      );
      return {
        label: `${gap} ${gap === 1 ? "pt" : "pts"} to ${band.level}`,
        progressText: `${score} / ${band.cutoff}`,
        pct,
        reachedTop: false,
      };
    }
    prevCutoff = band.cutoff;
  }
  const gapToMax = 30 - score;
  return {
    label:
      gapToMax === 0
        ? "Level 6 achieved · Perfect 30/30"
        : `Level 6 target reached (${gapToMax} ${gapToMax === 1 ? "pt" : "pts"} to 30)`,
    progressText: `${score} / 30`,
    pct: 100,
    reachedTop: true,
  };
}

function renderScoreDelta(totalScore: number, previousScore: number | null) {
  if (previousScore === null) return null;
  const delta = totalScore - previousScore;
  const unit = Math.abs(delta) === 1 ? "pt" : "pts";
  if (delta > 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#059669] tabular-nums">
        +{delta} {unit} vs. last attempt
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#DC2626] tabular-nums">
        {delta} {unit} vs. last attempt
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#575550] tabular-nums">
      ±0 pts vs. last attempt
    </span>
  );
}

const EMPTY_DEDUCTION_VALUE =
  /^(?:\[\s*\]|\(?\s*-?0\s*(?:pt|pts)\s*\)?|(?:\[\s*)?(?:none|なし|無し|无|無|없음|không có|tidak ada)(?:\s*\])?(?:\s*\(?\s*-?0\s*(?:pt|pts)\s*\)?)?)$/i;

function isEmptyDeductionPart(part: string): boolean {
  const body = part.replace(/^✗\s*/, "").trim();
  if (!body) return true;
  if (/\(\s*-0\s*(?:pt|pts)\s*\)\s*$/i.test(body)) return true;
  if (EMPTY_DEDUCTION_VALUE.test(body)) return true;
  const colonMatch = body.match(/[:：]/);
  if (colonMatch?.index !== undefined) {
    const value = body.slice(colonMatch.index + 1).trim();
    if (!value || EMPTY_DEDUCTION_VALUE.test(value)) return true;
  }
  return false;
}

function formatDeductionPart(part: string): string {
  const colonMatch = part.match(/[:：]/);
  if (colonMatch?.index === undefined) return part;
  const prefix = part.slice(0, colonMatch.index + 1);
  const rest = part.slice(colonMatch.index + 1).trim();
  if (rest.startsWith("[") && rest.endsWith("]")) {
    const inner = rest.slice(1, -1).trim();
    if (inner) return `${prefix} ${inner}`;
  }
  return part;
}

function renderChecklistFeedback(feedback: string) {
  const trimmed = feedback.trim();
  if (!trimmed.includes("|") && !trimmed.startsWith("✓") && !trimmed.startsWith("✗")) {
    return (
      <p className="text-[12px] leading-[1.5] text-[#575550]">{feedback}</p>
    );
  }

  const parts = trimmed
    .split("|")
    .map((part) => part.trim())
    .filter(
      (part) => Boolean(part) && !(part.startsWith("✗") && isEmptyDeductionPart(part))
    );

  if (parts.length === 0) return null;

  return (
    <div className="space-y-1.5 pt-0.5">
      {parts.map((part, idx) => {
        if (part.startsWith("✓")) {
          return (
            <p
              key={idx}
              className="rounded-md border border-[#A7F3D0]/75 bg-[#ECFDF5]/65 px-2.5 py-1.5 text-[12px] leading-[1.5] text-[#065F46]"
            >
              {part}
            </p>
          );
        }
        if (part.startsWith("✗")) {
          return (
            <p
              key={idx}
              className="rounded-md border border-[#FECACA]/80 bg-[#FEF2F2]/80 px-2.5 py-1.5 text-[12px] leading-[1.5] text-[#991B1B]"
            >
              {formatDeductionPart(part)}
            </p>
          );
        }
        return (
          <p
            key={idx}
            className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/70 px-2.5 py-1.5 text-[12px] leading-[1.5] text-[#575550]"
          >
            {part}
          </p>
        );
      })}
    </div>
  );
}

function CriterionBar({
  criterion,
  barColor,
}: {
  criterion: GradeCriterion;
  barColor: string;
}) {
  const pct = Math.round((criterion.score / criterion.maxScore) * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[13.5px] font-semibold text-[#141413]">
            {criterion.label}
          </span>
          <span className="font-kr ml-1.5 text-[12px] text-[#575550]">
            {criterion.labelKo}
          </span>
        </div>
        <div className="shrink-0 text-[13.5px] font-bold text-[#141413] tabular-nums">
          {criterion.score}
          <span className="font-medium text-[#8C8982]">
            {" "}
            / {criterion.maxScore}
          </span>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE7E0]">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {renderChecklistFeedback(criterion.feedback)}
    </div>
  );
}

export function GradeResultsSection({
  result,
  isTranslating = false,
  previousScore = null,
  isEssayEdited = false,
  onSelectNextSet,
  feedbackLanguage = "en",
  modelAnswerBreakdown,
  referenceModelAnswer,
}: GradeResultsSectionProps) {
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const levelProgress = getWritingLevelProgress(result.totalScore);
  const resolvedModelAnswer = resolveWritingModelAnswer(
    result.modelAnswer.text,
    referenceModelAnswer
  );

  const handleCopyModel = async () => {
    try {
      await navigator.clipboard.writeText(resolvedModelAnswer.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers / restricted contexts
      const textarea = document.createElement("textarea");
      textarea.value = resolvedModelAnswer.text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id="grade-results"
      aria-label="Grading results"
      className="animate-fade-in-up mt-8 scroll-mt-32 space-y-6 border-t border-[#E4E2DC] pt-8 md:scroll-mt-20"
    >
      {/* Section Heading */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#575550] uppercase">
            Evaluation Report
          </p>
          <h2 className="mt-0.5 text-[20px] font-bold tracking-[-0.02em] text-[#141413] sm:text-[22px]">
            Your Q53 Score Breakdown
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isTranslating && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-[12px] font-medium text-[#1D4ED8]"
            >
              <Loader2
                className="animate-spin-smooth h-3.5 w-3.5 shrink-0"
                strokeWidth={2.25}
              />
              Translating feedback...
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E2DC] bg-white px-3 py-1 text-[12px] font-medium text-[#575550] tabular-nums">
            Submitted length: {result.charCountAtSubmission} chars
          </span>
        </div>
      </div>

      {/* 1. Score Hero Card */}
      <div
        className={`space-y-6 transition-opacity duration-200 ${
          isTranslating ? "opacity-60" : ""
        }`}
      >
      <div className="space-y-3">
        {isEssayEdited && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[12.5px] leading-[1.45] font-medium text-[#92400E]"
          >
            <AlertCircle
              className="h-4 w-4 shrink-0 text-[#D97706]"
              strokeWidth={2}
            />
            <span>
              {
                "You've edited your essay since the last evaluation. Grade again to see your updated score."
              }
            </span>
          </div>
        )}

        {result.totalScore === 30 && (
          <div className="flex flex-col gap-3.5 rounded-2xl border border-[#2C2A26] bg-[#161513] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300"
                />
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-amber-300 uppercase tabular-nums">
                  FULL MARKS · 30/30
                </p>
              </div>
              <p className="font-display text-[21px] leading-[1.2] font-normal tracking-[-0.015em] text-white sm:text-[23px]">
                Flawless Q53 response.
              </p>
              <p className="text-xs leading-[1.5] text-white/65">
                Every figure verified, optimal length, consistent formal style.
              </p>
            </div>
            {onSelectNextSet && (
              <button
                type="button"
                onClick={onSelectNextSet}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-4 text-[12.5px] font-semibold whitespace-nowrap text-[#161513] transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Try Next Set</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 rounded-xl border border-[#E4E2DC] bg-white p-5 sm:p-6 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-8">
        {/* Left: Total Score + Estimated Level */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4E2DC] pb-5 lg:border-r lg:border-b-0 lg:pr-8 lg:pb-0">
          <div>
            <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#575550] uppercase">
              Estimated IBT Score
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-2">
              <span className="text-[48px] leading-none font-bold tracking-[-0.03em] text-[#141413] tabular-nums sm:text-[54px]">
                {result.totalScore}
              </span>
              <span className="text-[22px] font-semibold text-[#8C8982] tabular-nums">
                / {result.maxScore}
              </span>
              {renderScoreDelta(result.totalScore, previousScore)}
            </div>

            <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[13px] font-semibold text-[#059669]">
              <Award className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{result.estimatedLevel}</span>
            </div>

            <div className="mt-3.5 space-y-1.5 rounded-lg border border-[#E4E2DC] bg-[#F5F3EE]/70 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="font-semibold text-[#141413]">
                  {levelProgress.label}
                </span>
                <span className="shrink-0 font-mono font-medium text-[#575550] tabular-nums">
                  {levelProgress.progressText}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E2DC]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    levelProgress.reachedTop ? "bg-[#059669]" : "bg-[#1D4ED8]"
                  }`}
                  style={{ width: `${levelProgress.pct}%` }}
                />
              </div>
              <p className="text-[10.5px] text-[#8C8982] tabular-nums">
                Q53 benchmarks: L3 12 · L4 16 · L5 21 · L6 26
              </p>
            </div>
          </div>

          <p className="text-[13.5px] leading-[1.6] text-[#575550]">
            {result.summary}
          </p>
        </div>

        {/* Right: 3 Criteria Progress Bars */}
        <div className="flex flex-col justify-center gap-5">
          <CriterionBar
            criterion={result.criteria.taskCompletion}
            barColor="bg-[#1D4ED8]"
          />
          <CriterionBar
            criterion={result.criteria.structure}
            barColor="bg-[#059669]"
          />
          <CriterionBar
            criterion={result.criteria.naturalnessGrammar}
            barColor="bg-[#D97706]"
          />
        </div>
        </div>
      </div>

      {/* 2. Key Corrections (3 Diff Cards) */}
      {result.corrections.length > 0 && (
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[16px] font-bold tracking-[-0.01em] text-[#141413]">
            Key Corrections ({result.corrections.length})
          </h3>
          <p className="text-[12.5px] text-[#575550]">
            Original phrasing → Native TOPIK written standard
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          {result.corrections.map((item, idx) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#E4E2DC] bg-white p-4 sm:p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#F5F3EE] text-[11.5px] font-bold text-[#141413] ring-1 ring-[#E4E2DC] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-0.5 text-[11.5px] font-medium text-[#575550]">
                    {item.category}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#8C8982]">
                  High impact
                </span>
              </div>

              {/* Diff Comparison */}
              <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-3">
                <div className="flex-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5">
                  <span className="mb-1 block text-[10.5px] font-semibold tracking-[0.04em] text-[#DC2626] uppercase">
                    Original
                  </span>
                  <p className="font-kr text-[14.5px] leading-[1.6] font-medium text-[#991B1B] line-through decoration-[#DC2626]/70 decoration-2">
                    {item.original}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden shrink-0 items-center justify-center text-[#8C8982] md:flex"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </span>

                <div className="flex-1 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5">
                  <span className="mb-1 block text-[10.5px] font-semibold tracking-[0.04em] text-[#059669] uppercase">
                    Native Correction
                  </span>
                  <p className="font-kr text-[14.5px] leading-[1.6] font-semibold text-[#065F46]">
                    {item.corrected}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[13px] leading-[1.55] text-[#575550]">
                {item.explanation}
              </p>
            </article>
          ))}
        </div>
      </div>
      )}

      {/* 3. Model Answer Accordion */}
      <div className="overflow-hidden rounded-xl border border-emerald-200/80 border-l-4 border-l-emerald-600 bg-white shadow-[0_10px_30px_-20px_rgba(5,150,105,0.28)]">
        <button
          type="button"
          onClick={() => setIsModelOpen((prev) => !prev)}
          aria-expanded={isModelOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/40 px-4 py-4 text-left transition-colors hover:from-emerald-50/90 hover:to-amber-50/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-700 sm:px-5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
              <BookOpen className="h-4 w-4" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14.5px] font-bold tracking-[-0.01em] text-[#141413]">
                  Model Answer
                </p>
                <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-700 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-white uppercase">
                  LEVEL 6 BENCHMARK
                </span>
              </div>
              <p className="mt-0.5 text-[12px] text-[#575550] tabular-nums">
                {resolvedModelAnswer.charCount} chars incl. spaces · Formal written
                style (-ㄴ다/는다)
              </p>
            </div>
          </div>

          <ChevronDown
            className={`h-4 w-4 shrink-0 text-emerald-800 transition-transform duration-200 ${
              isModelOpen ? "rotate-180" : ""
            }`}
            strokeWidth={2}
          />
        </button>

        {isModelOpen && (
          <div className="border-t border-emerald-200/70 bg-[#FAF9F5] px-4 py-4 sm:px-5 sm:py-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold tabular-nums ${
                  resolvedModelAnswer.isOptimalRange
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-[#E4E2DC] bg-[#F5F3EE] text-[#575550]"
                }`}
              >
                {resolvedModelAnswer.isOptimalRange
                  ? `${resolvedModelAnswer.charCount} chars · Optimal range ✓`
                  : `${resolvedModelAnswer.charCount} chars`}
              </span>
              <button
                type="button"
                onClick={handleCopyModel}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#141413] transition-colors hover:border-emerald-300"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-[#059669]"
                      strokeWidth={2.5}
                    />
                    <span className="text-[#059669]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="h-3.5 w-3.5 text-[#575550]"
                      strokeWidth={2}
                    />
                    <span>Copy Answer</span>
                  </>
                )}
              </button>
            </div>

            <blockquote className="rounded-xl border border-emerald-200/80 border-l-[3px] border-l-emerald-600 bg-white px-5 py-4 sm:px-6 sm:py-5">
              <p className="font-kr text-[15.5px] leading-[1.9] text-[#141413]">
                {resolvedModelAnswer.text}
              </p>
            </blockquote>

            {modelAnswerBreakdown && (
              <ModelAnswerBreakdownGrid
                feedbackLanguage={feedbackLanguage}
                breakdown={modelAnswerBreakdown}
                actualModelText={resolvedModelAnswer.text}
                referenceModelText={referenceModelAnswer}
                mode="writing"
              />
            )}
          </div>
        )}
      </div>
      </div>

      {/* 4. Dark Ink Early-Bird Card (#141413) + Disclaimer */}
      <EarlyBirdCard idPrefix="writing-early-bird" />
    </section>
  );
}
