"use client";

import React, { useState } from "react";
import { ChevronDown, NotebookPen, Trash2 } from "lucide-react";

interface ScratchpadAccordionProps {
  notes: string;
  onChangeNotes: (value: string) => void;
  placeholder?: string;
}

const DEFAULT_PLACEHOLDER =
  "예) 도입: 한국독서연구소 조사 / 2021(28%) → 2023(44%) → 2025(63%)\n원인1: 모바일 기기·휴대 편의성 / 원인2: 구독 서비스·비용 절감\n전망: 오디오북+AI 요약 → 상승 전망";

export function ScratchpadAccordion({
  notes,
  onChangeNotes,
  placeholder = DEFAULT_PLACEHOLDER,
}: ScratchpadAccordionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const hasNotes = notes.trim().length > 0;

  return (
    <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAF9F6] sm:px-5"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E4E2DC] bg-[#F5F3EE] text-[#575550]">
            <NotebookPen className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[13.5px] font-semibold text-[#141413]">
              Exam Scratchpad{" "}
              <span className="font-kr font-medium text-[#575550]">(메모장)</span>
            </span>
            {hasNotes && (
              <span className="inline-flex shrink-0 items-center rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2 py-0.5 text-[10.5px] font-medium text-[#141413]">
                Saved
              </span>
            )}
          </div>
        </div>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#575550] transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          strokeWidth={2}
        />
      </button>

      {isOpen && (
        <div className="border-t border-[#E4E2DC] bg-[#F5F3EE] px-4 py-3.5 sm:px-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[12px] text-[#575550]">
              Draft outlines, numbers, or Korean connectors here. Not graded.
            </p>
            {hasNotes && (
              <button
                type="button"
                onClick={() => onChangeNotes("")}
                className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] font-medium text-[#575550] transition-colors hover:bg-white hover:text-[#DC2626]"
              >
                <Trash2 className="h-3 w-3" strokeWidth={2} />
                Clear notes
              </button>
            )}
          </div>
          <textarea
            value={notes}
            onChange={(e) => onChangeNotes(e.target.value)}
            placeholder={placeholder}
            rows={4}
            className="font-kr w-full resize-y rounded-lg border border-[#E4E2DC] bg-white px-3.5 py-2.5 text-[13.5px] leading-[1.7] text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:ring-2 focus:ring-[#141413]/10 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
