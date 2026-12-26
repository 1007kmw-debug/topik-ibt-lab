export type GradeCriterionId =
  | "task_completion"
  | "structure"
  | "naturalness_grammar";

export interface GradeCriterion {
  id: GradeCriterionId;
  label: string;
  labelKo: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface CorrectionItem {
  id: string;
  category: string;
  original: string;
  corrected: string;
  explanation: string;
}

export interface ModelAnswer {
  text: string;
  charCount: number;
}

export interface GradeResult {
  totalScore: number;
  maxScore: number;
  estimatedLevel: string;
  summary: string;
  criteria: {
    taskCompletion: GradeCriterion;
    structure: GradeCriterion;
    naturalnessGrammar: GradeCriterion;
  };
  corrections: CorrectionItem[];
  modelAnswer: ModelAnswer;
  gradedAt: string;
  charCountAtSubmission: number;
}

export interface GradeRequest {
  questionId: string;
  essay: string;
  elapsedSeconds: number;
}

export interface ChartDataPoint {
  year: string;
  value: number;
  barColor: string;
  strokeColor?: string;
}

export interface QuestionData {
  id: string;
  questionNumber: number;
  points: number;
  minChars: number;
  maxChars: number;
  formatLabel: string;
  titleKo: string;
  titleEn: string;
  instructionKo: string;
  instructionEn: string;
  source: string;
  metricUnit: string;
  chartData: ChartDataPoint[];
  changeSummary: string;
  causes: string[];
  outlook: string;
}
