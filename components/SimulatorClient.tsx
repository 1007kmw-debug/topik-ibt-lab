"use client";

import { trackEvent } from "@/lib/analytics";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  FileQuestion,
  Lock,
  Mic,
  PenLine,
  TrendingUp,
} from "lucide-react";
import type { GradeResult } from "@/types/grade";
import { post, useGradingGuard } from "@/lib/post";
import { WRITING_QUESTIONS } from "@/data/mockQuestion";
import {
  ExamHeader,
  type FeedbackLanguage,
  type SimulatorMode,
} from "@/components/ExamHeader";
import { QuestionPanel } from "@/components/QuestionPanel";
import { WritingPanel } from "@/components/WritingPanel";
import { GradeResultsSection } from "@/components/GradeResultsSection";
import { SpeakingSimulator } from "@/components/SpeakingSimulator";
import { EarlyBirdCard } from "@/components/EarlyBirdCard";
import { LockedPreviewOverlay } from "@/components/LockedPreviewOverlay";

const INITIAL_SECONDS = 20 * 60;
const MIN_WRITING_SUBMIT_CHARS = 50;
const writingLastScoreKey = (questionId: string) =>
  `maru_last_writing_score_${questionId}`;

const WRITING_SET_LABELS: Record<string, string> = {
  "q53-ebook": "Set 1 · E-book Trend",
  "q53-lunch": "Set 2 · Office Lunch",
  "q53-travel": "Set 3 · Korea Travel",
};

const WRITING_SET_OPTIONS = WRITING_QUESTIONS.map((q, idx) => ({
  id: q.id,
  label: WRITING_SET_LABELS[q.id] ?? `Set ${idx + 1}`,
}));

const LOCKED_WRITING_IDS = new Set(["q53-travel"]);

const writingDraftKey = (questionId: string) => `maru_q53_draft_${questionId}`;

const GRADING_STEPS = [
  "Analyzing task completion & data accuracy...",
  "Evaluating paragraph structure & cohesion...",
  "Checking Korean naturalness, register & grammar...",
] as const;

type MobileTab = "question" | "answer";

interface SimulatorClientProps {
  initialMode?: SimulatorMode;
}

export function SimulatorClient({
  initialMode = "speaking",
}: SimulatorClientProps) {
  // Default active tab comes from route query (?mode=speaking|writing)
  const [activeMode, setActiveMode] = useState<SimulatorMode>(initialMode);
  const trackedMode = useRef<SimulatorMode | null>(null);
  useEffect(() => {
    if (trackedMode.current === activeMode) return;
    trackedMode.current = activeMode;
    trackEvent("practice_start", { mode: activeMode });
  }, [activeMode]);
  const [feedbackLanguage, setFeedbackLanguage] = useState<FeedbackLanguage>("en");

  // Writing timer
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [isRunning, setIsRunning] = useState(true);

  // Mobile panel tab per mode
  const [activeTab, setActiveTab] = useState<MobileTab>("question");

  // Writing state
  const [selectedWritingId, setSelectedWritingId] = useState(
    WRITING_QUESTIONS[0].id
  );
  const [writingLockedTeaser, setWritingLockedTeaser] = useState<"q54" | null>(
    null
  );
  const activeWritingQuestion =
    WRITING_QUESTIONS.find((q) => q.id === selectedWritingId) ??
    WRITING_QUESTIONS[0];
  const isWritingLocked =
    LOCKED_WRITING_IDS.has(activeWritingQuestion.id) ||
    writingLockedTeaser !== null;
  const isComparisonWriting = activeWritingQuestion.chartData.some((p) =>
    Boolean(p.category)
  );
  const [notes, setNotes] = useState("");
  const [essay, setEssay] = useState("");
  const guard = useGradingGuard();
  const [isGrading, setIsGrading] = useState(false);
  const [isRetranslating, setIsRetranslating] = useState(false);
  const [gradeError, setGradeError] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [lastGradedEssay, setLastGradedEssay] = useState<string | null>(null);
  const [previousWritingScore, setPreviousWritingScore] = useState<number | null>(null);
  const [isMobileDataOpen, setIsMobileDataOpen] = useState(false);

  // Speaking header sample trigger + mobile badge state
  const [speakingSampleTrigger, setSpeakingSampleTrigger] = useState(0);
  const [speakingHasAudio, setSpeakingHasAudio] = useState(false);

  const timersRef = useRef<number[]>([]);
  const lastSubmittedEssayRef = useRef<string | null>(null);
  const lastSubmittedQuestionIdRef = useRef<string | null>(null);
  const lastSubmittedElapsedRef = useRef<number>(0);
  const lastGradedLanguageRef = useRef<FeedbackLanguage | null>(null);
  const gradeRequestIdRef = useRef(0);

  // Writing countdown runs only while Writing tab is active and unlocked
  useEffect(() => {
    if (
      activeMode !== "writing" ||
      !isRunning ||
      secondsLeft <= 0 ||
      isWritingLocked
    ) {
      return;
    }

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [activeMode, isRunning, secondsLeft, isWritingLocked]);

  // Restore saved Writing draft for default set on mount without triggering hydration mismatches
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        writingDraftKey(WRITING_QUESTIONS[0].id)
      );
      if (saved) {
        queueMicrotask(() => {
          setEssay((current) => (current === "" ? saved : current));
        });
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  // Cleanup grading animation timeouts and cancel stale async updates on unmount
  useEffect(() => {
    return () => {
      gradeRequestIdRef.current += 1;
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleChangeEssay = useCallback(
    (nextValue: string) => {
      setEssay(nextValue);
      try {
        const key = writingDraftKey(activeWritingQuestion.id);
        if (nextValue.length > 0) {
          window.localStorage.setItem(key, nextValue);
        } else {
          window.localStorage.removeItem(key);
        }
      } catch {
        // Ignore storage quota or private-mode errors
      }
    },
    [activeWritingQuestion.id]
  );

  const handleSelectWritingSet = (nextId: string) => {
    if (LOCKED_WRITING_IDS.has(nextId)) trackEvent("lock_click", { source: "writing_set_3" });
    if (nextId === selectedWritingId && writingLockedTeaser === null) return;
    gradeRequestIdRef.current += 1;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setWritingLockedTeaser(null);
    setIsGrading(false);
    setIsRetranslating(false);
    setGradeResult(null);
    setLastGradedEssay(null);
    setGradeError("");
    setPreviousWritingScore(null);
    setNotes("");
    setSecondsLeft(INITIAL_SECONDS);
    setIsRunning(!LOCKED_WRITING_IDS.has(nextId));
    lastSubmittedEssayRef.current = null;
    lastSubmittedQuestionIdRef.current = null;
    lastGradedLanguageRef.current = null;
    setSelectedWritingId(nextId);
    try {
      setEssay(window.localStorage.getItem(writingDraftKey(nextId)) ?? "");
    } catch {
      setEssay("");
    }
  };

  const handleSelectQ54Teaser = () => {
    trackEvent("lock_click", { source: "q54" });
    gradeRequestIdRef.current += 1;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsGrading(false);
    setIsRetranslating(false);
    setGradeResult(null);
    setLastGradedEssay(null);
    setGradeError("");
    setPreviousWritingScore(null);
    setIsRunning(false);
    lastSubmittedEssayRef.current = null;
    lastSubmittedQuestionIdRef.current = null;
    lastGradedLanguageRef.current = null;
    setSelectedWritingId("q53-travel");
    setWritingLockedTeaser("q54");
  };

  const scrollToWritingEarlyBird = () => {
    document
      .getElementById("writing-early-bird-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleChangeMode = (mode: SimulatorMode) => {
    setActiveMode(mode);
    setActiveTab("question");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.pathname = "/practice";
      url.searchParams.set("mode", mode);
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}${url.search}${url.hash}`
      );
    }
  };

  const handleToggleTimer = () => {
    if (secondsLeft === 0) return;
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setSecondsLeft(INITIAL_SECONDS);
    setIsRunning(true);
  };

  const handleTrySampleWriting = () => {
    if (isGrading) return;
    if (isWritingLocked) {
      const freeSet = WRITING_QUESTIONS[0];
      gradeRequestIdRef.current += 1;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      setWritingLockedTeaser(null);
      setIsRetranslating(false);
      lastSubmittedEssayRef.current = null;
      lastSubmittedQuestionIdRef.current = null;
      lastGradedLanguageRef.current = null;
      setGradeError("");
      setPreviousWritingScore(null);
      setNotes("");
      setSecondsLeft(INITIAL_SECONDS);
      setIsRunning(true);
      setSelectedWritingId(freeSet.id);
      setEssay(freeSet.sampleEssay);
      try {
        window.localStorage.setItem(
          writingDraftKey(freeSet.id),
          freeSet.sampleEssay
        );
      } catch {
        // Ignore storage quota or private-mode errors
      }
      setActiveTab("answer");
      setGradeResult(null);
      setLastGradedEssay(null);
      return;
    }
    if (gradeResult && lastGradedEssay?.trim() === activeWritingQuestion.sampleEssay.trim()) {
      handleChangeEssay(activeWritingQuestion.sampleEssay);
      setActiveTab("answer");
      return;
    }
    gradeRequestIdRef.current += 1;
    setIsRetranslating(false);
    lastSubmittedEssayRef.current = null;
    lastSubmittedQuestionIdRef.current = null;
    lastGradedLanguageRef.current = null;
    setGradeError("");
    handleChangeEssay(activeWritingQuestion.sampleEssay);
    setActiveTab("answer");
    setGradeResult(null);
    setLastGradedEssay(null);
  };

  const handleChangeFeedbackLanguage = async (nextLanguage: FeedbackLanguage) => {
    setFeedbackLanguage(nextLanguage);
    const submittedEssay = lastSubmittedEssayRef.current;
    if (
      activeMode !== "writing" ||
      isGrading ||
      !gradeResult ||
      !submittedEssay ||
      nextLanguage === lastGradedLanguageRef.current
    ) {
      return;
    }

    const requestId = ++gradeRequestIdRef.current;
    setIsRetranslating(true);
    setGradeError("");
    try {
      const translated = await post<GradeResult>("/api/grade", {
        essay: submittedEssay,
        questionId:
          lastSubmittedQuestionIdRef.current ?? activeWritingQuestion.id,
        elapsedSeconds: lastSubmittedElapsedRef.current,
        feedbackLanguage: nextLanguage,
      });
      if (requestId !== gradeRequestIdRef.current) return;
      setGradeResult(translated);
      lastGradedLanguageRef.current = nextLanguage;
    } catch (error) {
      if (requestId === gradeRequestIdRef.current) {
        setGradeError(
          error instanceof Error ? error.message : "Please try again."
        );
      }
    } finally {
      if (requestId === gradeRequestIdRef.current) {
        setIsRetranslating(false);
      }
    }
  };

  const handleTrySampleSpeaking = () => {
    setSpeakingSampleTrigger((prev) => prev + 1);
    setActiveTab("answer");
  };

  const handleSpeakingAudioChange = useCallback((hasAudio: boolean) => {
    setSpeakingHasAudio(hasAudio);
  }, []);

  const unchanged = gradeResult !== null && lastGradedEssay?.trim() === essay.trim();
  const submitHint = unchanged ? "Edit your essay to grade again"
    : guard.coolingDown ? "Please wait a few seconds"
    : isRetranslating ? "Translating feedback..." : "";

  const handleGradeWriting = async () => {
    if (
      isWritingLocked ||
      essay.trim().length < MIN_WRITING_SUBMIT_CHARS ||
      isGrading ||
      submitHint ||
      !guard.begin()
    ) {
      return;
    }

    const submittedEssay = essay;
    const submittedQuestionId = activeWritingQuestion.id;
    const submittedElapsed = INITIAL_SECONDS - secondsLeft;
    const submittedLang = feedbackLanguage;
    const requestId = ++gradeRequestIdRef.current;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setIsGrading(true);
    setIsRetranslating(false);
    setGradeError("");
    setLoadingStep(0);
    setGradeResult(null);
    setLastGradedEssay(null);

    const t1 = window.setTimeout(() => setLoadingStep(1), 850);
    const t2 = window.setTimeout(() => setLoadingStep(2), 1700);
    timersRef.current = [t1, t2];
    try {
      const graded = await post<GradeResult>("/api/grade", {
        essay: submittedEssay,
        questionId: submittedQuestionId,
        elapsedSeconds: submittedElapsed,
        feedbackLanguage: submittedLang,
      });
      if (requestId !== gradeRequestIdRef.current) return;

      lastSubmittedEssayRef.current = submittedEssay;
      lastSubmittedQuestionIdRef.current = submittedQuestionId;
      lastSubmittedElapsedRef.current = submittedElapsed;
      lastGradedLanguageRef.current = submittedLang;
      try {
        const scoreKey = writingLastScoreKey(submittedQuestionId);
        const stored = window.localStorage.getItem(scoreKey);
        const parsed = stored !== null ? Number(stored) : NaN;
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 30) {
          setPreviousWritingScore(parsed);
        } else {
          setPreviousWritingScore(null);
        }
        window.localStorage.setItem(scoreKey, String(graded.totalScore));
      } catch {
        setPreviousWritingScore(null);
      }
      setIsRunning(false);
      setLastGradedEssay(submittedEssay);
      setGradeResult(graded);
      trackEvent("grade_complete", {
        mode: "writing", isSample: submittedEssay.trim() === activeWritingQuestion.sampleEssay.trim(),
        setId: submittedQuestionId, lang: submittedLang,
      });

      window.requestAnimationFrame(() => {
        const el = document.getElementById("grade-results");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } catch (error) {
      if (requestId === gradeRequestIdRef.current) {
        setGradeError(
          error instanceof Error ? error.message : "Please try again."
        );
      }
    } finally {
      guard.finish();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (requestId === gradeRequestIdRef.current) {
        setIsGrading(false);
      }
    }
  };

  const trimmedEssayLength = essay.trim().length;
  const currentWritingIndex = WRITING_QUESTIONS.findIndex(
    (q) => q.id === activeWritingQuestion.id
  );
  const nextWritingSet =
    currentWritingIndex >= 0 && currentWritingIndex < WRITING_QUESTIONS.length - 1
      ? WRITING_SET_OPTIONS[currentWritingIndex + 1]
      : null;
  const isEssayEditedSinceGrade =
    gradeResult !== null &&
    lastGradedEssay !== null &&
    !unchanged;
  const handleSelectNextWritingSet = nextWritingSet
    ? () => {
        handleSelectWritingSet(nextWritingSet.id);
        setActiveTab("question");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    : undefined;

  return (
    <div className="min-h-screen bg-[#F5F3EE]">
      <ExamHeader
        activeMode={activeMode}
        onChangeMode={handleChangeMode}
        feedbackLanguage={feedbackLanguage}
        onChangeFeedbackLanguage={handleChangeFeedbackLanguage}
        secondsLeft={secondsLeft}
        isRunning={isRunning}
        onToggleTimer={handleToggleTimer}
        onResetTimer={handleResetTimer}
        onTrySampleWriting={handleTrySampleWriting}
        onTrySampleSpeaking={handleTrySampleSpeaking}
      />

      {/* Mobile Mode Switcher (md:hidden) */}
      <div className="sticky top-14 z-30 border-b border-[#E4E2DC] bg-[#F5F3EE]/95 px-3 pt-2 pb-2 backdrop-blur-sm md:hidden">
        <div
          role="tablist"
          aria-label="Exam mode switcher"
          className="grid grid-cols-2 gap-1 rounded-lg bg-[#EAE7E0] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "speaking"}
            onClick={() => handleChangeMode("speaking")}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-[12px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#141413] ${
              activeMode === "speaking"
                ? "bg-white text-[#141413] shadow-xs"
                : "text-[#575550] hover:text-[#141413]"
            }`}
          >
            <Mic className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span className="truncate">Speaking</span>
            <span className="shrink-0 rounded bg-[#141413] px-1 py-0.5 text-[9px] leading-none font-bold text-white uppercase">
              NEW
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "writing"}
            onClick={() => handleChangeMode("writing")}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-[12px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#141413] ${
              activeMode === "writing"
                ? "bg-white text-[#141413] shadow-xs"
                : "text-[#575550] hover:text-[#141413]"
            }`}
          >
            <PenLine className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span className="truncate">Writing Q53</span>
          </button>
        </div>
      </div>

      {/* Mobile Panel Tab Switcher (lg:hidden) */}
      <div className="border-b border-[#E4E2DC] bg-white px-3 py-2 lg:hidden">
        <div
          role="tablist"
          aria-label="Exam view switcher"
          className="grid grid-cols-2 gap-1 rounded-lg bg-[#EAE7E0] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "question"}
            onClick={() => setActiveTab("question")}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md text-[13px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#141413] ${
              activeTab === "question"
                ? "bg-white text-[#141413] shadow-xs"
                : "text-[#575550] hover:text-[#141413]"
            }`}
          >
            <FileQuestion className="h-3.5 w-3.5" strokeWidth={2} />
            Question
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "answer"}
            onClick={() => setActiveTab("answer")}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md text-[13px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-[#141413] ${
              activeTab === "answer"
                ? "bg-white text-[#141413] shadow-xs"
                : "text-[#575550] hover:text-[#141413]"
            }`}
          >
            {activeMode === "speaking" ? (
              <>
                <Mic className="h-3.5 w-3.5" strokeWidth={2} />
                Speak
                {speakingHasAudio && (
                  <span className="ml-0.5 rounded-full bg-[#ECFDF5] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#059669]">
                    Ready
                  </span>
                )}
              </>
            ) : (
              <>
                <PenLine className="h-3.5 w-3.5" strokeWidth={2} />
                Write
                {trimmedEssayLength > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums ${
                      trimmedEssayLength >= activeWritingQuestion.minChars &&
                      trimmedEssayLength <= activeWritingQuestion.maxChars
                        ? "bg-[#ECFDF5] text-[#059669]"
                        : trimmedEssayLength > activeWritingQuestion.maxChars
                          ? "bg-[#FEF2F2] text-[#DC2626]"
                          : "bg-[#EFF6FF] text-[#1D4ED8]"
                    }`}
                  >
                    {trimmedEssayLength}
                  </span>
                )}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] px-3 py-4 sm:px-5 sm:py-6 lg:px-6 lg:py-7">
        {activeMode === "speaking" ? (
          <SpeakingSimulator
            activeMobileTab={activeTab}
            sampleTriggerCount={speakingSampleTrigger}
            feedbackLanguage={feedbackLanguage}
            onAudioReadyChange={handleSpeakingAudioChange}
            onFocusSpeakTab={() => {
              setActiveTab("answer");
              if (typeof window !== "undefined" && window.innerWidth < 1024) {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          />
        ) : (
          <>
            {/* Mobile Writing format badge */}
            <div className="mb-3 flex items-center justify-between sm:hidden">
              <span className="inline-flex items-center rounded-full border border-[#E4E2DC] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#141413]">
                {activeWritingQuestion.formatLabel}
              </span>
              <span className="text-[11.5px] font-medium text-[#575550] tabular-nums">
                {activeWritingQuestion.points} pts ·{" "}
                {activeWritingQuestion.minChars}–
                {activeWritingQuestion.maxChars} chars
              </span>
            </div>

            {/* Unblurred Writing Set Selector Bar + Q54 Teaser Chip */}
            <div
              role="tablist"
              aria-label="Writing practice sets"
              className="mb-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E4E2DC] bg-white px-3.5 py-2.5 sm:px-4"
            >
              {WRITING_SET_OPTIONS.map((option) => {
                const locked = LOCKED_WRITING_IDS.has(option.id);
                const active =
                  option.id === activeWritingQuestion.id &&
                  writingLockedTeaser === null;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectWritingSet(option.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] ${
                      active
                        ? "bg-[#141413] text-white shadow-xs"
                        : "border border-[#E4E2DC] bg-white text-[#575550] hover:border-[#141413]/35 hover:text-[#141413]"
                    }`}
                  >
                    {locked && (
                      <Lock
                        aria-hidden="true"
                        className={`h-3 w-3 shrink-0 ${
                          active ? "text-[#E8C58E]" : "text-[#8C8982]"
                        }`}
                        strokeWidth={2.2}
                      />
                    )}
                    <span>{option.label}</span>
                  </button>
                );
              })}

              <span
                aria-hidden="true"
                className="hidden h-4 w-px bg-[#E4E2DC] sm:mx-0.5 sm:block"
              />

              <button
                type="button"
                aria-pressed={writingLockedTeaser === "q54"}
                onClick={handleSelectQ54Teaser}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] ${
                  writingLockedTeaser === "q54"
                    ? "border-[#141413] bg-[#141413] text-[#E8C58E] shadow-xs"
                    : "border-[#D9A760]/45 bg-[#FAF4E8] text-[#805C22] hover:border-[#B48A45] hover:bg-[#F5EBD6]"
                }`}
              >
                <Lock aria-hidden="true" className="h-3 w-3 shrink-0" strokeWidth={2.2} />
                <span>Q54 Essay (50 pts)</span>
              </button>
            </div>

            {/* 50:50 Desktop Split Grid (blurred when locked) */}
            <div className="relative">
              <div
                aria-hidden={isWritingLocked || undefined}
                inert={isWritingLocked || undefined}
                className={`grid grid-cols-1 items-start gap-5 transition-[filter] duration-200 lg:grid-cols-2 lg:gap-6 ${
                  isWritingLocked
                    ? "pointer-events-none min-h-[360px] blur-sm select-none"
                    : ""
                }`}
              >
                <div
                  className={
                    activeTab === "question" ? "block" : "hidden lg:block"
                  }
                >
                  <QuestionPanel
                    question={activeWritingQuestion}
                    notes={notes}
                    onChangeNotes={setNotes}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("answer");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141413] px-5 text-[14px] font-semibold text-[#F5F3EE] shadow-xs transition-all duration-200 hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] active:scale-[0.99] motion-reduce:transition-none lg:hidden"
                  >
                    <PenLine className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Write Your Essay</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    >
                      →
                    </span>
                  </button>
                </div>

              <div
                className={
                  activeTab === "answer"
                    ? "block lg:h-full"
                    : "hidden lg:block lg:h-full"
                }
              >
                {/* Mobile Compact Chart & Data Summary Accordion */}
                <div className="mb-3 overflow-hidden rounded-xl border border-[#E4E2DC] bg-white lg:hidden">
                  <button
                    type="button"
                    onClick={() => setIsMobileDataOpen((prev) => !prev)}
                    aria-expanded={isMobileDataOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-[#FAF9F6]"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-[12.5px] font-semibold text-[#141413]">
                      <TrendingUp
                        className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]"
                        strokeWidth={2}
                      />
                      <span className="truncate">
                        View Chart &amp; Data Summary
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono text-[11px] font-medium text-[#575550] tabular-nums">
                        {isComparisonWriting
                          ? `${activeWritingQuestion.chartData[0].year.replace("년", "")} → ${activeWritingQuestion.chartData[1].year.replace("년", "")}`
                          : `${activeWritingQuestion.chartData[0].value}${activeWritingQuestion.metricUnit} → ${activeWritingQuestion.chartData[activeWritingQuestion.chartData.length - 1].value}${activeWritingQuestion.metricUnit}`}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#575550] transition-transform duration-200 ${
                          isMobileDataOpen ? "rotate-180" : ""
                        }`}
                        strokeWidth={2}
                      />
                    </span>
                  </button>

                  {isMobileDataOpen && (
                    <div className="space-y-2.5 border-t border-[#E4E2DC] bg-[#F5F3EE]/70 px-3.5 py-3 text-[12.5px] leading-[1.55] text-[#141413]">
                      <p className="font-kr text-[11.5px] font-medium text-[#575550]">
                        조사기관: {activeWritingQuestion.source}
                      </p>

                      {isComparisonWriting ? (
                        <div className="space-y-1.5 rounded-lg border border-[#E4E2DC] bg-white px-2.5 py-2">
                          {Array.from(
                            activeWritingQuestion.chartData.reduce(
                              (acc, point) => {
                                const key = point.category ?? point.year;
                                const list = acc.get(key) ?? [];
                                list.push(point);
                                acc.set(key, list);
                                return acc;
                              },
                              new Map<
                                string,
                                (typeof activeWritingQuestion.chartData)[number][]
                              >()
                            )
                          ).map(([category, pts]) => {
                            const before = pts[0];
                            const after = pts[1] ?? pts[0];
                            const delta = after.value - before.value;
                            return (
                              <div
                                key={category}
                                className="flex flex-wrap items-center justify-between gap-1 text-[12px]"
                              >
                                <span className="font-kr font-semibold text-[#141413]">
                                  {category}
                                </span>
                                <span className="font-mono text-[11.5px] text-[#575550] tabular-nums">
                                  {before.year.replace("년", "")}: {before.value}
                                  {activeWritingQuestion.metricUnit} →{" "}
                                  {after.year.replace("년", "")}: {after.value}
                                  {activeWritingQuestion.metricUnit}{" "}
                                  <span
                                    className={`font-semibold ${
                                      delta > 0
                                        ? "text-[#059669]"
                                        : delta < 0
                                          ? "text-[#DC2626]"
                                          : "text-[#575550]"
                                    }`}
                                  >
                                    ({delta > 0 ? "+" : ""}
                                    {delta}
                                    {activeWritingQuestion.metricUnit}p)
                                  </span>
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-white px-2.5 py-2">
                          <span className="font-mono text-[12px] font-semibold text-[#141413] tabular-nums">
                            {activeWritingQuestion.chartData
                              .map(
                                (point) =>
                                  `${point.year.replace("년", "")}: ${point.value}${activeWritingQuestion.metricUnit}`
                              )
                              .join(" → ")}
                          </span>
                          <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#1D4ED8] tabular-nums">
                            ({activeWritingQuestion.changeSummary.split(" ")[0]})
                          </span>
                        </div>
                      )}

                      <div className="space-y-1">
                        <p className="font-kr text-[11.5px] font-semibold text-[#575550]">
                          {isComparisonWriting ? "변화 원인" : "증가 원인"}
                        </p>
                        <ul className="font-kr space-y-1">
                          {activeWritingQuestion.causes.map((cause, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8]"
                              />
                              <span>{cause}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1 border-t border-[#E4E2DC] pt-2">
                        <p className="font-kr text-[11.5px] font-semibold text-[#575550]">
                          향후 전망
                        </p>
                        <p className="font-kr flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#059669]"
                          />
                          <span>{activeWritingQuestion.outlook}</span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <WritingPanel
                  essay={essay}
                  onChangeEssay={handleChangeEssay}
                  onGrade={handleGradeWriting}
                  gradeError={gradeError}
                  isGrading={isGrading}
                  submitHint={submitHint}
                  loadingStep={loadingStep}
                  loadingSteps={GRADING_STEPS}
                  minTarget={activeWritingQuestion.minChars}
                  maxTarget={activeWritingQuestion.maxChars}
                />
              </div>
              </div>

              {isWritingLocked && (
                <LockedPreviewOverlay
                  badgeLabel={
                    writingLockedTeaser === "q54"
                      ? "Q54 ESSAY · 50 PTS"
                      : "SET 3 PREVIEW"
                  }
                  title={
                    writingLockedTeaser === "q54"
                      ? "Full Q54 Essay Practice"
                      : "Set 3 · Korea Travel Trend"
                  }
                  onReserveClick={scrollToWritingEarlyBird}
                  onBackToFree={() => handleSelectWritingSet(WRITING_QUESTIONS[0].id)}
                />
              )}
            </div>

            {/* Grading Results Section */}
            {gradeResult && !isWritingLocked ? (
              <GradeResultsSection
                result={gradeResult}
                isTranslating={isRetranslating}
                previousScore={previousWritingScore}
                isEssayEdited={isEssayEditedSinceGrade}
                onSelectNextSet={handleSelectNextWritingSet}
                feedbackLanguage={feedbackLanguage}
                modelAnswerBreakdown={activeWritingQuestion.modelAnswerBreakdown}
                referenceModelAnswer={activeWritingQuestion.modelAnswer}
              />
            ) : isWritingLocked ? (
              <div id="writing-early-bird-section" className="mt-8 scroll-mt-24">
                <EarlyBirdCard
                  idPrefix="writing-early-bird"
                  source="practice-writing-locked"
                />
              </div>
            ) : (
              <footer className="mt-8 pb-4 text-center text-[12px] text-[#575550]">
                AI-estimated score for practice only. Not affiliated with NIIED.
              </footer>
            )}
          </>
        )}
      </main>
    </div>
  );
}
