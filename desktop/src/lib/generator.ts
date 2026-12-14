import rawSeed from "../data/seed-data.json";
import { PRACTICAL_BANK } from "../data/practical-bank";
import {
  getDefaultDurationSeconds,
  type AnyQuestion,
  type AttemptAnswerItem,
  type ConsoleMcqQuestion,
  type McqQuestion,
  type QuizAttemptRecord,
  type QuizMode,
  type QuizStyle,
  type SeedData,
  type SeedQuestion,
  type SeedTerm,
} from "./types";

const seedData = rawSeed as SeedData;

export const SEED_QUESTIONS: readonly SeedQuestion[] = seedData.questions;
export const SEED_TERMS: readonly SeedTerm[] = seedData.terms;

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function shuffleMcqOptions(
  options: string[],
  correctIndex: number
): { options: string[]; correctOptionIndex: number } {
  const tagged = options.map((text, idx) => ({
    text,
    isCorrect: idx === correctIndex,
  }));
  const shuffled = shuffleArray(tagged);
  return {
    options: shuffled.map((o) => o.text),
    correctOptionIndex: shuffled.findIndex((o) => o.isCorrect),
  };
}

function toMcqQuestion(q: SeedQuestion): McqQuestion {
  const { options, correctOptionIndex } = shuffleMcqOptions(
    q.options,
    q.correctOptionIndex
  );
  return {
    id: q.id,
    kind: "mcq",
    sourceType: "question",
    category: q.category,
    prompt: q.questionText,
    options,
    correctOptionIndex,
    explanation: `Correct answer: "${q.options[q.correctOptionIndex]}".`,
  };
}

function toTermQuestion(term: SeedTerm, allTerms: readonly SeedTerm[]): McqQuestion {
  const templateIndex = Math.floor(Math.random() * 3);
  let prompt: string;
  let field: "term" | "purpose" | "fullName";

  if (templateIndex === 0) {
    prompt = `Which cybersecurity law, standard, or organization is primarily focused on "${term.purpose}"?`;
    field = "term";
  } else if (templateIndex === 1) {
    prompt = `What is the main purpose or focus area of ${term.term} (${term.fullName})?`;
    field = "purpose";
  } else {
    prompt = `What does the cybersecurity term "${term.term}" stand for?`;
    field = "fullName";
  }

  const correctValue = term[field];
  const seen = new Set<string>([correctValue]);
  const distractors: string[] = [];

  for (const candidate of shuffleArray(allTerms)) {
    if (candidate.id === term.id) continue;
    const val = candidate[field];
    if (!seen.has(val)) {
      seen.add(val);
      distractors.push(val);
      if (distractors.length === 3) break;
    }
  }

  const { options, correctOptionIndex } = shuffleMcqOptions(
    [correctValue, ...distractors],
    0
  );

  return {
    id: `${term.id}-${templateIndex}`,
    kind: "mcq",
    sourceType: "term",
    category: "TERMS & FRAMEWORKS",
    prompt,
    options,
    correctOptionIndex,
    explanation: `${term.term} (${term.fullName}): ${term.purpose}.`,
  };
}

function prepareQuestion(q: AnyQuestion): AnyQuestion {
  if (q.kind === "console_mcq") {
    const { options, correctOptionIndex } = shuffleMcqOptions(
      q.options,
      q.correctOptionIndex
    );
    const cloned: ConsoleMcqQuestion = {
      ...q,
      options,
      correctOptionIndex,
    };
    return cloned;
  }
  if (q.kind === "diagram_match") {
    return {
      ...q,
      slots: q.slots.map((slot) => ({
        ...slot,
        options: shuffleArray(slot.options),
      })),
    };
  }
  return q;
}

export function getAllAvailableCategories(): string[] {
  const set = new Set<string>();
  for (const q of PRACTICAL_BANK) set.add(q.category);
  for (const q of SEED_QUESTIONS) set.add(q.category);
  set.add("TERMS & FRAMEWORKS");
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getPracticalCategories(): string[] {
  const set = new Set<string>();
  for (const q of PRACTICAL_BANK) set.add(q.category);
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function createQuizAttempt(params: {
  mode: QuizMode;
  style: QuizStyle;
  focusTopics?: string[];
  questionLimit?: number;
}): QuizAttemptRecord {
  const { mode, style, focusTopics = [], questionLimit } = params;

  let chosen: AnyQuestion[] = [];

  if (mode === "terms_only") {
    chosen = shuffleArray(SEED_TERMS).map((t) => toTermQuestion(t, SEED_TERMS));
  } else if (mode === "classic_mcq") {
    chosen = shuffleArray(SEED_QUESTIONS)
      .slice(0, Math.min(questionLimit ?? 50, SEED_QUESTIONS.length))
      .map(toMcqQuestion);
  } else if (mode === "practical_only") {
    const limit = questionLimit ?? 30;
    chosen = shuffleArray(PRACTICAL_BANK)
      .slice(0, Math.min(limit, PRACTICAL_BANK.length))
      .map(prepareQuestion);
  } else if (mode === "topic_focus") {
    const topicSet = new Set(focusTopics);
    const practicalMatches = PRACTICAL_BANK.filter(
      (q) => topicSet.size === 0 || topicSet.has(q.category)
    ).map(prepareQuestion);
    const seedMatches = SEED_QUESTIONS.filter(
      (q) => topicSet.size === 0 || topicSet.has(q.category)
    ).map(toMcqQuestion);
    const termMatches =
      topicSet.size === 0 || topicSet.has("TERMS & FRAMEWORKS")
        ? SEED_TERMS.map((t) => toTermQuestion(t, SEED_TERMS))
        : [];
    const pool = [...practicalMatches, ...seedMatches, ...termMatches];
    chosen = shuffleArray(pool).slice(0, Math.min(questionLimit ?? 30, pool.length));
  } else {
    // exam_mix: 50 items modeled after actual exam: ~26 practical + ~19 classic MCQs + ~5 terms
    const practicalSlice = shuffleArray(PRACTICAL_BANK)
      .slice(0, Math.min(26, PRACTICAL_BANK.length))
      .map(prepareQuestion);
    const mcqSlice = shuffleArray(SEED_QUESTIONS)
      .slice(0, 19)
      .map(toMcqQuestion);
    const termSlice = shuffleArray(SEED_TERMS)
      .slice(0, 5)
      .map((t) => toTermQuestion(t, SEED_TERMS));
    chosen = shuffleArray([...practicalSlice, ...mcqSlice, ...termSlice]);
  }

  const items: AttemptAnswerItem[] = chosen.map((question, idx) => ({
    id: `ans-${idx + 1}-${Math.random().toString(36).slice(2, 8)}`,
    position: idx + 1,
    question,
    selectedOptionIndex: null,
    blankAnswers:
      question.kind === "fill_blank" ? question.blanks.map(() => "") : [],
    slotAnswers: {},
    isFlagged: false,
    isChecked: false,
    isCorrect: null,
  }));

  return {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode,
    style,
    focusTopics: focusTopics.length > 0 ? focusTopics : undefined,
    totalQuestions: items.length,
    score: null,
    status: "in_progress",
    startedAt: new Date().toISOString(),
    completedAt: null,
    durationSeconds: getDefaultDurationSeconds(mode, items.length),
    items,
  };
}
