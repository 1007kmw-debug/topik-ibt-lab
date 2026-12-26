"use client";

import React from "react";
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
    <header className="sticky top-0 z-40 h-14 w-full border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
        {/* Left: Logo */}
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1D4ED8] text-white"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="2" y="2" width="5" height="12" rx="1" fill="currentColor" />
              <rect
                x="9"
                y="2"
                width="5"
                height="5"
                rx="1"
                fill="currentColor"
                fillOpacity="0.8"
              />
              <rect
                x="9"
                y="9"
                width="5"
                height="5"
                rx="1"
                fill="currentColor"
                fillOpacity="0.55"
              />
            </svg>
          </span>
          <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-[#111827] sm:text-[15px]">
            TOPIK IBT Lab
          </span>
        </div>

        {/* Center (md+): Segmented Mode Switcher */}
        <nav
          aria-label="Exam mode switcher"
          className="hidden items-center rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] p-0.5 md:flex"
        >
          <button
            type="button"
            onClick={() => onChangeMode("speaking")}
            aria-pressed={activeMode === "speaking"}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[12.5px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
              activeMode === "speaking"
                ? "bg-white text-[#111827] shadow-xs"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            <Mic
              className={`h-3.5 w-3.5 ${
                activeMode === "speaking" ? "text-[#1D4ED8]" : "text-[#6B7280]"
              }`}
              strokeWidth={2}
            />
            <span>Speaking (AI Voice)</span>
            <span className="rounded bg-[#1D4ED8] px-1.5 py-0.5 text-[9.5px] leading-none font-bold tracking-[0.03em] text-white uppercase">
              NEW
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeMode("writing")}
            aria-pressed={activeMode === "writing"}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[12.5px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
              activeMode === "writing"
                ? "bg-white text-[#111827] shadow-xs"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            <PenLine
              className={`h-3.5 w-3.5 ${
                activeMode === "writing" ? "text-[#1D4ED8]" : "text-[#6B7280]"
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
                  : "border-[#E5E7EB] bg-[#F8F9FB]"
              }`}
              role="timer"
              aria-live="off"
              aria-label="Writing countdown timer"
            >
              <Clock
                className={`hidden h-3.5 w-3.5 lg:block ${
                  isUrgent || isExpired ? "text-[#DC2626]" : "text-[#6B7280]"
                }`}
                strokeWidth={2}
              />
              <span
                className={`font-mono text-[12.5px] font-semibold tabular-nums tracking-tight sm:text-[13.5px] ${
                  isUrgent || isExpired ? "text-[#DC2626]" : "text-[#111827]"
                }`}
              >
                {formatTime(secondsLeft)}
              </span>
              <div className="ml-0.5 flex items-center gap-0.5 border-l border-[#E5E7EB] pl-1">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  disabled={isExpired}
                  aria-label={isRunning ? "Pause timer" : "Resume timer"}
                  title={isRunning ? "Pause timer" : "Resume timer"}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#6B7280] transition-colors hover:bg-white hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40"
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
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#6B7280] transition-colors hover:bg-white hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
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
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-[12px] font-medium text-[#111827] transition-colors hover:border-[#D1D5DB] hover:bg-[#F8F9FB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] sm:px-3 sm:text-[13px]"
            >
              <Headphones className="h-3.5 w-3.5 text-[#1D4ED8]" strokeWidth={2} />
              <span className="hidden lg:inline">Try Sample Speaking</span>
              <span className="lg:hidden">Sample</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onTrySampleWriting}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-[12px] font-medium text-[#111827] transition-colors hover:border-[#D1D5DB] hover:bg-[#F8F9FB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] sm:px-3 sm:text-[13px]"
            >
              <FileText className="h-3.5 w-3.5 text-[#1D4ED8]" strokeWidth={2} />
              <span className="hidden lg:inline">Try Sample Essay</span>
              <span className="lg:hidden">Sample</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
