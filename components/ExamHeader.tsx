"use client";

import React from "react";
import Link from "next/link";
import {
  Clock,
  FileText,
  Headphones,
  Mic,
  Pause,
  PenLine,
  Play,
  RotateCcw,
} from "lucide-react";

export type SimulatorMode = "speaking" | "writing";

interface ExamHeaderProps {
  activeMode: SimulatorMode;
  onChangeMode: (mode: SimulatorMode) => void;
  secondsLeft: number;
  isRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onTrySampleWriting: () => void;
  onTrySampleSpeaking: () => void;
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ExamHeader({
  activeMode,
  onChangeMode,
  secondsLeft,
  isRunning,
  onToggleTimer,
  onResetTimer,
  onTrySampleWriting,
  onTrySampleSpeaking,
}: ExamHeaderProps) {
  const isUrgent = secondsLeft > 0 && secondsLeft < 180;
  const isExpired = secondsLeft === 0;

  return (
    <header className="sticky top-0 z-40 h-14 w-full border-b border-[#E4E2DC] bg-[#F5F3EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
        {/* Left: Logo */}
        <Link
          href="/"
          aria-label="MARU. Home"
          className="flex min-w-0 shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413]"
        >
          <span className="font-brand text-[19px] font-extrabold tracking-[-0.03em] text-[#141413] sm:text-[20px]">
            MARU.
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[#E4E2DC] lg:inline-block"
          />
          <span className="hidden truncate text-[11.5px] font-medium text-[#575550] lg:inline-block">
            TOPIK Speaking &amp; IBT AI
          </span>
        </Link>

        {/* Center (md+): Segmented Mode Switcher */}
        <nav
          aria-label="Exam mode switcher"
          className="hidden items-center rounded-lg border border-[#E4E2DC] bg-[#EAE7E0] p-0.5 md:flex"
        >
          <button
            type="button"
            onClick={() => onChangeMode("speaking")}
            aria-pressed={activeMode === "speaking"}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[12.5px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#141413] ${
              activeMode === "speaking"
                ? "bg-white text-[#141413] shadow-xs"
                : "text-[#575550] hover:text-[#141413]"
            }`}
          >
            <Mic
              className={`h-3.5 w-3.5 ${
                activeMode === "speaking" ? "text-[#1D4ED8]" : "text-[#575550]"
              }`}
              strokeWidth={2}
            />
            <span>Speaking (AI Voice)</span>
            <span className="rounded bg-[#141413] px-1.5 py-0.5 text-[9.5px] leading-none font-bold tracking-[0.03em] text-white uppercase">
              NEW
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeMode("writing")}
            aria-pressed={activeMode === "writing"}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[12.5px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#141413] ${
              activeMode === "writing"
                ? "bg-white text-[#141413] shadow-xs"
                : "text-[#575550] hover:text-[#141413]"
            }`}
          >
            <PenLine
              className={`h-3.5 w-3.5 ${
                activeMode === "writing" ? "text-[#141413]" : "text-[#575550]"
              }`}
              strokeWidth={2}
            />
            <span>Writing (IBT Q53)</span>
          </button>
        </nav>

        {/* Right: Mode-specific controls */}
        <div className="flex shrink-0 items-center gap-2">
          {activeMode === "writing" && (
            <div
              className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 transition-colors sm:gap-1.5 sm:px-2.5 ${
                isUrgent || isExpired
                  ? "border-[#FECACA] bg-[#FEF2F2]"
                  : "border-[#E4E2DC] bg-white"
              }`}
              role="timer"
              aria-live="off"
              aria-label="Writing countdown timer"
            >
              <Clock
                className={`hidden h-3.5 w-3.5 lg:block ${
                  isUrgent || isExpired ? "text-[#DC2626]" : "text-[#575550]"
                }`}
                strokeWidth={2}
              />
              <span
                className={`font-mono text-[12.5px] font-semibold tabular-nums tracking-tight sm:text-[13.5px] ${
                  isUrgent || isExpired ? "text-[#DC2626]" : "text-[#141413]"
                }`}
              >
                {formatTime(secondsLeft)}
              </span>
              <div className="ml-0.5 flex items-center gap-0.5 border-l border-[#E4E2DC] pl-1">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  disabled={isExpired}
                  aria-label={isRunning ? "Pause timer" : "Resume timer"}
                  title={isRunning ? "Pause timer" : "Resume timer"}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#575550] transition-colors hover:bg-[#F5F3EE] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isRunning ? (
                    <Pause className="h-3 w-3" strokeWidth={2} />
                  ) : (
                    <Play className="h-3 w-3" strokeWidth={2} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onResetTimer}
                  aria-label="Reset timer to 20:00"
                  title="Reset timer"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#575550] transition-colors hover:bg-[#F5F3EE] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-[#141413]"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}

          {activeMode === "speaking" ? (
            <button
              type="button"
              onClick={onTrySampleSpeaking}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-2.5 text-[12px] font-medium text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] sm:px-3 sm:text-[13px]"
            >
              <Headphones className="h-3.5 w-3.5 text-[#575550]" strokeWidth={2} />
              <span className="hidden lg:inline">Try Sample Speaking</span>
              <span className="lg:hidden">Sample</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onTrySampleWriting}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-2.5 text-[12px] font-medium text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] sm:px-3 sm:text-[13px]"
            >
              <FileText className="h-3.5 w-3.5 text-[#575550]" strokeWidth={2} />
              <span className="hidden lg:inline">Try Sample Essay</span>
              <span className="lg:hidden">Sample</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
