export type ConsoleShell = "linux" | "windows" | "network" | "log";

export interface ConsoleMockupData {
  title: string;
  shell: ConsoleShell;
  lines: string[];
  highlightLines?: number[];
}

export interface FillBlankSlot {
  label: string;
  placeholder?: string;
  acceptedAnswers: string[];
  caseSensitive?: boolean;
}

export type DiagramType =
  | "diamond_model"
  | "soar_flow"
  | "active_passive"
  | "network_topology"
  | "ad_hierarchy"
  | "risk_response";

export interface DiagramSlot {
  id: string;
  label: string;
  hint?: string;
  options: string[];
  correctOption: string;
}

export interface DiagramData {
  subtitle: string;
  scenario?: string;
  nodes?: Array<{ id: string; label: string; detail?: string }>;
}

export type QuestionKind = "mcq" | "console_mcq" | "fill_blank" | "diagram_match";

export interface BaseQuestion {
  id: string;
  category: string;
  prompt: string;
  explanation?: string;
  sourceType: "question" | "term" | "practical";
}

export interface McqQuestion extends BaseQuestion {
  kind: "mcq";
  options: string[];
  correctOptionIndex: number;
}

export interface ConsoleMcqQuestion extends BaseQuestion {
  kind: "console_mcq";
  console: ConsoleMockupData;
  options: string[];
  correctOptionIndex: number;
}

export interface FillBlankQuestion extends BaseQuestion {
  kind: "fill_blank";
  console?: ConsoleMockupData;
  template: string;
  blanks: FillBlankSlot[];
}

export interface DiagramMatchQuestion extends BaseQuestion {
  kind: "diagram_match";
  diagramType: DiagramType;
  diagramData: DiagramData;
  slots: DiagramSlot[];
}

export type AnyQuestion =
  | McqQuestion
  | ConsoleMcqQuestion
  | FillBlankQuestion
  | DiagramMatchQuestion;

export interface AttemptAnswerItem {
  id: string;
  position: number;
  question: AnyQuestion;
  selectedOptionIndex: number | null;
  blankAnswers: string[];
  slotAnswers: Record<string, string>;
  isFlagged: boolean;
  isChecked?: boolean;
  isCorrect: boolean | null;
}

export type QuizMode =
  | "exam_mix"
  | "practical_only"
  | "topic_focus"
  | "classic_mcq"
  | "terms_only";

export type QuizStyle = "exam" | "study";

export interface QuizAttemptRecord {
  id: string;
  mode: QuizMode;
  style: QuizStyle;
  focusTopics?: string[];
  totalQuestions: number;
  score: number | null;
  status: "in_progress" | "completed";
  startedAt: string;
  completedAt: string | null;
  durationSeconds: number;
  items: AttemptAnswerItem[];
}

export interface SeedQuestion {
  id: string;
  itemNumber: number;
  category: string;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
}

export interface SeedTerm {
  id: string;
  term: string;
  fullName: string;
  purpose: string;
}

export interface SeedData {
  questions: SeedQuestion[];
  terms: SeedTerm[];
}

export interface CategoryPerformance {
  category: string;
  correct: number;
  total: number;
  accuracy: number;
}

export type ThemePreference = "light" | "dark";

export interface OfflineStoreState {
  version: 1;
  theme: ThemePreference;
  activeAttempt: QuizAttemptRecord | null;
  completedAttempts: QuizAttemptRecord[];
}

export function formatQuizModeLabel(mode: QuizMode): string {
  switch (mode) {
    case "exam_mix":
      return "Real Exam Mix";
    case "practical_only":
      return "Practical Scenarios";
    case "topic_focus":
      return "Topic Focus";
    case "classic_mcq":
      return "Classic 185 MCQs";
    case "terms_only":
      return "Terms Drill";
  }
}

export function getDefaultDurationSeconds(mode: QuizMode, count: number): number {
  if (mode === "terms_only") return 25 * 60;
  if (count <= 20) return 25 * 60;
  if (count <= 35) return 40 * 60;
  return 60 * 60;
}
