"use client";

import React, { useState } from "react";
import {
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

interface GradeResultsSectionProps {
  result: GradeResult;
  isTranslating?: boolean;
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

      <p className="text-[12px] leading-[1.5] text-[#575550]">
        {criterion.feedback}
      </p>
    </div>
  );
}

export function GradeResultsSection({
  result,
  isTranslating = false,
}: GradeResultsSectionProps) {
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyModel = async () => {
    try {
      await navigator.clipboard.writeText(result.modelAnswer.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers / restricted contexts
      const textarea = document.createElement("textarea");
      textarea.value = result.modelAnswer.text;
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
      className="animate-fade-in-up mt-8 scroll-mt-20 space-y-6 border-t border-[#E4E2DC] pt-8"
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
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-[#E4E2DC] bg-white p-5 sm:p-6 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-8">
        {/* Left: Total Score + Estimated Level */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4E2DC] pb-5 lg:border-r lg:border-b-0 lg:pr-8 lg:pb-0">
          <div>
            <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#575550] uppercase">
              Estimated IBT Score
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-[48px] leading-none font-bold tracking-[-0.03em] text-[#141413] tabular-nums sm:text-[54px]">
                {result.totalScore}
              </span>
              <span className="text-[22px] font-semibold text-[#8C8982] tabular-nums">
                / {result.maxScore}
              </span>
            </div>

            <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[13px] font-semibold text-[#059669]">
              <Award className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{result.estimatedLevel}</span>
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

      {/* 2. Key Corrections (3 Diff Cards) */}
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

      {/* 3. Model Answer Accordion */}
      <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white">
        <button
          type="button"
          onClick={() => setIsModelOpen((prev) => !prev)}
          aria-expanded={isModelOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-[#FAF9F6] sm:px-5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E2DC] bg-[#F5F3EE] text-[#141413]">
              <BookOpen className="h-4 w-4" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-semibold text-[#141413]">
                Model Answer (Level 6 Reference)
              </p>
              <p className="text-[12px] text-[#575550] tabular-nums">
                {result.modelAnswer.charCount} chars incl. spaces · Formal written
                style (-ㄴ다/는다)
              </p>
            </div>
          </div>

          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#575550] transition-transform duration-200 ${
              isModelOpen ? "rotate-180" : ""
            }`}
            strokeWidth={2}
          />
        </button>

        {isModelOpen && (
          <div className="border-t border-[#E4E2DC] bg-[#F5F3EE] px-4 py-4 sm:px-5 sm:py-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#059669] tabular-nums">
                {result.modelAnswer.charCount} chars · Optimal range ✓
              </span>
              <button
                type="button"
                onClick={handleCopyModel}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#141413] transition-colors hover:border-[#141413]/40"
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

            <div className="rounded-lg border border-[#E4E2DC] bg-white p-4 sm:p-5">
              <p className="font-kr text-[15.5px] leading-[1.95] text-[#141413]">
                {result.modelAnswer.text}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 4. Dark Ink Early-Bird Card (#141413) + Disclaimer */}
      <EarlyBirdCard idPrefix="writing-early-bird" />
    </section>
  );
}
