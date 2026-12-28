"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  Loader2,
  Trash2,
  ArrowRight,
  PenLine,
} from "lucide-react";

interface WritingPanelProps {
  essay: string;
  onChangeEssay: (value: string) => void;
  onGrade: () => void;
  gradeError?: string;
  isGrading: boolean;
  submitHint: string;
  loadingStep: number;
  loadingSteps: readonly string[];
  minTarget: number;
  maxTarget: number;
}

const SCALE_MAX = 350;
const MIN_SUBMIT_CHARS = 50;

export function WritingPanel({
  essay,
  onChangeEssay,
  onGrade,
  gradeError,
  isGrading,
  submitHint,
  loadingStep,
  loadingSteps,
  minTarget,
  maxTarget,
}: WritingPanelProps) {
  const [showGuide, setShowGuide] = useState(false);
  const hasRawText = essay.length > 0;
  const charCount = essay.trim().length;
  const canSubmit = charCount >= MIN_SUBMIT_CHARS && !isGrading && !submitHint;

  // Progress bar state (matches server scoring: leading/trailing whitespace trimmed)
  const isUnder = charCount > 0 && charCount < minTarget;
  const isOptimal = charCount >= minTarget && charCount <= maxTarget;
  const isOver = charCount > maxTarget;

  const progressPct = Math.min(100, (charCount / SCALE_MAX) * 100);
  const minMarkerPct = (minTarget / SCALE_MAX) * 100;
  const maxMarkerPct = (maxTarget / SCALE_MAX) * 100;

  let barColorClass = "bg-[#D5D2C9]";
  let badgeClass = "border-[#E4E2DC] bg-[#F5F3EE] text-[#575550]";
  let counterColorClass = "text-[#141413]";
  let statusText = `Target: ${minTarget}–${maxTarget} chars`;

  if (isUnder) {
    barColorClass = "bg-[#F59E0B]";
    badgeClass = "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]";
    counterColorClass = "text-[#B45309]";
    statusText = `${minTarget - charCount} more to reach optimal range`;
  } else if (isOptimal) {
    barColorClass = "bg-[#059669]";
    badgeClass = "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]";
    counterColorClass = "text-[#059669]";
    statusText = "Optimal IBT range ✓";
  } else if (isOver) {
    barColorClass = "bg-[#DC2626]";
    badgeClass = "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]";
    counterColorClass = "text-[#DC2626]";
    statusText = `${charCount - maxTarget} chars over limit`;
  }

  return (
    <section
      aria-label="Answer writing panel"
      className="flex h-full flex-col rounded-xl border border-[#E4E2DC] bg-white"
    >
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E2DC] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <PenLine className="h-4 w-4 text-[#141413]" strokeWidth={2} />
          <h2 className="text-[13.5px] font-semibold text-[#141413]">
            Your Response
          </h2>
          <span className="hidden rounded border border-[#E4E2DC] bg-[#F5F3EE] px-1.5 py-0.5 text-[11px] font-medium text-[#575550] sm:inline-flex">
            No title
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] text-[#575550]">
            Include spaces (공백 포함)
          </span>
          {hasRawText && !isGrading && (
            <button
              type="button"
              onClick={() => onChangeEssay("")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-medium text-[#575550] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626]"
              aria-label="Clear essay"
            >
              <Trash2 className="h-3 w-3" strokeWidth={2} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Textarea */}
      <div className="flex flex-1 flex-col px-4 pt-4 pb-3 sm:px-5">
        {/* Optional Q53 4-Step Guide Toggle */}
        <div className="mb-3">
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            aria-expanded={showGuide}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-[#F5F3EE]/80 px-2.5 py-1.5 text-[12px] font-medium text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-[#F5F3EE] focus-visible:outline-2 focus-visible:outline-[#141413]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" strokeWidth={2} />
            <span>
              {showGuide ? "Hide Q53 4-Step Guide" : "Show Q53 4-Step Guide"}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#575550] transition-transform duration-200 ${
                showGuide ? "rotate-180" : ""
              }`}
              strokeWidth={2}
            />
          </button>

          {showGuide && (
            <div className="mt-2 space-y-2 rounded-lg border border-[#E4E2DC] bg-[#F5F3EE]/70 p-3 text-[12px] leading-[1.6] text-[#141413]">
              <ol className="space-y-1.5">
                <li className="font-kr">
                  <span className="font-semibold text-[#141413]">
                    1. 도입 (Intro):
                  </span>{" "}
                  <span className="text-[#575550]">
                    [조사기관]에서 [대상]의 [주제] 변화를 조사하였다.
                  </span>
                </li>
                <li className="font-kr">
                  <span className="font-semibold text-[#141413]">
                    2. 수치 변화 (Figures):
                  </span>{" "}
                  <span className="text-[#575550]">
                    그 결과 [연도]년 [수치]였던 ~은/는 [연도]년 [수치](으)로 크게
                    증가하였다 / 감소하였다.
                  </span>
                </li>
                <li className="font-kr">
                  <span className="font-semibold text-[#141413]">
                    3. 원인 (Causes):
                  </span>{" "}
                  <span className="text-[#575550]">
                    이러한 변화의 원인은 크게 두 가지이다. 첫째, ~기 때문이다.
                    둘째, ~기 때문이다.
                  </span>
                </li>
                <li className="font-kr">
                  <span className="font-semibold text-[#141413]">
                    4. 전망 (Outlook):
                  </span>{" "}
                  <span className="text-[#575550]">
                    앞으로 ~되면서 ~은/는 지속적으로 상승할 / 하락할 전망이다.
                  </span>
                </li>
              </ol>
              <p className="border-t border-[#E4E2DC] pt-1.5 text-[11px] text-[#575550]">
                Use objective written endings (-ㄴ다/는다/이다) and avoid
                conversational -아요/어요.
              </p>
            </div>
          )}
        </div>

        <label htmlFor="q53-essay-input" className="sr-only">
          Write your TOPIK Question 53 Korean essay response here
        </label>
        <textarea
          id="q53-essay-input"
          value={essay}
          onChange={(e) => onChangeEssay(e.target.value)}
          disabled={isGrading}
          spellCheck={false}
          placeholder="Write your 200–300 character summary here (no title)...&#10;여기에 200~300자 요약 글을 작성하세요. (제목은 쓰지 마세요.)"
          className="font-kr min-h-[310px] w-full flex-1 resize-y rounded-lg border border-[#E4E2DC] bg-[#F5F3EE]/60 p-4 text-[16px] leading-[1.9] text-[#141413] transition-colors placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:ring-2 focus:ring-[#141413]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70 lg:min-h-[365px]"
        />

        {/* Character Counter & Threshold Progress Bar */}
        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-[18px] font-bold tracking-tight tabular-nums ${counterColorClass}`}
              >
                {charCount}
              </span>
              <span className="text-[13px] font-medium text-[#575550] tabular-nums">
                / {maxTarget} chars
              </span>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold transition-colors ${badgeClass}`}
            >
              {isOver && (
                <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={2.25} />
              )}
              {statusText}
            </span>
          </div>

          {/* Track with visible 200–300 optimal band */}
          <div className="relative h-2 w-full overflow-visible rounded-full bg-[#EAE7E0]">
            {/* Subtle shaded optimal target zone (200–300) */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 rounded-sm bg-[#D1FAE5]/70"
              style={{
                left: `${minMarkerPct}%`,
                width: `${maxMarkerPct - minMarkerPct}%`,
              }}
            />
            {/* Fill bar */}
            <div
              className={`relative h-full rounded-full transition-all duration-200 ease-out ${barColorClass}`}
              style={{ width: `${progressPct}%` }}
            />
            {/* 200 and 300 tick markers */}
            <div
              aria-hidden="true"
              className="absolute -top-0.5 h-3 w-[1.5px] bg-[#8C8982]"
              style={{ left: `${minMarkerPct}%` }}
            />
            <div
              aria-hidden="true"
              className="absolute -top-0.5 h-3 w-[1.5px] bg-[#8C8982]"
              style={{ left: `${maxMarkerPct}%` }}
            />
          </div>

          <div className="relative h-4 text-[10.5px] font-medium text-[#8C8982] tabular-nums">
            <span className="absolute left-0">0</span>
            <span
              className="absolute -translate-x-1/2"
              style={{ left: `${minMarkerPct}%` }}
            >
              {minTarget}
            </span>
            <span
              className="absolute -translate-x-1/2"
              style={{ left: `${maxMarkerPct}%` }}
            >
              {maxTarget}
            </span>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="border-t border-[#E4E2DC] bg-[#F5F3EE]/60 px-4 py-3.5 sm:px-5">
        {isGrading ? (
          <div
            className="flex flex-col gap-2.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <Loader2
                  className="animate-spin-smooth h-4 w-4 shrink-0 text-[#1D4ED8]"
                  strokeWidth={2.25}
                />
                <span className="truncate text-[13px] font-semibold text-[#1E3A8A]">
                  {loadingSteps[loadingStep] ?? loadingSteps[0]}
                </span>
              </div>
              <span className="shrink-0 text-[11.5px] font-semibold text-[#1D4ED8] tabular-nums">
                Step {loadingStep + 1}/{loadingSteps.length}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {loadingSteps.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 rounded-full transition-colors duration-300 ${
                    idx <= loadingStep ? "bg-[#1D4ED8]" : "bg-[#BFDBFE]"
                  }`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {gradeError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[12.5px] leading-[1.5] text-[#991B1B]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]"
                  strokeWidth={2}
                />
                <span>{gradeError}</span>
              </div>
            )}
            <button
              type="button"
              onClick={onGrade}
              disabled={!canSubmit}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141413] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:bg-[#E4E2DC] disabled:text-[#8C8982]"
            >
              <span>Grade My Essay (Free)</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>

            <div className="flex items-center justify-between text-[11.5px] text-[#575550]">
              {charCount < MIN_SUBMIT_CHARS ? (
                <span className="tabular-nums">
                  Write at least {MIN_SUBMIT_CHARS} characters to unlock grading (
                  {MIN_SUBMIT_CHARS - charCount} left)
                </span>
              ) : (
                <span className="text-[#059669]">
                  {submitHint || "Ready to evaluate · AI IBT report"}
                </span>
              )}
              <span className="hidden text-[#8C8982] sm:inline">
                AI practice scoring
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
