"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import type { SpeakingGradeResult } from "@/types/speaking";
import { post } from "@/lib/post";
import {
  SPEAKING_TASK4_QUESTION,
  createMockSpeakingResult,
} from "@/data/mockSpeaking";
import type { FeedbackLanguage } from "@/components/ExamHeader";
import { ScratchpadAccordion } from "@/components/ScratchpadAccordion";
import { SpeakingResultsSection } from "@/components/SpeakingResultsSection";

interface SpeakingSimulatorProps {
  activeMobileTab: "question" | "answer";
  sampleTriggerCount: number;
  feedbackLanguage: FeedbackLanguage;
  onAudioReadyChange?: (hasAudio: boolean, durationSeconds: number) => void;
}

type Stage = "prep" | "speak";

const SPEAKING_LOADING_STEPS = [
  "Listening to Korean audio...",
  "Checking pronunciation & fluency...",
  "Generating native coaching...",
] as const;

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Generates a lightweight valid WAV Blob (short soft chime + silence) so
 * <audio controls> works reliably for the 1-click sample demo with zero network calls.
 */
function createSampleWavBlob(): Blob {
  const sampleRate = 8000;
  const durationSeconds = 3;
  const numSamples = sampleRate * durationSeconds;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    // Gentle two-note soft cue in the first 0.6s, then quiet room tone
    let sample = 0;
    if (t < 0.28) {
      const env = Math.sin((t / 0.28) * Math.PI);
      sample = Math.sin(2 * Math.PI * 440 * t) * 0.08 * env;
    } else if (t >= 0.32 && t < 0.62) {
      const env = Math.sin(((t - 0.32) / 0.3) * Math.PI);
      sample = Math.sin(2 * Math.PI * 554.37 * (t - 0.32)) * 0.08 * env;
    }
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}

export function SpeakingSimulator({
  activeMobileTab,
  sampleTriggerCount,
  feedbackLanguage,
  onAudioReadyChange,
}: SpeakingSimulatorProps) {
  const question = SPEAKING_TASK4_QUESTION;

  // Stage timer (Prep 70s -> Speak 80s)
  const [stage, setStage] = useState<Stage>("prep");
  const [stageSecondsLeft, setStageSecondsLeft] = useState(
    question.prepSeconds
  );
  const [stageRunning, setStageRunning] = useState(false);

  // Scratchpad notes
  const [notes, setNotes] = useState("");

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [usedSampleAudio, setUsedSampleAudio] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  // Grading state
  const [isGrading, setIsGrading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<SpeakingGradeResult | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordingRef = useRef<Blob | null>(null);
  const audioVersion = useRef(0);
  const recordIntervalRef = useRef<number | null>(null);
  const gradingTimersRef = useRef<number[]>([]);
  const audioUrlRef = useRef<string | null>(null);
  const recordedSecondsRef = useRef(0);
  const lastHandledSampleTriggerRef = useRef(0);

  const updateAudioUrl = useCallback((nextUrl: string | null) => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
    }
    audioUrlRef.current = nextUrl;
    setAudioUrl(nextUrl);
  }, []);

  const stopMediaTracks = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const clearRecordInterval = useCallback(() => {
    if (recordIntervalRef.current !== null) {
      window.clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
  }, []);

  // Notify parent for mobile tab pill badge
  useEffect(() => {
    onAudioReadyChange?.(Boolean(audioUrl), recordedSeconds);
  }, [audioUrl, recordedSeconds, onAudioReadyChange]);

  // Prep -> Speak countdown interval
  useEffect(() => {
    if (!stageRunning) return;

    const id = window.setInterval(() => {
      setStageSecondsLeft((prev) => {
        if (prev <= 1) {
          if (stage === "prep") {
            setStage("speak");
            return question.speakSeconds;
          }
          setStageRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [stageRunning, stage, question.speakSeconds]);

  const invalidateRecording = useCallback(() => {
    audioVersion.current++;
    recordingRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      invalidateRecording();
      clearRecordInterval();
      stopMediaTracks();
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      gradingTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [clearRecordInterval, stopMediaTracks, invalidateRecording]);

  const stopRecording = useCallback(() => {
    clearRecordInterval();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === "recording") {
      recorder.stop();
    } else {
      stopMediaTracks();
    }
    setIsRecording(false);
  }, [clearRecordInterval, stopMediaTracks]);

  const handleLoadSample = useCallback(() => {
    invalidateRecording();
    gradingTimersRef.current.forEach(id => window.clearTimeout(id));
    setIsGrading(false);
    if (isRecording) {
      stopRecording();
      stopMediaTracks();
    }
    setMicError(null);
    setResult(createMockSpeakingResult(question.sampleDurationSeconds, true));
    window.requestAnimationFrame(() => {
      document.getElementById("speaking-results")?.scrollIntoView({ behavior: "smooth" });
    });
    setStageRunning(false);

    const wavBlob = createSampleWavBlob();
    const url = URL.createObjectURL(wavBlob);
    updateAudioUrl(url);
    setUsedSampleAudio(true);
    setRecordedSeconds(question.sampleDurationSeconds);
    recordedSecondsRef.current = question.sampleDurationSeconds;
  }, [
    isRecording,
    invalidateRecording,
    stopRecording,
    stopMediaTracks,
    updateAudioUrl,
    question.sampleDurationSeconds,
  ]);

  // Listen to header "Try Sample Speaking" trigger
  useEffect(() => {
    if (
      sampleTriggerCount > 0 &&
      sampleTriggerCount !== lastHandledSampleTriggerRef.current
    ) {
      lastHandledSampleTriggerRef.current = sampleTriggerCount;
      // Schedule via microtask so state updates stay clean
      queueMicrotask(() => {
        handleLoadSample();
      });
    }
  }, [sampleTriggerCount, handleLoadSample]);

  const handleStartRecording = async () => {
    if (isGrading || isRecording) return;
    setMicError(null);
    setResult(null);

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(
        "Your browser does not support microphone recording here. You can still test the full experience using the sample speaking demo below."
      );
      return;
    }

    const version = ++audioVersion.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (version !== audioVersion.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      mediaStreamRef.current = stream;

      const mimeCandidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ];
      const supportedMime = mimeCandidates.find((type) =>
        MediaRecorder.isTypeSupported(type)
      );

      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);

      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        if (version !== audioVersion.current) return;
        const blobType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunks, { type: blobType });
        if (blob.size > 0) {
          recordingRef.current = blob;
          const url = URL.createObjectURL(blob);
          updateAudioUrl(url);
          setUsedSampleAudio(false);
        }
        stopMediaTracks();
        mediaRecorderRef.current = null;
      };

      mediaRecorderRef.current = recorder;
      recorder.start();

      // Switch exam timer directly to Speaking stage when user starts speaking
      setStage("speak");
      setStageSecondsLeft(question.speakSeconds);
      setStageRunning(false);

      updateAudioUrl(null);
      setUsedSampleAudio(false);
      setRecordedSeconds(0);
      recordedSecondsRef.current = 0;
      setIsRecording(true);

      recordIntervalRef.current = window.setInterval(() => {
        recordedSecondsRef.current += 1;
        setRecordedSeconds(recordedSecondsRef.current);
        if (recordedSecondsRef.current >= question.speakSeconds) {
          stopRecording();
        }
      }, 1000);
    } catch {
      if (version !== audioVersion.current) return;
      stopMediaTracks();
      setMicError(
        "Microphone access was denied or no microphone was detected. Allow mic permission in your browser settings, or click 'Try Sample Speaking' to preview the AI grading report."
      );
    }
  };

  const handleResetRecording = () => {
    invalidateRecording();
    if (isRecording) stopRecording();
    updateAudioUrl(null);
    setUsedSampleAudio(false);
    setRecordedSeconds(0);
    recordedSecondsRef.current = 0;
    setResult(null);
    setMicError(null);
  };

  const handleResetStageTimer = () => {
    setStageRunning(false);
    setStage("prep");
    setStageSecondsLeft(question.prepSeconds);
  };

  const handleSkipToSpeak = () => {
    setStage("speak");
    setStageSecondsLeft(question.speakSeconds);
    setStageRunning(true);
  };

  const handleGradeSpeaking = async () => {
    if (!audioUrl || isGrading || isRecording) return;
    if (usedSampleAudio) return handleLoadSample();
    const audio = recordingRef.current;
    if (!audio) return;
    const version = audioVersion.current;
    setMicError(null);

    gradingTimersRef.current.forEach((id) => window.clearTimeout(id));
    gradingTimersRef.current = [];

    setIsGrading(true);
    setLoadingStep(0);
    setResult(null);

    const t1 = window.setTimeout(() => setLoadingStep(1), 850);
    const t2 = window.setTimeout(() => setLoadingStep(2), 1700);
    gradingTimersRef.current = [t1, t2];
    try {
      const form = new FormData();
      form.append("audio", audio, "recording");
      form.append("durationSec", String(Math.max(1, recordedSeconds)));
      form.append("questionId", question.id);
      form.append("feedbackLanguage", feedbackLanguage);
      const grade = await post<SpeakingGradeResult>("/api/grade-speaking", form);
      if (version !== audioVersion.current) return;
      setResult(grade);

      window.requestAnimationFrame(() => {
        const el = document.getElementById("speaking-results");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } catch (error) {
      if (version === audioVersion.current) {
        setMicError(error instanceof Error ? error.message : "Please try again.");
      }
    } finally {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (version === audioVersion.current) setIsGrading(false);
    }
  };

  const stageDuration =
    stage === "prep" ? question.prepSeconds : question.speakSeconds;
  const stageProgressPct = Math.min(
    100,
    ((stageDuration - stageSecondsLeft) / stageDuration) * 100
  );
  const recordProgressPct = Math.min(
    100,
    (recordedSeconds / question.speakSeconds) * 100
  );

  return (
    <div className="space-y-6">
      {/* 50:50 Desktop Split */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
        {/* LEFT PANEL: Task 6 Prompt + 2-Stage Timer + Scratchpad */}
        <section
          aria-label="Speaking question prompt"
          className={
            activeMobileTab === "question"
              ? "flex flex-col gap-4"
              : "hidden flex-col gap-4 lg:flex"
          }
        >
          <div className="rounded-xl border border-[#E4E2DC] bg-white">
            {/* Metadata Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E2DC] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-[#141413] px-2 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-white tabular-nums">
                  TASK {question.taskNumber}
                </span>
                <span className="text-[12.5px] font-medium text-[#575550] tabular-nums">
                  Prep {question.prepSeconds}s · Speak {question.speakSeconds}s
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-0.5 text-[11px] font-medium text-[#575550]">
                <Volume2 className="h-3 w-3 text-[#141413]" strokeWidth={2} />
                {question.taskTypeKo} · {question.taskTypeEn}
              </span>
            </div>

            {/* 2-Stage Timer Bar (Prep 01:10 -> Speak 01:20) */}
            <div className="border-b border-[#E4E2DC] bg-[#F5F3EE] px-4 py-3.5 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <span
                    className={`rounded-md px-2 py-1 tabular-nums transition-colors ${
                      stage === "prep"
                        ? "bg-[#141413] text-white"
                        : "bg-white text-[#575550] ring-1 ring-[#E4E2DC]"
                    }`}
                  >
                    1. Prep {formatTimer(question.prepSeconds)}
                  </span>
                  <ArrowRight className="h-3 w-3 text-[#8C8982]" strokeWidth={2} />
                  <span
                    className={`rounded-md px-2 py-1 tabular-nums transition-colors ${
                      stage === "speak"
                        ? "bg-[#1D4ED8] text-white"
                        : "bg-white text-[#575550] ring-1 ring-[#E4E2DC]"
                    }`}
                  >
                    2. Speak {formatTimer(question.speakSeconds)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Clock
                    className={`h-3.5 w-3.5 ${
                      stage === "speak" && stageSecondsLeft <= 10
                        ? "text-[#DC2626]"
                        : "text-[#575550]"
                    }`}
                    strokeWidth={2}
                  />
                  <span
                    className={`font-mono text-[16px] font-bold tabular-nums ${
                      stage === "speak" && stageSecondsLeft <= 10
                        ? "text-[#DC2626]"
                        : "text-[#141413]"
                    }`}
                  >
                    {formatTimer(stageSecondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStageRunning((prev) => !prev)}
                    disabled={stage === "speak" && stageSecondsLeft === 0}
                    aria-label={stageRunning ? "Pause stage timer" : "Start stage timer"}
                    className="ml-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#E4E2DC] bg-white text-[#575550] transition-colors hover:bg-[#FAF9F6] hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {stageRunning ? (
                      <Pause className="h-3.5 w-3.5" strokeWidth={2} />
                    ) : (
                      <Play className="h-3.5 w-3.5" strokeWidth={2} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetStageTimer}
                    aria-label="Reset prep timer"
                    title="Reset to 01:10 Prep"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#E4E2DC] bg-white text-[#575550] transition-colors hover:bg-[#FAF9F6] hover:text-[#141413]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E4E2DC]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      stage === "prep" ? "bg-[#141413]" : "bg-[#1D4ED8]"
                    }`}
                    style={{ width: `${stageProgressPct}%` }}
                  />
                </div>
                {stage === "prep" && (
                  <button
                    type="button"
                    onClick={handleSkipToSpeak}
                    className="shrink-0 cursor-pointer text-[11.5px] font-semibold text-[#141413] underline-offset-2 hover:underline"
                  >
                    Skip Prep
                  </button>
                )}
              </div>
            </div>

            {/* Prompt Card */}
            <div className="space-y-4 p-4 sm:p-5">
              <div>
                <h2 className="font-kr text-[17px] leading-snug font-bold text-[#141413] sm:text-[18px]">
                  {question.titleKo}
                </h2>
                <p className="mt-1 text-[12.5px] text-[#575550]">
                  {question.titleEn}
                </p>
              </div>

              <div className="rounded-lg border border-[#D8D5CD] bg-[#F5F3EE] p-4">
                <p className="font-kr text-[14.5px] leading-[1.75] text-[#141413]">
                  {question.scenarioKo}
                </p>
                <p className="font-kr mt-2.5 border-t border-[#E4E2DC] pt-2.5 text-[14.5px] leading-[1.75] font-medium text-[#141413]">
                  {question.instructionKo}
                </p>
              </div>

              <p className="text-[12.5px] leading-[1.55] text-[#575550]">
                {question.instructionEn}
              </p>

              {/* Key Checkpoints */}
              <div className="rounded-lg border border-[#E4E2DC] bg-white p-3.5 sm:p-4">
                <p className="mb-2.5 text-[11.5px] font-semibold tracking-[0.04em] text-[#575550] uppercase">
                  Key Speaking Checkpoints
                </p>
                <ul className="space-y-2">
                  {question.checkpoints.map((cp, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F5F3EE] text-[11px] font-bold text-[#141413] ring-1 ring-[#E4E2DC] tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-kr text-[13.5px] font-semibold text-[#141413]">
                          {cp.labelKo}
                        </p>
                        <p className="text-[12px] text-[#575550]">{cp.labelEn}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <ScratchpadAccordion
            notes={notes}
            onChangeNotes={setNotes}
            placeholder={"예) 장점: 대기 시간 단축, 심야 이용 편리\n문제점: 어르신 키오스크 사용 어려움, 화면 복잡\n의견: 큰 글씨·음성 안내 확대 + 직원 도움 병행"}
          />
        </section>

        {/* RIGHT PANEL: Voice Recording Studio */}
        <section
          aria-label="Voice recording panel"
          className={
            activeMobileTab === "answer"
              ? "flex h-full flex-col rounded-xl border border-[#E4E2DC] bg-white"
              : "hidden h-full flex-col rounded-xl border border-[#E4E2DC] bg-white lg:flex"
          }
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E2DC] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <Mic className="h-4 w-4 text-[#141413]" strokeWidth={2} />
              <h2 className="text-[13.5px] font-semibold text-[#141413]">
                Your Spoken Response
              </h2>
            </div>
          </div>

          {/* Studio Body */}
          <div className="flex flex-1 flex-col justify-between gap-5 p-4 sm:p-6">
            {/* Permission Error Alert */}
            {micError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-[13px] leading-[1.55] text-[#991B1B]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]"
                  strokeWidth={2}
                />
                <div className="space-y-2">
                  <p>{micError}</p>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[12px] font-semibold text-[#141413] ring-1 ring-[#E4E2DC] transition-colors hover:bg-[#F5F3EE]"
                  >
                    <Headphones className="h-3.5 w-3.5" strokeWidth={2} />
                    Try Sample Speaking Instead
                  </button>
                </div>
              </div>
            )}

            {/* Central Recording Canvas */}
            <div className="flex min-h-[290px] flex-1 flex-col items-center justify-center rounded-xl border border-[#E4E2DC] bg-[#F5F3EE] px-4 py-8 text-center sm:px-6 lg:min-h-[340px]">
              {isRecording ? (
                <div className="flex w-full max-w-sm flex-col items-center gap-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 text-[12px] font-semibold text-[#DC2626]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#DC2626]" />
                    Recording live...
                  </div>

                  {/* Subtle CSS waveform bars */}
                  <div
                    aria-hidden="true"
                    className="flex h-12 items-center justify-center gap-1.5"
                  >
                    {[0.35, 0.7, 1, 0.55, 0.9, 0.6, 0.85, 0.45, 0.75].map(
                      (scale, idx) => (
                        <span
                          key={idx}
                          className="animate-mic-wave w-1.5 rounded-full bg-[#DC2626]"
                          style={{
                            height: `${Math.round(scale * 42)}px`,
                            animationDelay: `${idx * 0.09}s`,
                          }}
                        />
                      )
                    )}
                  </div>

                  <div className="font-mono text-[32px] font-bold tracking-tight text-[#141413] tabular-nums">
                    {formatTimer(recordedSeconds)}
                    <span className="text-[18px] font-medium text-[#8C8982]">
                      {" "}
                      / {formatTimer(question.speakSeconds)}
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E2DC]">
                    <div
                      className="h-full rounded-full bg-[#DC2626] transition-all duration-300"
                      style={{ width: `${recordProgressPct}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#DC2626] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    Stop Recording
                  </button>
                </div>
              ) : audioUrl ? (
                <div className="flex w-full max-w-md flex-col items-center gap-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[12px] font-semibold text-[#059669]">
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.25} />
                    {usedSampleAudio
                      ? "Sample Speaking Audio Loaded (Level 4 Demo)"
                      : "Recording Captured"}
                  </div>

                  <div className="font-mono text-[28px] font-bold tracking-tight text-[#141413] tabular-nums">
                    {formatTimer(recordedSeconds)}
                    <span className="ml-1.5 font-sans text-[13px] font-medium text-[#575550]">
                      {usedSampleAudio ? "demo length" : "recorded"}
                    </span>
                  </div>

                  <div className="w-full rounded-xl border border-[#E4E2DC] bg-white p-3.5">
                    <audio
                      controls
                      src={audioUrl}
                      className="h-10 w-full"
                      aria-label="Spoken response playback"
                    />
                    {usedSampleAudio && (
                      <p className="mt-2 text-[11.5px] text-[#575550]">
                        The sample chime stays in your browser. The report uses
                        the Level 4 sample transcript.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleStartRecording}
                      disabled={isGrading}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E4E2DC] bg-white px-4 text-[12.5px] font-semibold text-[#141413] transition-colors hover:border-[#141413]/40 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Mic className="h-3.5 w-3.5 text-[#1D4ED8]" strokeWidth={2} />
                      {usedSampleAudio ? "Record My Own" : "Re-record"}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetRecording}
                      disabled={isGrading}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-transparent px-3 text-[12.5px] font-medium text-[#575550] transition-colors hover:bg-white hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex max-w-sm flex-col items-center gap-4">
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    disabled={isGrading}
                    aria-label="Start recording answer"
                    className="group flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-[#1D4ED8] text-white shadow-sm transition-all hover:scale-[1.03] hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Mic className="h-8 w-8" strokeWidth={1.85} />
                  </button>

                  <div className="space-y-1">
                    <p className="text-[16px] font-semibold text-[#141413]">
                      Ready to record your answer
                    </p>
                    <p className="text-[13px] leading-[1.55] text-[#575550]">
                      Speak naturally in Korean for up to 80 seconds. Your audio
                      is sent to our AI grading engine when you request grading.
                    </p>
                    <p className="text-[12px] leading-[1.5] text-[#575550]">
                      Audio is processed in real time and never stored.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#141413] px-6 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#2C2C2A]"
                  >
                    <Mic className="h-4 w-4" strokeWidth={2} />
                    Record Answer
                  </button>

                  <div className="flex w-full items-center gap-3 pt-1">
                    <span className="h-px flex-1 bg-[#E4E2DC]" />
                    <span className="text-[11px] font-medium text-[#8C8982]">
                      NO MIC?
                    </span>
                    <span className="h-px flex-1 bg-[#E4E2DC]" />
                  </div>

                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E4E2DC] bg-white px-4 text-[12.5px] font-semibold text-[#141413] transition-colors hover:border-[#141413]/40"
                  >
                    <Headphones className="h-3.5 w-3.5 text-[#575550]" strokeWidth={2} />
                    Try Sample Speaking (1-Click Demo)
                  </button>
                </div>
              )}
            </div>

            {/* Footer tips */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#575550]">
              <span>Recommended: 60–80s response · Formal -ㅂ니다/습니다</span>
              <span className="tabular-nums">
                Max recording: {formatTimer(question.speakSeconds)}
              </span>
            </div>
          </div>

          {/* CTA Footer */}
          <div className="border-t border-[#E4E2DC] bg-[#F5F3EE]/60 px-4 py-3.5 sm:px-5">
            {isGrading ? (
              <div
                className="flex flex-col gap-2.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Loader2
                      className="animate-spin-smooth h-4 w-4 shrink-0 text-[#1D4ED8]"
                      strokeWidth={2.25}
                    />
                    <span className="truncate text-[13px] font-semibold text-[#1E3A8A]">
                      {SPEAKING_LOADING_STEPS[loadingStep] ??
                        SPEAKING_LOADING_STEPS[0]}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11.5px] font-semibold text-[#1D4ED8] tabular-nums">
                    Step {loadingStep + 1}/{SPEAKING_LOADING_STEPS.length}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {SPEAKING_LOADING_STEPS.map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-1 rounded-full transition-colors duration-300 ${
                        idx <= loadingStep ? "bg-[#1D4ED8]" : "bg-[#BFDBFE]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleGradeSpeaking}
                  disabled={!audioUrl || isRecording}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141413] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:bg-[#E4E2DC] disabled:text-[#8C8982]"
                >
                  <span>Grade My Speaking (Free)</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </button>

                <div className="flex items-center justify-between text-[11.5px] text-[#575550]">
                  {audioUrl ? (
                    <span className="text-[#059669]">
                      {usedSampleAudio ? "Sample coaching report" : "Audio ready · AI coaching report"}
                    </span>
                  ) : (
                    <span>
                      Record your voice or click &quot;Try Sample Speaking&quot; to
                      unlock
                    </span>
                  )}
                  <span className="hidden text-[#8C8982] sm:inline">
                    {usedSampleAudio ? "Demo preview" : "AI voice grading"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Results Section */}
      {result ? (
        <SpeakingResultsSection result={result} />
      ) : (
        <footer className="mt-8 pb-4 text-center text-[12px] text-[#575550]">
          AI-estimated score for practice only. Not affiliated with NIIED.
        </footer>
      )}
    </div>
  );
}
