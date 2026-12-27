"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { FileQuestion, Mic, PenLine } from "lucide-react";
import type { GradeResult } from "@/types/grade";
import { post } from "@/lib/post";
import {
  Q53_QUESTION,
  SAMPLE_ESSAY,
} from "@/data/mockQuestion";
import {
  ExamHeader,
  type FeedbackLanguage,
  type SimulatorMode,
} from "@/components/ExamHeader";
import { QuestionPanel } from "@/components/QuestionPanel";
import { WritingPanel } from "@/components/WritingPanel";
import { GradeResultsSection } from "@/components/GradeResultsSection";
import { SpeakingSimulator } from "@/components/SpeakingSimulator";

const INITIAL_SECONDS = 20 * 60;
const MIN_WRITING_SUBMIT_CHARS = 50;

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
  const [feedbackLanguage, setFeedbackLanguage] = useState<FeedbackLanguage>("en");

  // Writing timer
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [isRunning, setIsRunning] = useState(true);

  // Mobile panel tab per mode
  const [activeTab, setActiveTab] = useState<MobileTab>("question");

  // Writing state
  const [notes, setNotes] = useState("");
  const [essay, setEssay] = useState("");
  const [isGrading, setIsGrading] = useState(false);
  const [gradeError, setGradeError] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);

  // Speaking header sample trigger + mobile badge state
  const [speakingSampleTrigger, setSpeakingSampleTrigger] = useState(0);
  const [speakingHasAudio, setSpeakingHasAudio] = useState(false);

  const timersRef = useRef<number[]>([]);

  // Writing countdown runs only while Writing tab is active
  useEffect(() => {
    if (activeMode !== "writing" || !isRunning || secondsLeft <= 0) return;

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
  }, [activeMode, isRunning, secondsLeft]);

  // Cleanup grading animation timeouts on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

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
    setGradeError("");
    setEssay(SAMPLE_ESSAY);
    setActiveTab("answer");
    setGradeResult(null);
  };

  const handleTrySampleSpeaking = () => {
    setSpeakingSampleTrigger((prev) => prev + 1);
    setActiveTab("answer");
  };

  const handleSpeakingAudioChange = useCallback((hasAudio: boolean) => {
    setSpeakingHasAudio(hasAudio);
  }, []);

  const handleGradeWriting = async () => {
    if (essay.trim().length < MIN_WRITING_SUBMIT_CHARS || isGrading) return;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setIsGrading(true);
    setGradeError("");
    setLoadingStep(0);
    setGradeResult(null);

    const t1 = window.setTimeout(() => setLoadingStep(1), 850);
    const t2 = window.setTimeout(() => setLoadingStep(2), 1700);
    timersRef.current = [t1, t2];
    try {
      setGradeResult(await post<GradeResult>("/api/grade", {
        essay,
        questionId: Q53_QUESTION.id,
        elapsedSeconds: INITIAL_SECONDS - secondsLeft,
        feedbackLanguage,
      }));

      window.requestAnimationFrame(() => {
        const el = document.getElementById("grade-results");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } catch (error) {
      setGradeError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      timersRef.current.forEach(id => window.clearTimeout(id));
      setIsGrading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3EE]">
      <ExamHeader
        activeMode={activeMode}
        onChangeMode={handleChangeMode}
        feedbackLanguage={feedbackLanguage}
        onChangeFeedbackLanguage={setFeedbackLanguage}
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
                {essay.length > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums ${
                      essay.length >= Q53_QUESTION.minChars &&
                      essay.length <= Q53_QUESTION.maxChars
                        ? "bg-[#ECFDF5] text-[#059669]"
                        : essay.length > Q53_QUESTION.maxChars
                          ? "bg-[#FEF2F2] text-[#DC2626]"
                          : "bg-[#EFF6FF] text-[#1D4ED8]"
                    }`}
                  >
                    {essay.length}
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
          />
        ) : (
          <>
            {/* Mobile Writing format badge */}
            <div className="mb-3 flex items-center justify-between sm:hidden">
              <span className="inline-flex items-center rounded-full border border-[#E4E2DC] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#141413]">
                {Q53_QUESTION.formatLabel}
              </span>
              <span className="text-[11.5px] font-medium text-[#575550] tabular-nums">
                {Q53_QUESTION.points} pts · {Q53_QUESTION.minChars}–
                {Q53_QUESTION.maxChars} chars
              </span>
            </div>

            {/* 50:50 Desktop Split Grid */}
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
              <div
                className={
                  activeTab === "question" ? "block" : "hidden lg:block"
                }
              >
                <QuestionPanel
                  question={Q53_QUESTION}
                  notes={notes}
                  onChangeNotes={setNotes}
                />
              </div>

              <div
                className={
                  activeTab === "answer"
                    ? "block lg:h-full"
                    : "hidden lg:block lg:h-full"
                }
              >
                <WritingPanel
                  essay={essay}
                  onChangeEssay={setEssay}
                  onGrade={handleGradeWriting}
                  isGrading={isGrading}
                  loadingStep={loadingStep}
                  loadingSteps={GRADING_STEPS}
                  minTarget={Q53_QUESTION.minChars}
                  maxTarget={Q53_QUESTION.maxChars}
                />
              </div>
            </div>

            {/* Grading Results Section */}
            {gradeResult ? (
              <GradeResultsSection result={gradeResult} />
            ) : (
              <footer className="mt-8 pb-4 text-center text-[12px] text-[#575550]">
                {gradeError ? <span role="alert">{gradeError}</span> :
                  "AI-estimated score for practice only. Not affiliated with NIIED."}
              </footer>
            )}
          </>
        )}
      </main>
    </div>
  );
}
