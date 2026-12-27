"use client";

import React from "react";
import Link from "next/link";
import {
  ChevronDown,
  Clock,
  FileText,
  Globe,
  Headphones,
  Mic,
  Pause,
  PenLine,
  Play,
  RotateCcw,
} from "lucide-react";

export type SimulatorMode = "speaking" | "writing";
export type FeedbackLanguage = "en" | "ja" | "zh" | "vi" | "id";

const FEEDBACK_LANGUAGE_OPTIONS: ReadonlyArray<{
  value: FeedbackLanguage;
  label: string;
}> = [
  { value: "en", label: "Feedback: EN" },
  { value: "ja", label: "Feedback: 日本語" },
  { value: "zh", label: "Feedback: 中文" },
  { value: "vi", label: "Feedback: Tiếng Việt" },
  { value: "id", label: "Feedback: Bahasa ID" },
];

interface ExamHeaderProps {
  activeMode: SimulatorMode;
  onChangeMode: (mode: SimulatorMode) => void;
  feedbackLanguage: FeedbackLanguage;
  onChangeFeedbackLanguage: (language: FeedbackLanguage) => void;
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
  feedbackLanguage,
  onChangeFeedbackLanguage,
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
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-5 lg:px-6">
        {/* Left: Logo */}
        <Link
          href="/"
          aria-label="MARU. Home"
          className="flex min-w-0 shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413]"
        >
          <span className="font-brand text-[17px] font-extrabold tracking-[-0.03em] text-[#141413] sm:text-[20px]">
            MARU.
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[#E4E2DC] xl:inline-block"
          />
          <span className="hidden truncate text-[11.5px] font-medium text-[#575550] xl:inline-block">
            TOPIK Speaking &amp; IBT AI
          </span>
        </Link>

        {/* Center (md+): Segmented Mode Switcher */}
        <nav
          aria-label="Exam mode switcher"
          className="hidden shrink-0 items-center rounded-lg border border-[#E4E2DC] bg-[#EAE7E0] p-0.5 md:flex"
        >
          <button
            type="button"
            onClick={() => onChangeMode("speaking")}
            aria-pressed={activeMode === "speaking"}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#141413] lg:px-3 ${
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
            <span>
              Speaking<span className="hidden lg:inline"> (AI Voice)</span>
            </span>
            <span className="rounded bg-[#141413] px-1.5 py-0.5 text-[9.5px] leading-none font-bold tracking-[0.03em] text-white uppercase">
              NEW
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeMode("writing")}
            aria-pressed={activeMode === "writing"}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#141413] lg:px-3 ${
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
            <span>
              Writing<span className="hidden lg:inline"> (IBT Q53)</span>
            </span>
          </button>
        </nav>

        {/* Right: Language selector + Mode-specific controls */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <div
            className={`relative flex min-w-0 shrink items-center ${
              activeMode === "writing"
                ? "max-w-[118px] sm:max-w-none"
                : "max-w-[162px] sm:max-w-none"
            }`}
          >
            <Globe
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 hidden h-3.5 w-3.5 text-[#575550] lg:block"
              strokeWidth={2}
            />
            <select
              aria-label="Feedback language"
              value={feedbackLanguage}
              onChange={(event) =>
                onChangeFeedbackLanguage(event.target.value as FeedbackLanguage)
              }
              className="h-8 w-full min-w-0 cursor-pointer appearance-none truncate rounded-lg border border-[#E4E2DC] bg-white pr-5 pl-2 text-[11.5px] font-medium text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] sm:w-auto sm:pr-7 sm:pl-2.5 sm:text-[12.5px] lg:pl-7"
            >
              {FEEDBACK_LANGUAGE_OPTIONS.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="bg-white text-[#141413]"
                >
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-1.5 h-3 w-3 text-[#575550] sm:right-2 sm:h-3.5 sm:w-3.5"
              strokeWidth={2}
            />
          </div>

          {activeMode === "writing" && (
            <div
              className={`flex shrink-0 items-center gap-1 rounded-lg border px-1.5 py-0.5 transition-colors sm:gap-1.5 sm:px-2.5 sm:py-1 ${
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
                className={`font-mono text-[12px] font-semibold tabular-nums tracking-tight sm:text-[13.5px] ${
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
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#575550] transition-colors hover:bg-[#F5F3EE] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:opacity-40 sm:h-6 sm:w-6"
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
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#575550] transition-colors hover:bg-[#F5F3EE] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-[#141413] sm:h-6 sm:w-6"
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
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-2 text-[11.5px] font-medium whitespace-nowrap text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] sm:px-3 sm:text-[13px]"
            >
              <Headphones className="hidden h-3.5 w-3.5 text-[#575550] sm:block" strokeWidth={2} />
              <span className="hidden lg:inline">Try Sample Speaking</span>
              <span className="lg:hidden">Sample</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onTrySampleWriting}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-2 text-[11.5px] font-medium whitespace-nowrap text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] sm:px-3 sm:text-[13px]"
            >
              <FileText className="hidden h-3.5 w-3.5 text-[#575550] sm:block" strokeWidth={2} />
              <span className="hidden lg:inline">Try Sample Essay</span>
              <span className="lg:hidden">Sample</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
