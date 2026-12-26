export type SpeakingCriterionId =
  | "pronunciation_clarity"
  | "fluency_pauses"
  | "content_grammar";

export interface SpeakingCheckpoint {
  labelKo: string;
  labelEn: string;
}

export interface SpeakingQuestionData {
  id: string;
  taskNumber: number;
  taskTypeKo: string;
  taskTypeEn: string;
  formatLabel: string;
  prepSeconds: number;
  speakSeconds: number;
  titleKo: string;
  titleEn: string;
  scenarioKo: string;
  instructionKo: string;
  instructionEn: string;
  checkpoints: SpeakingCheckpoint[];
  sampleDurationSeconds: number;
}

export interface SpeakingCriterion {
  id: SpeakingCriterionId;
  label: string;
  labelKo: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface SpeakingCoachingItem {
  id: string;
  area: "Pronunciation" | "Fluency" | "Grammar";
  original: string;
  improved: string;
  tip: string;
}

export interface SpeakingModelAnswer {
  text: string;
  estimatedSeconds: number;
}

export interface SpeakingGradeResult {
  totalScore: number;
  maxScore: number;
  estimatedLevel: string;
  summary: string;
  criteria: {
    pronunciationClarity: SpeakingCriterion;
    fluencyPauses: SpeakingCriterion;
    contentGrammar: SpeakingCriterion;
  };
  recognizedTranscript: string;
  coachingItems: SpeakingCoachingItem[];
  modelAnswer: SpeakingModelAnswer;
  recordedDurationSeconds: number;
  usedSampleAudio: boolean;
  gradedAt: string;
}

/**
 * Payload contract for future POST /api/grade-speaking integration
 * (multipart/form-data with audio blob + metadata fields).
 */
export interface SpeakingGradeRequest {
  questionId: string;
  durationSeconds: number;
  audioMimeType: string;
}
