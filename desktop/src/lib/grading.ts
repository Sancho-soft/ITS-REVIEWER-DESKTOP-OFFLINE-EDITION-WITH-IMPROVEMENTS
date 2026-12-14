import type { AttemptAnswerItem, CategoryPerformance } from "./types";

export function normalizeBlankAnswer(value: string, caseSensitive = false): string {
  const collapsed = value.trim().replace(/\s+/g, " ");
  return caseSensitive ? collapsed : collapsed.toLowerCase();
}

export function isBlankCorrect(
  userValue: string | undefined,
  acceptedAnswers: string[],
  caseSensitive = false
): boolean {
  if (!userValue || !userValue.trim()) return false;
  const normalizedUser = normalizeBlankAnswer(userValue, caseSensitive);
  return acceptedAnswers.some(
    (ans) => normalizeBlankAnswer(ans, caseSensitive) === normalizedUser
  );
}

export function isItemAnswered(item: AttemptAnswerItem): boolean {
  const q = item.question;
  if (q.kind === "mcq" || q.kind === "console_mcq") {
    return item.selectedOptionIndex !== null;
  }
  if (q.kind === "fill_blank") {
    return q.blanks.every((_, idx) => Boolean(item.blankAnswers[idx]?.trim()));
  }
  if (q.kind === "diagram_match") {
    return q.slots.every((slot) => Boolean(item.slotAnswers[slot.id]?.trim()));
  }
  return false;
}

export function isItemPartiallyTouched(item: AttemptAnswerItem): boolean {
  const q = item.question;
  if (q.kind === "mcq" || q.kind === "console_mcq") {
    return item.selectedOptionIndex !== null;
  }
  if (q.kind === "fill_blank") {
    return item.blankAnswers.some((val) => Boolean(val?.trim()));
  }
  if (q.kind === "diagram_match") {
    return Object.values(item.slotAnswers).some((val) => Boolean(val?.trim()));
  }
  return false;
}

export function evaluateAnswerItem(item: AttemptAnswerItem): boolean {
  const q = item.question;
  if (q.kind === "mcq" || q.kind === "console_mcq") {
    return (
      item.selectedOptionIndex !== null &&
      item.selectedOptionIndex === q.correctOptionIndex
    );
  }
  if (q.kind === "fill_blank") {
    return q.blanks.every((blank, idx) =>
      isBlankCorrect(item.blankAnswers[idx], blank.acceptedAnswers, blank.caseSensitive)
    );
  }
  if (q.kind === "diagram_match") {
    return q.slots.every(
      (slot) => item.slotAnswers[slot.id] === slot.correctOption
    );
  }
  return false;
}

export function gradeAttemptItems(items: AttemptAnswerItem[]): {
  gradedItems: AttemptAnswerItem[];
  score: number;
} {
  let score = 0;
  const gradedItems = items.map((item) => {
    const correct = evaluateAnswerItem(item);
    if (correct) score += 1;
    return {
      ...item,
      isChecked: true,
      isCorrect: correct,
    };
  });
  return { gradedItems, score };
}

export function computeCategoryPerformance(
  items: AttemptAnswerItem[]
): CategoryPerformance[] {
  const map = new Map<string, { correct: number; total: number }>();
  for (const item of items) {
    const entry = map.get(item.question.category) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (item.isCorrect) entry.correct += 1;
    map.set(item.question.category, entry);
  }
  return Array.from(map.entries())
    .map(([category, { correct, total }]) => ({
      category,
      correct,
      total,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || a.category.localeCompare(b.category));
}
