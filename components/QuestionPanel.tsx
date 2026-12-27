"use client";

import React from "react";
import { Building2, TrendingUp } from "lucide-react";
import type { ChartDataPoint, QuestionData } from "@/types/grade";
import { EbookUsageChart } from "@/components/EbookUsageChart";
import { ScratchpadAccordion } from "@/components/ScratchpadAccordion";

type FlexibleQuestionData = Omit<QuestionData, "chartData"> & {
  chartData: (ChartDataPoint & { category?: string })[];
};

interface QuestionPanelProps {
  question: FlexibleQuestionData;
  notes: string;
  onChangeNotes: (value: string) => void;
  setOptions?: ReadonlyArray<{ id: string; label: string }>;
  selectedSetId?: string;
  onSelectSet?: (id: string) => void;
}

export function QuestionPanel({
  question,
  notes,
  onChangeNotes,
  setOptions,
  selectedSetId,
  onSelectSet,
}: QuestionPanelProps) {
  const isComparison = question.chartData.some((p) => Boolean(p.category));

  return (
    <section
      aria-label="Exam question prompt"
      className="flex flex-col gap-4"
    >
      <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white">
        {/* Compact 3-Set Selector Tabs */}
        {setOptions && onSelectSet && (
          <div
            role="tablist"
            aria-label="Writing practice sets"
            className="flex flex-wrap items-center gap-1.5 border-b border-[#E4E2DC] bg-[#F5F3EE]/70 px-3.5 py-2.5 sm:px-5"
          >
            {setOptions.map((option) => {
              const active = option.id === selectedSetId;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectSet(option.id)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] ${
                    active
                      ? "bg-[#141413] text-white shadow-xs"
                      : "border border-[#E4E2DC] bg-white text-[#575550] hover:border-[#141413]/35 hover:text-[#141413]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Card Top Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E2DC] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-[#141413] px-2 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-white tabular-nums">
              QUESTION {question.questionNumber}
            </span>
            <span className="text-[12.5px] font-medium text-[#575550] tabular-nums">
              {question.points} Points · {question.minChars}–{question.maxChars} Chars
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-0.5 text-[11px] font-medium text-[#575550]">
            <TrendingUp className="h-3 w-3 text-[#1D4ED8]" strokeWidth={2} />
            Data Report
          </span>
        </div>

        {/* Prompt Instruction */}
        <div className="px-4 pt-4 pb-3 sm:px-5 sm:pt-5">
          <p className="font-kr text-[15px] leading-[1.68] font-medium text-[#141413] sm:text-[15.5px]">
            <span className="mr-1.5 font-semibold text-[#1D4ED8] tabular-nums">
              [{question.questionNumber}]
            </span>
            {question.instructionKo}
          </p>
          <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[#575550]">
            {question.instructionEn}
          </p>
        </div>

        {/* Bordered Official Exam Stimulus Box */}
        <div className="px-4 pb-5 sm:px-5">
          <div className="overflow-hidden rounded-lg border border-[#D5D2C9] bg-white">
            {/* Stimulus Header */}
            <div className="flex flex-col gap-1.5 border-b border-[#E4E2DC] bg-[#F5F3EE] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-kr text-[14.5px] leading-snug font-bold text-[#141413] sm:text-[15px]">
                {question.titleKo}
              </h2>
              <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded border border-[#E4E2DC] bg-white px-2 py-0.5 text-[11.5px] font-medium text-[#575550]">
                <Building2 className="h-3 w-3 text-[#575550]" strokeWidth={2} />
                <span className="font-kr">조사기관: {question.source}</span>
              </span>
            </div>

            {/* Responsive SVG Bar Chart */}
            <EbookUsageChart
              data={question.chartData}
              unit={question.metricUnit}
              changeSummary={question.changeSummary}
              titleKo={question.titleKo}
            />

            {/* Causes & Outlook Structured Exam Table */}
            <div className="border-t border-[#E4E2DC]">
              {/* Causes Row */}
              <div className="grid grid-cols-1 border-b border-[#E4E2DC] sm:grid-cols-[116px_1fr]">
                <div className="flex items-center bg-[#F5F3EE] px-4 py-2 text-[12.5px] font-semibold text-[#141413] sm:border-r sm:border-[#E4E2DC] sm:py-3.5">
                  <span className="font-kr">
                    {isComparison ? "변화 원인" : "증가 원인"}
                  </span>
                </div>
                <ul className="font-kr space-y-1.5 px-4 py-3 text-[13.5px] leading-[1.6] text-[#141413] sm:py-3.5">
                  {question.causes.map((cause, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8]"
                      />
                      <span>{cause}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Outlook Row */}
              <div className="grid grid-cols-1 sm:grid-cols-[116px_1fr]">
                <div className="flex items-center bg-[#F5F3EE] px-4 py-2 text-[12.5px] font-semibold text-[#141413] sm:border-r sm:border-[#E4E2DC] sm:py-3.5">
                  <span className="font-kr">향후 전망</span>
                </div>
                <div className="font-kr flex items-start gap-2 px-4 py-3 text-[13.5px] leading-[1.6] text-[#141413] sm:py-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#059669]"
                  />
                  <span>{question.outlook}</span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-[11.5px] text-[#575550]">
            Topic: {question.titleEn}
          </p>
        </div>
      </div>

      {/* Collapsible Exam Scratchpad */}
      <ScratchpadAccordion notes={notes} onChangeNotes={onChangeNotes} />
    </section>
  );
}
