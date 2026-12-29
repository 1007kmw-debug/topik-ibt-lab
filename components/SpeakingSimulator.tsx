"use client";

import { trackEvent } from "@/lib/analytics";

import { breakdownLabels } from "@/lib/modelAnswerBreakdown";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Headphones,
  Loader2,
  Lock,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import type { SpeakingGradeResult } from "@/types/speaking";
import { post, useGradingGuard } from "@/lib/post";
import {
  getLocalizedSpeakingDemo,
  SPEAKING_QUESTIONS,
} from "@/data/mockSpeaking";
import type { FeedbackLanguage } from "@/components/ExamHeader";
import { ScratchpadAccordion } from "@/components/ScratchpadAccordion";
import { SpeakingResultsSection } from "@/components/SpeakingResultsSection";
import { EarlyBirdCard } from "@/components/EarlyBirdCard";
import { LockedPreviewOverlay } from "@/components/LockedPreviewOverlay";

interface SpeakingSimulatorProps {
  activeMobileTab: "question" | "answer";
  sampleTriggerCount: number;
  feedbackLanguage: FeedbackLanguage;
  onAudioReadyChange?: (hasAudio: boolean, durationSeconds: number) => void;
  onFocusSpeakTab?: () => void;
}

type Stage = "prep" | "speak";

const speakingLastScoreKey = (questionId: string) =>
  `maru_last_speaking_score_${questionId}`;

const SPEAKING_SET_LABELS: Record<string, string> = {
  "task6-kiosk": "Set 1 · Kiosks",
  "task6-remote": "Set 2 · Remote Work",
  "task6-early-edu": "Set 3 · Early Language",
};

const LOCKED_SPEAKING_IDS = new Set(["task6-early-edu"]);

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
  onFocusSpeakTab,
}: SpeakingSimulatorProps) {
  const [selectedQuestionId, setSelectedQuestionId] = useState(
    SPEAKING_QUESTIONS[0].id
  );
  const [lockedTeaser, setLockedTeaser] = useState<"tasks-1-5" | null>(null);
  const question =
    SPEAKING_QUESTIONS.find((q) => q.id === selectedQuestionId) ??
    SPEAKING_QUESTIONS[0];
  const isLocked =
    LOCKED_SPEAKING_IDS.has(question.id) || lockedTeaser !== null;

  // Stage timer (Prep 70s -> Speak 80s)
  const [stage, setStage] = useState<Stage>("prep");
  const [stageSecondsLeft, setStageSecondsLeft] = useState(
    question.prepSeconds
  );
  const [stageRunning, setStageRunning] = useState(false);
  const [isExamSimulation, setIsExamSimulation] = useState(false);
  const [isMobilePromptOpen, setIsMobilePromptOpen] = useState(false);

  // Scratchpad notes
  const [notes, setNotes] = useState("");

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [usedSampleAudio, setUsedSampleAudio] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  // Grading state
  const guard = useGradingGuard();
  const [isGrading, setIsGrading] = useState(false);
  const [isRetranslating, setIsRetranslating] = useState(false);
  const [retranslateError, setRetranslateError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<SpeakingGradeResult | null>(null);
  const [previousScore, setPreviousScore] = useState<number | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordingRef = useRef<Blob | null>(null);
  const audioVersion = useRef(0);
  const speakingRequestIdRef = useRef(0);
  const lastGradedAudioRef = useRef<{
    blob: Blob;
    durationSec: number;
    questionId: string;
  } | null>(null);
  const lastGradedLanguageRef = useRef<FeedbackLanguage | null>(null);
  const gradedResultsByLangRef = useRef<Map<FeedbackLanguage, SpeakingGradeResult>>(
    new Map()
  );
  const lastSampleLanguageRef = useRef<FeedbackLanguage | null>(null);
  const recordIntervalRef = useRef<number | null>(null);
  const gradingTimersRef = useRef<number[]>([]);
  const audioUrlRef = useRef<string | null>(null);
  const recordedSecondsRef = useRef(0);
  const lastHandledSampleTriggerRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isExamSimulationRef = useRef(false);
  const stageSecondsRef = useRef(question.prepSeconds);
  const startRecordingRef = useRef<() => Promise<void>>(async () => {});

  const setExamSimState = useCallback((active: boolean) => {
    isExamSimulationRef.current = active;
    setIsExamSimulation(active);
  }, []);

  const unlockAudioContext = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        void audioCtxRef.current.resume().catch(() => {});
      }
    } catch {
      // Fail silently when Web Audio API is unavailable
    }
  }, []);

  const playExamBeep = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch {
      // Fail silently when Web Audio playback is blocked or unsupported
    }
  }, []);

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

  const activeMobileTabRef = useRef(activeMobileTab);
  useEffect(() => {
    activeMobileTabRef.current = activeMobileTab;
  }, [activeMobileTab]);

  // Prep -> Speak countdown interval (auto-starts recording in Exam Simulation mode)
  useEffect(() => {
    if (!stageRunning || isRecording) return;

    const id = window.setInterval(() => {
      if (stageSecondsRef.current <= 1) {
        if (stage === "prep") {
          stageSecondsRef.current = question.speakSeconds;
          setStage("speak");
          setStageSecondsLeft(question.speakSeconds);
          if (isExamSimulationRef.current) {
            setStageRunning(false);
            playExamBeep();
            onFocusSpeakTab?.();
            void startRecordingRef.current();
          } else if (activeMobileTabRef.current === "question") {
            onFocusSpeakTab?.();
          }
          return;
        }
        stageSecondsRef.current = 0;
        setStageSecondsLeft(0);
        setStageRunning(false);
        setExamSimState(false);
        return;
      }
      stageSecondsRef.current -= 1;
      setStageSecondsLeft(stageSecondsRef.current);
    }, 1000);

    return () => window.clearInterval(id);
  }, [
    stageRunning,
    isRecording,
    stage,
    question.speakSeconds,
    playExamBeep,
    onFocusSpeakTab,
    setExamSimState,
  ]);

  const invalidateRecording = useCallback(() => {
    audioVersion.current++;
    recordingRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      speakingRequestIdRef.current += 1;
      invalidateRecording();
      clearRecordInterval();
      stopMediaTracks();
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => {});
      }
      gradingTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [clearRecordInterval, stopMediaTracks, invalidateRecording]);

  const stopRecording = useCallback(() => {
    clearRecordInterval();
    setExamSimState(false);
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === "recording") {
      recorder.stop();
    } else {
      stopMediaTracks();
    }
    setIsRecording(false);
  }, [clearRecordInterval, setExamSimState, stopMediaTracks]);

  const handleLoadSample = useCallback(() => {
    const targetQuestion = isLocked ? SPEAKING_QUESTIONS[0] : question;
    speakingRequestIdRef.current += 1;
    invalidateRecording();
    gradingTimersRef.current.forEach((id) => window.clearTimeout(id));
    setLockedTeaser(null);
    if (isLocked) {
      setSelectedQuestionId(targetQuestion.id);
      setStage("prep");
      stageSecondsRef.current = targetQuestion.prepSeconds;
      setStageSecondsLeft(targetQuestion.prepSeconds);
    }
    setIsGrading(false);
    setIsRetranslating(false);
    setRetranslateError(null);
    lastGradedAudioRef.current = null;
    lastGradedLanguageRef.current = null;
    gradedResultsByLangRef.current.clear();
    lastSampleLanguageRef.current = feedbackLanguage;
    setExamSimState(false);
    if (isRecording) {
      stopRecording();
      stopMediaTracks();
    }
    setMicError(null);
    setPreviousScore(null);
    setResult(getLocalizedSpeakingDemo(targetQuestion, feedbackLanguage));
    trackEvent("grade_complete", {
      mode: "speaking", isSample: true, setId: targetQuestion.id, lang: feedbackLanguage,
    });
    window.requestAnimationFrame(() => {
      document.getElementById("speaking-results")?.scrollIntoView({ behavior: "smooth" });
    });
    setStageRunning(false);

    const wavBlob = createSampleWavBlob();
    const url = URL.createObjectURL(wavBlob);
    updateAudioUrl(url);
    setUsedSampleAudio(true);
    setRecordedSeconds(targetQuestion.sampleDurationSeconds);
    recordedSecondsRef.current = targetQuestion.sampleDurationSeconds;
  }, [
    feedbackLanguage,
    isLocked,
    isRecording,
    invalidateRecording,
    setExamSimState,
    stopRecording,
    stopMediaTracks,
    updateAudioUrl,
    question,
  ]);

  const handleSelectQuestion = (nextId: string) => {
    if (LOCKED_SPEAKING_IDS.has(nextId)) trackEvent("lock_click", { source: "speaking_set_3" });
    if (nextId === selectedQuestionId && lockedTeaser === null) return;
    const nextQuestion =
      SPEAKING_QUESTIONS.find((q) => q.id === nextId) ?? SPEAKING_QUESTIONS[0];
    speakingRequestIdRef.current += 1;
    invalidateRecording();
    gradingTimersRef.current.forEach((id) => window.clearTimeout(id));
    gradingTimersRef.current = [];
    if (isRecording) {
      stopRecording();
    } else {
      stopMediaTracks();
    }
    setLockedTeaser(null);
    setExamSimState(false);
    setStageRunning(false);
    setStage("prep");
    stageSecondsRef.current = nextQuestion.prepSeconds;
    setStageSecondsLeft(nextQuestion.prepSeconds);
    setIsGrading(false);
    setIsRetranslating(false);
    setRetranslateError(null);
    updateAudioUrl(null);
    setUsedSampleAudio(false);
    setRecordedSeconds(0);
    recordedSecondsRef.current = 0;
    setResult(null);
    setPreviousScore(null);
    setMicError(null);
    setNotes("");
    lastGradedAudioRef.current = null;
    lastGradedLanguageRef.current = null;
    gradedResultsByLangRef.current.clear();
    lastSampleLanguageRef.current = null;
    setSelectedQuestionId(nextQuestion.id);
  };

  const handleSelectTasksTeaser = () => {
    trackEvent("lock_click", { source: "full_mock" });
    const previewQuestion =
      SPEAKING_QUESTIONS.find((q) => q.id === "task6-early-edu") ??
      SPEAKING_QUESTIONS[SPEAKING_QUESTIONS.length - 1];
    speakingRequestIdRef.current += 1;
    invalidateRecording();
    gradingTimersRef.current.forEach((id) => window.clearTimeout(id));
    gradingTimersRef.current = [];
    if (isRecording) {
      stopRecording();
    } else {
      stopMediaTracks();
    }
    setExamSimState(false);
    setStageRunning(false);
    setStage("prep");
    stageSecondsRef.current = previewQuestion.prepSeconds;
    setStageSecondsLeft(previewQuestion.prepSeconds);
    setIsGrading(false);
    setIsRetranslating(false);
    setRetranslateError(null);
    updateAudioUrl(null);
    setUsedSampleAudio(false);
    setRecordedSeconds(0);
    recordedSecondsRef.current = 0;
    setResult(null);
    setPreviousScore(null);
    setMicError(null);
    setNotes("");
    lastGradedAudioRef.current = null;
    lastGradedLanguageRef.current = null;
    gradedResultsByLangRef.current.clear();
    lastSampleLanguageRef.current = null;
    setSelectedQuestionId(previewQuestion.id);
    setLockedTeaser("tasks-1-5");
  };

  const scrollToSpeakingEarlyBird = () => {
    document
      .getElementById("speaking-early-bird-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
    if (isLocked || isGrading || isRecording) return;
    setMicError(null);
    setRetranslateError(null);
    gradedResultsByLangRef.current.clear();
    lastSampleLanguageRef.current = null;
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
      stageSecondsRef.current = question.speakSeconds;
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
      setExamSimState(false);
      setMicError(
        "Microphone access was denied or no microphone was detected. Allow mic permission in your browser settings, or click 'Try Sample Speaking' to preview the AI grading report."
      );
    }
  };

  useEffect(() => {
    startRecordingRef.current = handleStartRecording;
  });

  const handleStartExamSimulation = () => {
    if (isLocked || isGrading || isRecording) return;
    unlockAudioContext();
    invalidateRecording();
    updateAudioUrl(null);
    setUsedSampleAudio(false);
    setRecordedSeconds(0);
    recordedSecondsRef.current = 0;
    setResult(null);
    setRetranslateError(null);
    gradedResultsByLangRef.current.clear();
    lastSampleLanguageRef.current = null;
    setMicError(null);
    setStage("prep");
    stageSecondsRef.current = question.prepSeconds;
    setStageSecondsLeft(question.prepSeconds);
    setExamSimState(true);
    setStageRunning(true);
  };

  const handleCancelExamSimulation = () => {
    setExamSimState(false);
    setStageRunning(false);
    setStage("prep");
    stageSecondsRef.current = question.prepSeconds;
    setStageSecondsLeft(question.prepSeconds);
  };

  const handleResetRecording = () => {
    speakingRequestIdRef.current += 1;
    invalidateRecording();
    if (isRecording) stopRecording();
    setExamSimState(false);
    setIsRetranslating(false);
    setRetranslateError(null);
    lastGradedAudioRef.current = null;
    lastGradedLanguageRef.current = null;
    gradedResultsByLangRef.current.clear();
    lastSampleLanguageRef.current = null;
    updateAudioUrl(null);
    setUsedSampleAudio(false);
    setRecordedSeconds(0);
    recordedSecondsRef.current = 0;
    setResult(null);
    setMicError(null);
  };

  const handleResetStageTimer = () => {
    setExamSimState(false);
    setStageRunning(false);
    setStage("prep");
    stageSecondsRef.current = question.prepSeconds;
    setStageSecondsLeft(question.prepSeconds);
  };

  const handleSkipToSpeak = () => {
    if (isExamSimulationRef.current) {
      unlockAudioContext();
      setStage("speak");
      stageSecondsRef.current = question.speakSeconds;
      setStageSecondsLeft(question.speakSeconds);
      setStageRunning(false);
      playExamBeep();
      onFocusSpeakTab?.();
      void handleStartRecording();
      return;
    }
    setStage("speak");
    stageSecondsRef.current = question.speakSeconds;
    setStageSecondsLeft(question.speakSeconds);
    setStageRunning(true);
    if (activeMobileTab === "question") {
      onFocusSpeakTab?.();
    }
  };

  const submitDisabled = isLocked || !audioUrl || isRecording || isGrading || isRetranslating || guard.coolingDown;
  const handleGradeSpeaking = async () => {
    if (isLocked || submitDisabled) return;
    if (usedSampleAudio) {
      if (!guard.begin()) return;
      guard.finish();
      return handleLoadSample();
    }
    const audio = recordingRef.current;
    if (!audio || !guard.begin()) return;
    const version = audioVersion.current;
    const reqId = ++speakingRequestIdRef.current;
    const submittedLang = feedbackLanguage;
    const submittedDuration = Math.max(1, recordedSeconds);
    const submittedQuestionId = question.id;
    setMicError(null);

    gradingTimersRef.current.forEach((id) => window.clearTimeout(id));
    gradingTimersRef.current = [];

    setIsGrading(true);
    setIsRetranslating(false);
    setRetranslateError(null);
    gradedResultsByLangRef.current.clear();
    lastSampleLanguageRef.current = null;
    setLoadingStep(0);
    setResult(null);

    const t1 = window.setTimeout(() => setLoadingStep(1), 850);
    const t2 = window.setTimeout(() => setLoadingStep(2), 1700);
    gradingTimersRef.current = [t1, t2];
    try {
      const form = new FormData();
      form.append("audio", audio, "recording");
      form.append("durationSec", String(submittedDuration));
      form.append("questionId", submittedQuestionId);
      form.append("feedbackLanguage", submittedLang);
      const grade = await post<SpeakingGradeResult>("/api/grade-speaking", form);
      if (
        version !== audioVersion.current ||
        reqId !== speakingRequestIdRef.current
      ) {
        return;
      }
      lastGradedAudioRef.current = {
        blob: audio,
        durationSec: submittedDuration,
        questionId: submittedQuestionId,
      };
      lastGradedLanguageRef.current = submittedLang;
      gradedResultsByLangRef.current.set(submittedLang, grade);
      try {
        const scoreKey = speakingLastScoreKey(submittedQuestionId);
        const stored = window.localStorage.getItem(scoreKey);
        const parsed = stored !== null ? Number(stored) : NaN;
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 200) {
          setPreviousScore(parsed);
        } else {
          setPreviousScore(null);
        }
        window.localStorage.setItem(scoreKey, String(grade.totalScore));
      } catch {
        setPreviousScore(null);
      }
      setResult(grade);
      trackEvent("grade_complete", {
        mode: "speaking", isSample: false, setId: question.id, lang: feedbackLanguage,
      });

      window.requestAnimationFrame(() => {
        const el = document.getElementById("speaking-results");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } catch (error) {
      if (
        version === audioVersion.current &&
        reqId === speakingRequestIdRef.current
      ) {
        setMicError(error instanceof Error ? error.message : "Please try again.");
      }
    } finally {
      guard.finish();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (
        version === audioVersion.current &&
        reqId === speakingRequestIdRef.current
      ) {
        setIsGrading(false);
      }
    }
  };

  // Instantly localize static 1-Click Sample Speaking demos with zero API calls
  useEffect(() => {
    if (!result || !result.usedSampleAudio) return;
    if (lastSampleLanguageRef.current === feedbackLanguage) return;
    lastSampleLanguageRef.current = feedbackLanguage;
    setResult(
      getLocalizedSpeakingDemo(question, feedbackLanguage, result.gradedAt)
    );
  }, [feedbackLanguage, question, result]);

  const hasLiveResult = Boolean(result && !result.usedSampleAudio);

  // Automatically re-translate real recorded Speaking results when feedbackLanguage changes
  useEffect(() => {
    if (!hasLiveResult || isGrading) return;
    const saved = lastGradedAudioRef.current;
    if (!saved || feedbackLanguage === lastGradedLanguageRef.current) return;

    const cached = gradedResultsByLangRef.current.get(feedbackLanguage);
    if (cached) {
      setResult(cached);
      lastGradedLanguageRef.current = feedbackLanguage;
      setRetranslateError(null);
      return;
    }

    const controller = new AbortController();
    const reqId = ++speakingRequestIdRef.current;
    const version = audioVersion.current;

    void (async () => {
      setIsRetranslating(true);
      setRetranslateError(null);
      try {
        const form = new FormData();
        form.append("audio", saved.blob, "recording");
        form.append("durationSec", String(saved.durationSec));
        form.append("questionId", saved.questionId);
        form.append("feedbackLanguage", feedbackLanguage);
        const translated = await post<SpeakingGradeResult>(
          "/api/grade-speaking",
          form,
          controller.signal
        );
        if (
          controller.signal.aborted ||
          version !== audioVersion.current ||
          reqId !== speakingRequestIdRef.current
        ) {
          return;
        }
        const englishBase = gradedResultsByLangRef.current.get("en");
        const fellBackToEnglish =
          feedbackLanguage !== "en" &&
          Boolean(englishBase) &&
          translated.summary === englishBase!.summary &&
          translated.criteria.pronunciationClarity.feedback ===
            englishBase!.criteria.pronunciationClarity.feedback;

        setResult(translated);
        if (fellBackToEnglish) {
          setRetranslateError(
            "Translation is temporarily unavailable. Showing English feedback."
          );
        } else {
          gradedResultsByLangRef.current.set(feedbackLanguage, translated);
          lastGradedLanguageRef.current = feedbackLanguage;
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }
        if (
          version === audioVersion.current &&
          reqId === speakingRequestIdRef.current
        ) {
          setRetranslateError(
            error instanceof Error
              ? error.message
              : "Unable to translate feedback. Please try again."
          );
        }
      } finally {
        if (
          !controller.signal.aborted &&
          version === audioVersion.current &&
          reqId === speakingRequestIdRef.current
        ) {
          setIsRetranslating(false);
        }
      }
    })();

    return () => {
      controller.abort();
      setIsRetranslating(false);
    };
  }, [feedbackLanguage, hasLiveResult, isGrading]);

  const displayedStageSeconds = isRecording
    ? Math.max(0, question.speakSeconds - recordedSeconds)
    : stageSecondsLeft;
  const stageDuration =
    stage === "prep" ? question.prepSeconds : question.speakSeconds;
  const stageProgressPct = Math.min(
    100,
    ((stageDuration - displayedStageSeconds) / stageDuration) * 100
  );
  const recordProgressPct = Math.min(
    100,
    (recordedSeconds / question.speakSeconds) * 100
  );

  return (
    <div className="space-y-6">
      {/* Unblurred Speaking Set Selector Bar + Tasks 1–5 Teaser Chip */}
      <div
        role="tablist"
        aria-label="Speaking practice sets"
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E4E2DC] bg-white px-3.5 py-2.5 sm:px-4"
      >
        {SPEAKING_QUESTIONS.map((item, idx) => {
          const locked = LOCKED_SPEAKING_IDS.has(item.id);
          const active = item.id === selectedQuestionId && lockedTeaser === null;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectQuestion(item.id)}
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
              <span>{SPEAKING_SET_LABELS[item.id] ?? `Set ${idx + 1}`}</span>
            </button>
          );
        })}

        <span
          aria-hidden="true"
          className="hidden h-4 w-px bg-[#E4E2DC] sm:mx-0.5 sm:block"
        />

        <button
          type="button"
          aria-pressed={lockedTeaser === "tasks-1-5"}
          onClick={handleSelectTasksTeaser}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] ${
            lockedTeaser === "tasks-1-5"
              ? "border-[#141413] bg-[#141413] text-[#E8C58E] shadow-xs"
              : "border-[#D9A760]/45 bg-[#FAF4E8] text-[#805C22] hover:border-[#B48A45] hover:bg-[#F5EBD6]"
          }`}
        >
          <Lock aria-hidden="true" className="h-3 w-3 shrink-0" strokeWidth={2.2} />
          <span>Tasks 1–6 Full Mock</span>
        </button>
      </div>

      {/* 50:50 Desktop Split (blurred when locked) */}
      <div className="relative">
      <div
        aria-hidden={isLocked || undefined}
        inert={isLocked || undefined}
        className={`grid grid-cols-1 items-start gap-5 transition-[filter] duration-200 lg:grid-cols-2 lg:gap-6 ${
          isLocked
            ? "pointer-events-none min-h-[360px] blur-sm select-none"
            : ""
        }`}
      >
        {/* LEFT PANEL: Task 6 Prompt + 2-Stage Timer + Scratchpad */}
        <section
          aria-label="Speaking question prompt"
          className={
            activeMobileTab === "question"
              ? "flex flex-col gap-4"
              : "hidden flex-col gap-4 lg:flex"
          }
        >
          <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-white">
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
                      stage === "speak" && displayedStageSeconds <= 10
                        ? "text-[#DC2626]"
                        : "text-[#575550]"
                    }`}
                    strokeWidth={2}
                  />
                  <span
                    className={`font-mono text-[16px] font-bold tabular-nums ${
                      stage === "speak" && displayedStageSeconds <= 10
                        ? "text-[#DC2626]"
                        : "text-[#141413]"
                    }`}
                  >
                    {formatTimer(displayedStageSeconds)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStageRunning((prev) => !prev)}
                    disabled={
                      isRecording ||
                      (stage === "speak" && displayedStageSeconds === 0)
                    }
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
                  <div className="flex shrink-0 items-center gap-2.5">
                    {isExamSimulation ? (
                      <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#1D4ED8]">
                        Exam Mode
                      </span>
                    ) : (
                      !isRecording &&
                      !stageRunning && (
                        <button
                          type="button"
                          onClick={handleStartExamSimulation}
                          className="cursor-pointer text-[11.5px] font-semibold text-[#1D4ED8] underline-offset-2 hover:underline"
                        >
                          Start Exam Simulation
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={handleSkipToSpeak}
                      className="shrink-0 cursor-pointer text-[11.5px] font-semibold text-[#141413] underline-offset-2 hover:underline"
                    >
                      Skip Prep
                    </button>
                  </div>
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
            placeholder={"Jot down your main opinion, 1 pro, 1 con, and a practical solution...\n핵심 주장, 장점, 문제점, 해결 방안을 키워드 위주로 메모하세요."}
          />

          <button
            type="button"
            onClick={() => onFocusSpeakTab?.()}
            className="group inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141413] px-5 text-[14px] font-semibold text-[#F5F3EE] shadow-xs transition-all duration-200 hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] active:scale-[0.99] motion-reduce:transition-none lg:hidden"
          >
            <Mic className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Record Your Answer</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              →
            </span>
          </button>
        </section>

        {/* RIGHT PANEL: Mobile Prompt Accordion + Voice Recording Studio */}
        <div
          className={
            activeMobileTab === "answer"
              ? "flex h-full flex-col"
              : "hidden h-full flex-col lg:flex"
          }
        >
          {/* Mobile Compact Question & Checkpoints Accordion (lg:hidden) */}
          <div className="mb-3 overflow-hidden rounded-xl border border-[#E4E2DC] bg-white lg:hidden">
            <button
              type="button"
              onClick={() => setIsMobilePromptOpen((prev) => !prev)}
              aria-expanded={isMobilePromptOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-[#FAF9F6]"
            >
              <span className="flex min-w-0 items-center gap-2 text-[12.5px] font-semibold text-[#141413]">
                <Volume2
                  className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]"
                  strokeWidth={2}
                />
                <span className="truncate">View Question &amp; Checkpoints</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <span className="font-mono text-[11px] font-medium text-[#575550] tabular-nums">
                  Task {question.taskNumber} · {question.speakSeconds}s
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#575550] transition-transform duration-200 ${
                    isMobilePromptOpen ? "rotate-180" : ""
                  }`}
                  strokeWidth={2}
                />
              </span>
            </button>

            {isMobilePromptOpen && (
              <div className="space-y-2.5 border-t border-[#E4E2DC] bg-[#F5F3EE]/70 px-3.5 py-3 text-[12.5px] leading-[1.55] text-[#141413]">
                <p className="font-kr text-[13.5px] font-bold text-[#141413]">
                  {question.titleKo}
                </p>
                <p className="font-kr text-[12.5px] text-[#575550]">
                  {question.instructionKo}
                </p>
                <ul className="space-y-1.5 border-t border-[#E4E2DC] pt-2">
                  {question.checkpoints.map((cp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#141413] ring-1 ring-[#E4E2DC] tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="font-kr font-semibold text-[#141413]">
                          {cp.labelKo}
                        </span>
                        <span className="ml-1.5 text-[11.5px] text-[#575550]">
                          {cp.labelEn}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
                {notes.trim().length > 0 && (
                  <div className="rounded-lg border border-[#E4E2DC] bg-white px-2.5 py-2">
                    <p className="mb-1 text-[10.5px] font-semibold tracking-[0.04em] text-[#575550] uppercase">
                      Your Scratchpad Notes
                    </p>
                    <p className="font-kr whitespace-pre-wrap text-[12px] leading-[1.5] text-[#141413]">
                      {notes}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <section
            aria-label="Voice recording panel"
            className="flex flex-1 flex-col rounded-xl border border-[#E4E2DC] bg-white"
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
              ) : isExamSimulation && stage === "prep" ? (
                <div className="flex w-full max-w-sm flex-col items-center gap-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-[12px] font-semibold text-[#1D4ED8]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#1D4ED8]" />
                    Exam Simulation · Prep Stage
                  </div>

                  <div className="font-mono text-[40px] leading-none font-bold tracking-tight text-[#141413] tabular-nums">
                    {formatTimer(stageSecondsLeft)}
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E2DC]">
                    <div
                      className="h-full rounded-full bg-[#141413] transition-all duration-300"
                      style={{ width: `${stageProgressPct}%` }}
                    />
                  </div>

                  <p className="text-[12.5px] leading-[1.55] text-[#575550]">
                    Short beep at 00:00 → {question.speakSeconds}s recording
                    starts automatically.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleSkipToSpeak}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#1D4ED8] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                    >
                      <Mic className="h-4 w-4" strokeWidth={2} />
                      Skip Prep &amp; Record Now
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelExamSimulation}
                      className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#E4E2DC] bg-white px-4 text-[13px] font-medium text-[#575550] transition-colors hover:border-[#141413]/40 hover:text-[#141413]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex max-w-md flex-col items-center gap-4">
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
                      70s prep → beep → 80s auto-record, or record immediately.
                    </p>
                    <p className="text-[12px] leading-[1.5] text-[#575550]">
                      Audio is processed in real time and never stored.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleStartExamSimulation}
                      disabled={isGrading}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#141413] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#2C2C2A] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Start Exam Simulation
                    </button>
                    <button
                      type="button"
                      onClick={handleStartRecording}
                      disabled={isGrading}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#E4E2DC] bg-white px-5 text-[13.5px] font-semibold text-[#141413] transition-colors hover:border-[#141413]/40 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Mic className="h-4 w-4 text-[#1D4ED8]" strokeWidth={2} />
                      Record Answer
                    </button>
                  </div>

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
              <span>{breakdownLabels[feedbackLanguage].recording}</span>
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
                  disabled={submitDisabled}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141413] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:bg-[#E4E2DC] disabled:text-[#8C8982]"
                >
                  <span>Grade My Speaking (Free)</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </button>

                <div className="flex items-center justify-between text-[11.5px] text-[#575550]">
                  {audioUrl ? (
                    <span className="text-[#059669]">
                      {guard.coolingDown ? "Please wait a few seconds"
                        : usedSampleAudio ? "Sample coaching report" : "Audio ready · AI coaching report"}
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
      </div>

      {isLocked && (
        <LockedPreviewOverlay
          badgeLabel={
            lockedTeaser === "tasks-1-5"
              ? "TASKS 1–6 FULL MOCK"
              : "SET 3 PREVIEW"
          }
          title={
            lockedTeaser === "tasks-1-5"
              ? "Complete Tasks 1–6 Mock"
              : "Set 3 · Early Language"
          }
          onReserveClick={scrollToSpeakingEarlyBird}
          onBackToFree={() => handleSelectQuestion(SPEAKING_QUESTIONS[0].id)}
        />
      )}
      </div>

      {/* Results Section */}
      {result && !isLocked ? (
        <SpeakingResultsSection
          result={result}
          previousScore={previousScore}
          isTranslating={isRetranslating}
          translationError={retranslateError}
          feedbackLanguage={feedbackLanguage}
          modelAnswerBreakdown={question.modelAnswerBreakdown}
          referenceModelAnswer={question.modelAnswer}
        />
      ) : isLocked ? (
        <div id="speaking-early-bird-section" className="mt-8 scroll-mt-24">
          <EarlyBirdCard
            idPrefix="speaking-early-bird"
            source="practice-speaking-locked"
          />
        </div>
      ) : (
        <footer className="mt-8 pb-4 text-center text-[12px] text-[#575550]">
          AI-estimated score for practice only. Not affiliated with NIIED.
        </footer>
      )}
    </div>
  );
}
