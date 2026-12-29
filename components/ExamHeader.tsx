"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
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
export type FeedbackLanguage = "en" | "ja" | "zh" | "vi" | "id";

const FEEDBACK_LANGUAGE_OPTIONS: ReadonlyArray<{
  value: FeedbackLanguage;
  label: string;
  shortLabel: string;
  toast: string;
}> = [
  {
    value: "en",
    label: "English",
    shortLabel: "EN",
    toast: "AI feedback language set to English",
  },
  {
    value: "ja",
    label: "日本語",
    shortLabel: "JA",
    toast: "AIフィードバック言語を日本語に設定しました",
  },
  {
    value: "zh",
    label: "中文",
    shortLabel: "ZH",
    toast: "AI 反馈语言已切换为中文",
  },
  {
    value: "vi",
    label: "Tiếng Việt",
    shortLabel: "VI",
    toast: "Đã chuyển ngôn ngữ nhận xét AI sang Tiếng Việt",
  },
  {
    value: "id",
    label: "Bahasa Indonesia",
    shortLabel: "ID",
    toast: "Bahasa umpan balik AI diatur ke Bahasa Indonesia",
  },
];

function LanguageFlag({ language }: { language: FeedbackLanguage }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/10"
    >
      {language === "en" && (
        <svg viewBox="0 0 24 24" className="h-full w-full">
          <rect width="24" height="24" fill="#FFFFFF" />
          <rect y="0" width="24" height="1.85" fill="#B22234" />
          <rect y="3.7" width="24" height="1.85" fill="#B22234" />
          <rect y="7.4" width="24" height="1.85" fill="#B22234" />
          <rect y="11.1" width="24" height="1.85" fill="#B22234" />
          <rect y="14.8" width="24" height="1.85" fill="#B22234" />
          <rect y="18.5" width="24" height="1.85" fill="#B22234" />
          <rect y="22.15" width="24" height="1.85" fill="#B22234" />
          <rect width="12.2" height="12.95" fill="#3C3B6E" />
          <g fill="#FFFFFF">
            <circle cx="5.2" cy="5.2" r="0.72" />
            <circle cx="7.9" cy="5.2" r="0.72" />
            <circle cx="10.4" cy="5.2" r="0.72" />
            <circle cx="3.9" cy="8.0" r="0.72" />
            <circle cx="6.6" cy="8.0" r="0.72" />
            <circle cx="9.3" cy="8.0" r="0.72" />
            <circle cx="5.0" cy="10.8" r="0.72" />
            <circle cx="7.7" cy="10.8" r="0.72" />
            <circle cx="10.4" cy="10.8" r="0.72" />
          </g>
        </svg>
      )}
      {language === "ja" && (
        <svg viewBox="0 0 24 24" className="h-full w-full">
          <rect width="24" height="24" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="5.5" fill="#BC002D" />
        </svg>
      )}
      {language === "zh" && (
        <svg viewBox="0 0 24 24" className="h-full w-full">
          <rect width="24" height="24" fill="#DE2910" />
          <polygon
            fill="#FFDE00"
            points="7.6,5.2 8.4,7.5 10.8,7.5 8.9,8.9 9.6,11.2 7.6,9.8 5.6,11.2 6.3,8.9 4.4,7.5 6.8,7.5"
          />
          <g fill="#FFDE00">
            <circle cx="12.3" cy="5.1" r="0.85" />
            <circle cx="14.1" cy="7.2" r="0.85" />
            <circle cx="14.1" cy="10.0" r="0.85" />
            <circle cx="12.3" cy="12.1" r="0.85" />
          </g>
        </svg>
      )}
      {language === "vi" && (
        <svg viewBox="0 0 24 24" className="h-full w-full">
          <rect width="24" height="24" fill="#DA251D" />
          <polygon
            fill="#FFDE00"
            points="12,5.6 13.5,10.1 18.2,10.1 14.4,12.9 15.8,17.4 12,14.6 8.2,17.4 9.6,12.9 5.8,10.1 10.5,10.1"
          />
        </svg>
      )}
      {language === "id" && (
        <svg viewBox="0 0 24 24" className="h-full w-full">
          <rect width="24" height="12" fill="#CE1126" />
          <rect y="12" width="24" height="12" fill="#FFFFFF" />
        </svg>
      )}
    </span>
  );
}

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
  const currentOption =
    FEEDBACK_LANGUAGE_OPTIONS.find((item) => item.value === feedbackLanguage) ??
    FEEDBACK_LANGUAGE_OPTIONS[0];

  const [toast, setToast] = useState<{
    language: FeedbackLanguage;
    message: string;
    visible: boolean;
  } | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const clearTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    };
  }, []);

  const handleLanguageSelect = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const nextLanguage = event.target.value as FeedbackLanguage;
    if (nextLanguage === feedbackLanguage) return;
    onChangeFeedbackLanguage(nextLanguage);

    const nextOption = FEEDBACK_LANGUAGE_OPTIONS.find(
      (item) => item.value === nextLanguage
    );
    if (!nextOption) return;

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);

    setToast({
      language: nextLanguage,
      message: nextOption.toast,
      visible: true,
    });

    fadeTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, visible: false } : null));
    }, 2200);
    clearTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2500);
  };

  return (
    <>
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
            title="AI Feedback Language"
            className="relative inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#E4E2DC] bg-white px-1.5 text-[12px] font-medium text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-[#FAF9F6] [&:has(:focus-visible)]:outline-2 [&:has(:focus-visible)]:outline-offset-1 [&:has(:focus-visible)]:outline-[#141413] sm:px-2 sm:text-[12.5px] xl:gap-1.5 xl:px-2.5"
          >
            <LanguageFlag language={feedbackLanguage} />
            <span
              aria-hidden="true"
              className="hidden text-[11.5px] font-medium text-[#575550] sm:inline"
            >
              Feedback:
            </span>
            <span aria-hidden="true" className="sm:hidden md:inline xl:hidden">
              {currentOption.shortLabel}
            </span>
            <span
              aria-hidden="true"
              className="hidden sm:inline md:hidden xl:inline"
            >
              {currentOption.label}
            </span>
            <ChevronDown
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-[#575550]"
              strokeWidth={2}
            />
            <select
              aria-label="AI Feedback Language"
              title="AI Feedback Language"
              value={feedbackLanguage}
              onChange={handleLanguageSelect}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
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

    {toast && (
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-3 bottom-5 z-50 mx-auto flex w-fit max-w-[calc(100vw-24px)] items-center gap-2 rounded-2xl border border-[#D9A760]/45 bg-[#141413]/95 px-3.5 py-2 text-[12.5px] font-medium text-[#F5F3EE] shadow-[0_14px_34px_-12px_rgba(20,20,19,0.55)] backdrop-blur-md transition-all duration-300 motion-reduce:transition-none sm:rounded-full md:top-[68px] md:bottom-auto ${
          toast.visible
            ? "translate-y-0 opacity-100"
            : "translate-y-1.5 opacity-0 md:-translate-y-1.5"
        }`}
      >
        <LanguageFlag language={toast.language} />
        <span className="leading-snug">{toast.message}</span>
      </div>
    )}
    </>
  );
}
