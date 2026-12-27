"use client";

import React from "react";
import {
  CheckCircle2,
  Compass,
  GitBranch,
  Sparkles,
} from "lucide-react";
import {
  breakdownLabels,
  resolveModelAnswerBreakdown,
  type ModelAnswerBreakdown,
} from "@/lib/modelAnswerBreakdown";
import type { FeedbackLanguage } from "@/lib/grading";

interface ModelAnswerBreakdownGridProps {
  feedbackLanguage: FeedbackLanguage;
  breakdown: ModelAnswerBreakdown;
  actualModelText: string;
  referenceModelText?: string;
  mode: "speaking" | "writing";
}

export function ModelAnswerBreakdownGrid({
  feedbackLanguage,
  breakdown,
  actualModelText,
  referenceModelText,
  mode,
}: ModelAnswerBreakdownGridProps) {
  const labels = breakdownLabels[feedbackLanguage];
  const resolved = resolveModelAnswerBreakdown(
    breakdown,
    actualModelText,
    mode,
    referenceModelText,
    feedbackLanguage
  );

  return (
    <div className="mt-4 space-y-3 border-t border-emerald-200/70 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
          <h4 className="text-[13.5px] font-bold tracking-[-0.01em] text-[#141413]">
            {labels.heading}
          </h4>
        </div>
        <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-emerald-800 uppercase">
          {labels.analysis}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* 1. Discourse Structure */}
        <div className="flex flex-col gap-2.5 rounded-xl border border-emerald-200/70 bg-white p-3.5 sm:p-4">
          <div className="flex items-center gap-2">
            <GitBranch
              className="h-3.5 w-3.5 shrink-0 text-emerald-700"
              strokeWidth={2.2}
            />
            <p className="text-[12.5px] font-semibold text-[#141413]">
              {labels.structure}{" "}
              <span className="font-kr font-medium text-[#575550]">
                논리 구조
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 text-[11px] font-medium text-[#575550]">
            {resolved.structure.flow.map((step, idx) => (
              <React.Fragment key={step}>
                <span className="rounded bg-[#F5F3EE] px-1.5 py-0.5 text-[#141413]">
                  {step}
                </span>
                {idx < resolved.structure.flow.length - 1 && (
                  <span aria-hidden="true" className="text-[#8C8982]">
                    →
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <p className="text-[12px] leading-[1.55] text-[#575550]">
            {resolved.structure.summary}
          </p>

          <div className="mt-auto flex flex-wrap gap-1.5 pt-0.5">
            {resolved.structure.connectors.map((connector) => (
              <span
                key={connector}
                className="font-kr inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-800"
              >
                {connector}
              </span>
            ))}
          </div>
        </div>

        {/* 2. Level 5–6 Vocabulary & Expressions */}
        <div className="flex flex-col gap-2.5 rounded-xl border border-emerald-200/70 bg-white p-3.5 sm:p-4">
          <div className="flex items-start gap-2">
            <Sparkles
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700"
              strokeWidth={2.2}
            />
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-[#141413]">
                {resolved.isDynamic ? labels.recommended : labels.expressions}{" "}
                <span className="font-kr font-medium text-[#575550]">
                  {resolved.isDynamic ? "주제별 추천 표현" : "고급 표현"}
                </span>
              </p>
              {resolved.isDynamic && (
                <p className="mt-1 text-[11.5px] leading-[1.45] text-[#575550]">
                  {labels.note}
                </p>
              )}
            </div>
          </div>

          <ul className="space-y-2">
            {resolved.expressions.map((expr) => (
              <li
                key={expr.phraseKo}
                className="rounded-lg border border-[#E4E2DC]/80 bg-[#FAF9F5] px-2.5 py-2"
              >
                <p className="font-kr text-[12.5px] leading-[1.45] font-semibold text-[#141413]">
                  {expr.phraseKo}
                </p>
                <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#575550]">
                  {expr.meaning}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Formal Register Consistency */}
        <div className="flex flex-col gap-2.5 rounded-xl border border-emerald-200/70 bg-white p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                strokeWidth={2.2}
              />
              <p className="text-[12.5px] font-semibold text-[#141413]">
                {labels.register}{" "}
                <span className="font-kr font-medium text-[#575550]">
                  격식체 일관성
                </span>
              </p>
            </div>
            <span className="font-kr rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-amber-900">
              {resolved.register.badge}
            </span>
          </div>

          <p className="text-[12px] leading-[1.55] text-[#575550]">
            {resolved.register.summary}
          </p>

          <div className="mt-auto flex flex-wrap gap-1.5 pt-0.5">
            {resolved.register.endings.map((ending) => (
              <span
                key={ending}
                className="font-kr inline-flex items-center rounded-md border border-[#E4E2DC] bg-[#F5F3EE] px-2 py-0.5 text-[11.5px] font-medium text-[#141413]"
              >
                …{ending}
              </span>
            ))}
          </div>
        </div>

        {/* 4. Exam Delivery / Strategy Tip */}
        <div className="flex flex-col gap-2 rounded-xl border border-amber-200/70 bg-amber-50/40 p-3.5 sm:p-4">
          <div className="flex items-center gap-2">
            <Compass
              className="h-3.5 w-3.5 shrink-0 text-amber-700"
              strokeWidth={2.2}
            />
            <p className="text-[12.5px] font-semibold text-[#141413]">
              {labels.strategy}{" "}
              <span className="font-kr font-medium text-[#575550]">
                실전 팁
              </span>
            </p>
          </div>

          <p className="text-[13px] leading-[1.4] font-semibold text-amber-950">
            {resolved.strategyTip.title}
          </p>

          <p className="text-[12px] leading-[1.6] text-[#575550]">
            {resolved.strategyTip.summary}
          </p>
        </div>
      </div>
    </div>
  );
}
