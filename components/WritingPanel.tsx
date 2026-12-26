"use client";

import React from "react";
import {
  AlertCircle,
  Loader2,
  Trash2,
  ArrowRight,
  PenLine,
} from "lucide-react";

interface WritingPanelProps {
  essay: string;
  onChangeEssay: (value: string) => void;
  onGrade: () => void;
  isGrading: boolean;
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
  isGrading,
  loadingStep,
  loadingSteps,
  minTarget,
  maxTarget,
}: WritingPanelProps) {
  const charCount = essay.length;
  const trimmedCount = essay.trim().length;
  const canSubmit = trimmedCount >= MIN_SUBMIT_CHARS && !isGrading;

  // Progress bar state
  const isEmpty = charCount === 0;
  const isUnder = charCount > 0 && charCount < minTarget;
  const isOptimal = charCount >= minTarget && charCount <= maxTarget;
  const isOver = charCount > maxTarget;

  const progressPct = Math.min(100, (charCount / SCALE_MAX) * 100);
  const minMarkerPct = (minTarget / SCALE_MAX) * 100;
  const maxMarkerPct = (maxTarget / SCALE_MAX) * 100;

  let barColorClass = "bg-[#D1D5DB]";
  let badgeClass = "border-[#E5E7EB] bg-[#F8F9FB] text-[#6B7280]";
  let counterColorClass = "text-[#111827]";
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
      className="flex h-full flex-col rounded-xl border border-[#E5E7EB] bg-white"
    >
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <PenLine className="h-4 w-4 text-[#1D4ED8]" strokeWidth={2} />
          <h2 className="text-[13.5px] font-semibold text-[#111827]">
            Your Response
          </h2>
          <span className="hidden rounded border border-[#E5E7EB] bg-[#F8F9FB] px-1.5 py-0.5 text-[11px] font-medium text-[#6B7280] sm:inline-flex">
            No title
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] text-[#6B7280]">
            Include spaces (공백 포함)
          </span>
          {!isEmpty && !isGrading && (
            <button
              type="button"
              onClick={() => onChangeEssay("")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-medium text-[#6B7280] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626]"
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
        <label htmlFor="q53-essay-input" className="sr-only">
          Write your TOPIK Question 53 Korean essay response here
        </label>
        <textarea
          id="q53-essay-input"
          value={essay}
          onChange={(e) => onChangeEssay(e.target.value)}
          disabled={isGrading}
          spellCheck={false}
          placeholder="여기에 답안을 작성하세요. (제목은 쓰지 마세요.)&#10;&#10;예) 한국독서연구소에서 최근 5년간 한국 20대의 전자책 이용률 변화를 조사하였다. 그 결과에 따르면 2021년 28%였던 이용률은..."
          className="font-kr min-h-[310px] w-full flex-1 resize-y rounded-lg border border-[#E5E7EB] bg-[#F8F9FB]/50 p-4 text-[16px] leading-[1.9] text-[#111827] transition-colors placeholder:text-[#9CA3AF] focus:border-[#1D4ED8] focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70 lg:min-h-[365px]"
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
              <span className="text-[13px] font-medium text-[#6B7280] tabular-nums">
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
          <div className="relative h-2 w-full overflow-visible rounded-full bg-[#F3F4F6]">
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
              className="absolute -top-0.5 h-3 w-[1.5px] bg-[#9CA3AF]"
              style={{ left: `${minMarkerPct}%` }}
            />
            <div
              aria-hidden="true"
              className="absolute -top-0.5 h-3 w-[1.5px] bg-[#9CA3AF]"
              style={{ left: `${maxMarkerPct}%` }}
            />
          </div>

          <div className="relative h-4 text-[10.5px] font-medium text-[#9CA3AF] tabular-nums">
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
      <div className="border-t border-[#E5E7EB] bg-[#F8F9FB]/60 px-4 py-3.5 sm:px-5">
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
            <button
              type="button"
              onClick={onGrade}
              disabled={!canSubmit}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF]"
            >
              <span>Grade My Essay (Free)</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>

            <div className="flex items-center justify-between text-[11.5px] text-[#6B7280]">
              {trimmedCount < MIN_SUBMIT_CHARS ? (
                <span className="tabular-nums">
                  Write at least {MIN_SUBMIT_CHARS} characters to unlock grading (
                  {MIN_SUBMIT_CHARS - trimmedCount} left)
                </span>
              ) : (
                <span className="text-[#059669]">
                  Ready to evaluate · AI IBT report
                </span>
              )}
              <span className="hidden text-[#9CA3AF] sm:inline">
                AI practice scoring
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
