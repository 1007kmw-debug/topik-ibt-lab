"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Award,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  FileAudio2,
  Loader2,
  MessageSquareText,
  Square,
  Volume2,
} from "lucide-react";
import type { SpeakingCriterion, SpeakingGradeResult } from "@/types/speaking";
import { BetaReviewBanner } from "@/components/BetaReviewBanner";
import { EarlyBirdCard } from "@/components/EarlyBirdCard";
import { ExamGoalBanner } from "@/components/ExamGoalBanner";
import {
  playKoreanTts,
  setKoreanTtsPlaybackRate,
  stopKoreanTts,
} from "@/lib/koreanTts";
import type { ModelAnswerBreakdown } from "@/lib/modelAnswerBreakdown";
import type { FeedbackLanguage } from "@/lib/grading";
import { ModelAnswerBreakdownGrid } from "@/components/ModelAnswerBreakdownGrid";

interface SpeakingResultsSectionProps {
  result: SpeakingGradeResult;
  previousScore?: number | null;
  isTranslating?: boolean;
  translationError?: string | null;
  feedbackLanguage?: FeedbackLanguage;
  modelAnswerBreakdown?: ModelAnswerBreakdown;
  referenceModelAnswer?: string;
}

const EMPTY_DEDUCTION_VALUE =
  /^(?:\[\s*\]|\(?\s*-?0\s*(?:pt|pts)\s*\)?|(?:\[\s*)?(?:none|なし|無し|无|無|없음|không có|tidak ada)(?:\s*\])?(?:\s*\(?\s*-?0\s*(?:pt|pts)\s*\)?)?)$/i;

function isEmptyDeductionPart(part: string): boolean {
  const body = part.replace(/^✗\s*/, "").trim();
  if (!body) return true;
  if (/\(\s*-0\s*(?:pt|pts)\s*\)\s*$/i.test(body)) return true;
  if (EMPTY_DEDUCTION_VALUE.test(body)) return true;
  const colonMatch = body.match(/[:：]/);
  if (colonMatch?.index !== undefined) {
    const value = body.slice(colonMatch.index + 1).trim();
    if (!value || EMPTY_DEDUCTION_VALUE.test(value)) return true;
  }
  return false;
}

function formatDeductionPart(part: string): string {
  const colonMatch = part.match(/[:：]/);
  if (colonMatch?.index === undefined) return part;
  const prefix = part.slice(0, colonMatch.index + 1);
  const rest = part.slice(colonMatch.index + 1).trim();
  if (rest.startsWith("[") && rest.endsWith("]")) {
    const inner = rest.slice(1, -1).trim();
    if (inner) return `${prefix} ${inner}`;
  }
  return part;
}

function renderChecklistFeedback(feedback: string) {
  const trimmed = feedback.trim();
  if (
    !trimmed.includes("|") &&
    !trimmed.startsWith("✓") &&
    !trimmed.startsWith("✗")
  ) {
    return (
      <p className="text-[12px] leading-[1.5] text-[#575550]">{feedback}</p>
    );
  }

  const parts = trimmed
    .split("|")
    .map((part) => part.trim())
    .filter(
      (part) => Boolean(part) && !(part.startsWith("✗") && isEmptyDeductionPart(part))
    );

  if (parts.length === 0) return null;

  return (
    <div className="space-y-1.5 pt-0.5">
      {parts.map((part, idx) => {
        if (part.startsWith("✓")) {
          return (
            <p
              key={idx}
              className="rounded-md border border-[#A7F3D0]/75 bg-[#ECFDF5]/65 px-2.5 py-1.5 text-[12px] leading-[1.5] text-[#065F46]"
            >
              {part}
            </p>
          );
        }
        if (part.startsWith("✗")) {
          return (
            <p
              key={idx}
              className="rounded-md border border-[#FECACA]/80 bg-[#FEF2F2]/80 px-2.5 py-1.5 text-[12px] leading-[1.5] text-[#991B1B]"
            >
              {formatDeductionPart(part)}
            </p>
          );
        }
        return (
          <p
            key={idx}
            className="rounded-md border border-[#E4E2DC] bg-[#F5F3EE]/70 px-2.5 py-1.5 text-[12px] leading-[1.5] text-[#575550]"
          >
            {part}
          </p>
        );
      })}
    </div>
  );
}

const SPEAKING_LEVEL_CUTOFFS = [
  { level: "Level 1", cutoff: 20 },
  { level: "Level 2", cutoff: 50 },
  { level: "Level 3", cutoff: 90 },
  { level: "Level 4", cutoff: 110 },
  { level: "Level 5", cutoff: 130 },
  { level: "Level 6", cutoff: 160 },
] as const;

function getSpeakingLevelProgress(score: number) {
  let prevCutoff = 0;
  for (const band of SPEAKING_LEVEL_CUTOFFS) {
    if (score < band.cutoff) {
      const gap = band.cutoff - score;
      const pct = Math.max(
        0,
        Math.min(100, ((score - prevCutoff) / (band.cutoff - prevCutoff)) * 100)
      );
      return {
        label: `${gap} ${gap === 1 ? "pt" : "pts"} to ${band.level}`,
        progressText: `${score} / ${band.cutoff}`,
        pct,
        reachedTop: false,
      };
    }
    prevCutoff = band.cutoff;
  }
  return {
    label: "Level 6 achieved (160+ pts)",
    progressText: `${score} / 200`,
    pct: 100,
    reachedTop: true,
  };
}

function renderScoreDelta(totalScore: number, previousScore: number | null) {
  if (previousScore === null) return null;
  const delta = totalScore - previousScore;
  const unit = Math.abs(delta) === 1 ? "pt" : "pts";
  if (delta > 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#059669] tabular-nums">
        +{delta} {unit} vs. last attempt
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#DC2626] tabular-nums">
        {delta} {unit} vs. last attempt
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#575550] tabular-nums">
      ±0 pts vs. last attempt
    </span>
  );
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function SpeakingCriterionBar({
  criterion,
  barColor,
}: {
  criterion: SpeakingCriterion;
  barColor: string;
}) {
  const pct = Math.round((criterion.score / criterion.maxScore) * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[13.5px] font-semibold text-[#141413]">
            {criterion.label}
          </span>
          <span className="font-kr ml-1.5 text-[12px] text-[#575550]">
            {criterion.labelKo}
          </span>
        </div>
        <div className="shrink-0 text-[13.5px] font-bold text-[#141413] tabular-nums">
          {criterion.score}
          <span className="font-medium text-[#8C8982]">
            {" "}
            / {criterion.maxScore}
          </span>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE7E0]">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {renderChecklistFeedback(criterion.feedback)}
    </div>
  );
}

const AREA_BADGE_STYLES: Record<string, string> = {
  Pronunciation: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]",
  Fluency: "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]",
  Grammar: "border-[#E4E2DC] bg-[#F5F3EE] text-[#575550]",
};

export function SpeakingResultsSection({
  result,
  previousScore = null,
  isTranslating = false,
  translationError = null,
  feedbackLanguage = "en",
  modelAnswerBreakdown,
  referenceModelAnswer,
}: SpeakingResultsSectionProps) {
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const levelProgress = getSpeakingLevelProgress(result.totalScore);
  const [playbackRate, setPlaybackRate] = useState<1 | 0.8>(1);
  const [activeSpeak, setActiveSpeak] = useState<{
    id: string;
    gradedAt: string;
    status: "loading" | "playing";
  } | null>(null);

  const activeSpeakId =
    activeSpeak?.gradedAt === result.gradedAt ? activeSpeak.id : null;
  const activeSpeakStatus =
    activeSpeak?.gradedAt === result.gradedAt ? activeSpeak.status : null;

  useEffect(() => {
    return () => {
      stopKoreanTts();
    };
  }, [result.gradedAt]);

  const stopSpeech = () => {
    stopKoreanTts();
    setActiveSpeak(null);
  };

  const speakKorean = (
    id: string,
    rawText: string,
    rate: 1 | 0.8 = playbackRate
  ) => {
    void playKoreanTts(rawText, rate, {
      onLoading: () =>
        setActiveSpeak({ id, gradedAt: result.gradedAt, status: "loading" }),
      onPlaying: () =>
        setActiveSpeak({ id, gradedAt: result.gradedAt, status: "playing" }),
      onEnd: () =>
        setActiveSpeak((prev) =>
          prev && prev.id === id && prev.gradedAt === result.gradedAt
            ? null
            : prev
        ),
    });
  };

  const handleToggleSpeak = (id: string, rawText: string) => {
    if (activeSpeakId === id) {
      stopSpeech();
      return;
    }
    speakKorean(id, rawText, playbackRate);
  };

  const handleToggleRate = () => {
    const nextRate: 1 | 0.8 = playbackRate === 1 ? 0.8 : 1;
    setPlaybackRate(nextRate);
    const mode = setKoreanTtsPlaybackRate(nextRate);
    if (mode === "speech" && activeSpeakId === "model-answer") {
      speakKorean("model-answer", result.modelAnswer.text, nextRate);
    }
  };

  const handleCopyModel = async () => {
    try {
      await navigator.clipboard.writeText(result.modelAnswer.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = result.modelAnswer.text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id="speaking-results"
      aria-label="Speaking grading results"
      className="animate-fade-in-up mt-8 scroll-mt-32 space-y-6 border-t border-[#E4E2DC] pt-8 md:scroll-mt-20"
    >
      {/* Section Heading */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#575550] uppercase">
            Voice Evaluation Report
          </p>
          <h2 className="mt-0.5 text-[20px] font-bold tracking-[-0.02em] text-[#141413] sm:text-[22px]">
            Your Task 6 Speaking Breakdown
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isTranslating && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-[12px] font-medium text-[#1D4ED8]"
            >
              <Loader2
                className="animate-spin-smooth h-3.5 w-3.5 shrink-0"
                strokeWidth={2.25}
              />
              Translating feedback...
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E2DC] bg-white px-3 py-1 text-[12px] font-medium text-[#575550] tabular-nums">
            <FileAudio2 className="h-3.5 w-3.5 text-[#575550]" strokeWidth={2} />
            Duration: {formatSeconds(result.recordedDurationSeconds)}
            {result.usedSampleAudio ? " · Sample Demo" : " · Mic Recording"}
          </span>
        </div>
      </div>

      {translationError && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-[12px] font-medium text-[#991B1B]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" strokeWidth={2} />
          <span>{translationError}</span>
        </p>
      )}

      {/* 1. Score Hero Card */}
      <div
        className={`space-y-6 transition-opacity duration-200 ${
          isTranslating ? "opacity-60" : ""
        }`}
      >
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-[#E4E2DC] bg-white p-5 sm:p-6 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4E2DC] pb-5 lg:border-r lg:border-b-0 lg:pr-8 lg:pb-0">
          <div>
            <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#575550] uppercase">
              Estimated Speaking Score
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-2">
              <span className="text-[48px] leading-none font-bold tracking-[-0.03em] text-[#141413] tabular-nums sm:text-[54px]">
                {result.totalScore}
              </span>
              <span className="text-[22px] font-semibold text-[#8C8982] tabular-nums">
                / {result.maxScore}
              </span>
              {renderScoreDelta(result.totalScore, previousScore)}
            </div>

            <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[13px] font-semibold text-[#059669]">
              <Award className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{result.estimatedLevel}</span>
            </div>

            <div className="mt-3.5 space-y-1.5 rounded-lg border border-[#E4E2DC] bg-[#F5F3EE]/70 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="font-semibold text-[#141413]">
                  {levelProgress.label}
                </span>
                <span className="shrink-0 font-mono font-medium text-[#575550] tabular-nums">
                  {levelProgress.progressText}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E2DC]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    levelProgress.reachedTop ? "bg-[#059669]" : "bg-[#1D4ED8]"
                  }`}
                  style={{ width: `${levelProgress.pct}%` }}
                />
              </div>
              <p className="text-[10.5px] text-[#8C8982] tabular-nums">
                L1 20 · L2 50 · L3 90 · L4 110 · L5 130 · L6 160
              </p>
            </div>
          </div>

          <p className="text-[13.5px] leading-[1.6] text-[#575550]">
            {result.summary}
          </p>
        </div>

        {/* 3 Criteria Progress Bars */}
        <div className="flex flex-col justify-center gap-5">
          <SpeakingCriterionBar
            criterion={result.criteria.pronunciationClarity}
            barColor="bg-[#1D4ED8]"
          />
          <SpeakingCriterionBar
            criterion={result.criteria.fluencyPauses}
            barColor="bg-[#D97706]"
          />
          <SpeakingCriterionBar
            criterion={result.criteria.contentGrammar}
            barColor="bg-[#059669]"
          />
        </div>
      </div>

      {/* 2. Recognized Korean Transcript */}
      <div className="rounded-xl border border-[#E4E2DC] bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquareText
              className="h-4 w-4 text-[#141413]"
              strokeWidth={2}
            />
            <h3 className="text-[15px] font-bold tracking-[-0.01em] text-[#141413]">
              Recognized Korean Transcript
            </h3>
          </div>
          <span className="rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-0.5 text-[11px] font-medium text-[#575550]">
            {result.usedSampleAudio ? "Sample Transcript" : "AI Speech Recognition"}
          </span>
        </div>

        <div className="rounded-lg border border-[#E4E2DC] bg-[#F5F3EE] p-4">
          <p className="font-kr text-[15px] leading-[1.9] text-[#141413]">
            {result.recognizedTranscript}
          </p>
        </div>
      </div>

      {/* 3. Coaching Cards (Pronunciation, Fluency, Grammar) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[16px] font-bold tracking-[-0.01em] text-[#141413]">
            Actionable Coaching ({result.coachingItems.length})
          </h3>
          <p className="text-[12.5px] text-[#575550]">
            Spoken segment → Native natural phrasing &amp; delivery
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          {result.coachingItems.map((item, idx) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#E4E2DC] bg-white p-4 sm:p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#F5F3EE] text-[11.5px] font-bold text-[#141413] ring-1 ring-[#E4E2DC] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold ${
                      AREA_BADGE_STYLES[item.area] ?? AREA_BADGE_STYLES.Grammar
                    }`}
                  >
                    {item.area}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#8C8982]">
                  Targeted tip
                </span>
              </div>

              <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-3">
                <div className="flex-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5">
                  <span className="mb-1 block text-[10.5px] font-semibold tracking-[0.04em] text-[#DC2626] uppercase">
                    Heard Segment
                  </span>
                  <p className="font-kr text-[14.5px] leading-[1.6] font-medium text-[#991B1B]">
                    {item.original}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden shrink-0 items-center justify-center text-[#8C8982] md:flex"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </span>

                <div className="flex-1 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="block text-[10.5px] font-semibold tracking-[0.04em] text-[#059669] uppercase">
                      Native Coaching
                    </span>
                    {(() => {
                      const isLoading =
                        activeSpeakId === item.id &&
                        activeSpeakStatus === "loading";
                      const isPlaying =
                        activeSpeakId === item.id &&
                        activeSpeakStatus === "playing";
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleSpeak(item.id, item.improved)
                          }
                          aria-busy={isLoading || undefined}
                          aria-label={
                            isLoading
                              ? `Stop loading ${item.area} coaching audio`
                              : isPlaying
                                ? `Stop ${item.area} coaching audio`
                                : `Listen to ${item.area} coaching phrase`
                          }
                          title={
                            isLoading
                              ? "Loading audio..."
                              : isPlaying
                                ? "Stop audio"
                                : "Listen in Korean"
                          }
                          className={`inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#059669] ${
                            isLoading || isPlaying
                              ? "border-[#059669] bg-[#059669] text-white"
                              : "border-[#A7F3D0] bg-white text-[#065F46] hover:border-[#059669]"
                          }`}
                        >
                          {isLoading ? (
                            <Loader2
                              className="animate-spin-smooth h-3.5 w-3.5"
                              strokeWidth={2.25}
                            />
                          ) : isPlaying ? (
                            <Square className="h-2.5 w-2.5 fill-current" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" strokeWidth={2} />
                          )}
                        </button>
                      );
                    })()}
                  </div>
                  <p className="font-kr text-[14.5px] leading-[1.6] font-semibold text-[#065F46]">
                    {item.improved}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[13px] leading-[1.55] text-[#575550]">
                {item.tip}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* 4. Native Model Answer Accordion */}
      <div className="overflow-hidden rounded-xl border border-emerald-200/80 border-l-4 border-l-emerald-600 bg-white shadow-[0_10px_30px_-20px_rgba(5,150,105,0.28)]">
        <div className="flex flex-col gap-3 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/40 px-4 py-3.5 transition-colors hover:from-emerald-50/90 hover:to-amber-50/60 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <button
            type="button"
            onClick={() => setIsModelOpen((prev) => !prev)}
            aria-expanded={isModelOpen}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
              <BookOpen className="h-4 w-4" strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14.5px] font-bold tracking-[-0.01em] text-[#141413]">
                  Native Model Answer
                </p>
                <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-700 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-white uppercase">
                  LEVEL 6 BENCHMARK
                </span>
              </div>
              <p className="mt-0.5 text-[12px] text-[#575550] tabular-nums">
                Est. {result.modelAnswer.estimatedSeconds}s speaking pace ·
                Formal{" "}
                <span className="whitespace-nowrap">(-ㅂ니다/습니다)</span>{" "}
                register
              </p>
            </div>
          </button>

          <div className="flex shrink-0 items-center justify-between gap-2 pl-11 sm:justify-end sm:pl-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {(() => {
                const isModelLoading =
                  activeSpeakId === "model-answer" &&
                  activeSpeakStatus === "loading";
                const isModelPlaying =
                  activeSpeakId === "model-answer" &&
                  activeSpeakStatus === "playing";
                return (
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleSpeak("model-answer", result.modelAnswer.text)
                    }
                    aria-busy={isModelLoading || undefined}
                    className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-[12px] font-semibold whitespace-nowrap text-white shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                      isModelLoading || isModelPlaying
                        ? "border-emerald-900 bg-emerald-900 hover:bg-emerald-950"
                        : "border-emerald-700 bg-emerald-700 hover:bg-emerald-800"
                    }`}
                  >
                    {isModelLoading ? (
                      <>
                        <Loader2
                          className="animate-spin-smooth h-3.5 w-3.5 shrink-0"
                          strokeWidth={2.25}
                        />
                        <span>Loading...</span>
                      </>
                    ) : isModelPlaying ? (
                      <>
                        <Square className="h-3 w-3 shrink-0 fill-current" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={2.2}
                        />
                        <span className="tabular-nums">
                          Listen ({playbackRate === 1 ? "1.0x" : "0.8x"})
                        </span>
                      </>
                    )}
                  </button>
                );
              })()}

              <button
                type="button"
                onClick={handleToggleRate}
                aria-label="Toggle Korean playback speed"
                aria-pressed={playbackRate === 0.8}
                className={`inline-flex h-9 shrink-0 cursor-pointer items-center rounded-lg border px-2.5 font-mono text-[11.5px] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                  playbackRate === 0.8
                    ? "border-[#141413] bg-[#141413] text-white"
                    : "border-emerald-200 bg-white text-emerald-900 hover:border-emerald-400"
                }`}
              >
                0.8x
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsModelOpen((prev) => !prev)}
              aria-label={
                isModelOpen ? "Collapse model answer" : "Expand model answer"
              }
              aria-expanded={isModelOpen}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-emerald-800 transition-colors hover:bg-emerald-100/70 focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  isModelOpen ? "rotate-180" : ""
                }`}
                strokeWidth={2}
              />
            </button>
          </div>
        </div>

        {isModelOpen && (
          <div className="border-t border-emerald-200/70 bg-[#FAF9F5] px-4 py-4 sm:px-5 sm:py-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-800 tabular-nums">
                ~{result.modelAnswer.estimatedSeconds}s natural pace
              </span>
              <button
                type="button"
                onClick={handleCopyModel}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#141413] transition-colors hover:border-emerald-300"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-[#059669]"
                      strokeWidth={2.5}
                    />
                    <span className="text-[#059669]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="h-3.5 w-3.5 text-[#575550]"
                      strokeWidth={2}
                    />
                    <span>Copy Answer</span>
                  </>
                )}
              </button>
            </div>

            <blockquote className="rounded-xl border border-emerald-200/80 border-l-[3px] border-l-emerald-600 bg-white px-5 py-4 sm:px-6 sm:py-5">
              <p className="font-kr text-[15.5px] leading-[1.9] text-[#141413]">
                {result.modelAnswer.text}
              </p>
            </blockquote>

            {modelAnswerBreakdown && (
              <ModelAnswerBreakdownGrid
                feedbackLanguage={feedbackLanguage}
                breakdown={modelAnswerBreakdown}
                actualModelText={result.modelAnswer.text}
                referenceModelText={referenceModelAnswer}
                mode="speaking"
              />
            )}
          </div>
        )}
      </div>
      </div>

      {/* 5. Score Gap + Official 2027 D-Day Goal Banner */}
      <ExamGoalBanner mode="speaking" totalScore={result.totalScore} />

      {/* 6. Shared Early-Bird Card (#141413) + Beta Review Link */}
      <div id="speaking-early-bird-section" className="scroll-mt-24">
        <EarlyBirdCard idPrefix="speaking-early-bird" showDisclaimer={false} />
        <BetaReviewBanner />
      </div>
    </section>
  );
}
