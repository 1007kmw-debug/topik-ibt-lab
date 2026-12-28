"use client";

import React from "react";
import { Lock } from "lucide-react";

interface LockedPreviewOverlayProps {
  badgeLabel: string;
  title: string;
  onReserveClick: () => void;
  onBackToFree?: () => void;
}

export function LockedPreviewOverlay({
  badgeLabel,
  title,
  onReserveClick,
  onBackToFree,
}: LockedPreviewOverlayProps) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-[#F5F3EE]/30 p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#D9A760]/35 bg-gradient-to-br from-[#1B1A18] via-[#141413] to-[#211C16] p-6 text-center text-[#F5F3EE] shadow-[0_24px_60px_-20px_rgba(20,20,19,0.65)] sm:p-7">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#D9A760]/40 bg-[#D9A760]/15">
          <Lock className="h-4 w-4 text-[#E8C58E]" strokeWidth={2.1} aria-hidden="true" />
        </div>

        <span className="mt-4 inline-flex items-center rounded-full border border-[#D9A760]/30 bg-[#D9A760]/15 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-[0.12em] text-[#E8C58E] uppercase">
          {badgeLabel}
        </span>

        <h3 className="mt-3.5 font-display text-[26px] leading-[1.15] font-normal tracking-[-0.02em] text-[#F5F3EE] sm:text-[30px]">
          {title}
        </h3>

        <p className="mx-auto mt-2.5 max-w-sm text-[13.5px] leading-[1.6] text-[#D6D3CB] sm:text-[14px]">
          Unlock Set 3–10, Q54 (50 pts) &amp; Speaking Tasks 1–6 with the $29
          Early-Bird Pass
        </p>

        <div className="mt-5 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={onReserveClick}
            className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#F5F3EE] px-6 text-[13.5px] font-semibold whitespace-nowrap text-[#141413] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-auto"
          >
            <span>Reserve $29 Early-Bird Pass</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              →
            </span>
          </button>

          {onBackToFree && (
            <button
              type="button"
              onClick={onBackToFree}
              className="cursor-pointer text-[12px] font-medium text-[#A8A49C] underline-offset-2 transition-colors hover:text-[#F5F3EE] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C58E]"
            >
              ← Back to Free Set 1
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
