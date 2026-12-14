import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Flag, RotateCcw, XCircle } from "lucide-react";
import { computeCategoryPerformance } from "../lib/grading";
import { formatQuizModeLabel, type QuizAttemptRecord } from "../lib/types";
import { cn } from "../lib/utils";
import { ConsoleMockup } from "./ConsoleMockup";
import { DiagramQuestion } from "./DiagramQuestion";
import { FillBlankQuestion } from "./FillBlankQuestion";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function ResultsView({
  attempt,
  onBackDashboard,
  onRetakeSameMode,
}: {
  attempt: QuizAttemptRecord;
  onBackDashboard: () => void;
  onRetakeSameMode: (attempt: QuizAttemptRecord) => void;
}) {
  const [filter, setFilter] = useState<"all" | "missed" | "flagged">("all");

  const score = attempt.score ?? 0;
  const pct = Math.round((score / attempt.totalQuestions) * 100);
  const passed = pct >= 70;

  const categoryStats = useMemo(
    () => computeCategoryPerformance(attempt.items),
    [attempt.items]
  );

  const filteredItems = useMemo(() => {
    if (filter === "missed") return attempt.items.filter((i) => !i.isCorrect);
    if (filter === "flagged") return attempt.items.filter((i) => i.isFlagged);
    return attempt.items;
  }, [attempt.items, filter]);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackDashboard}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-accent"
        >
          <ArrowLeft className="size-4" />
          Back to Dashboard
        </button>

        <button
          type="button"
          onClick={() => onRetakeSameMode(attempt)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <RotateCcw className="size-4" />
          New {formatQuizModeLabel(attempt.mode)} Run
        </button>
      </div>

      {/* Score Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold">
              {formatQuizModeLabel(attempt.mode)}
            </span>
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold",
                passed
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
              )}
            >
              {passed ? "PASS (≥ 70%)" : "NEEDS REVIEW (< 70%)"}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold">{pct}%</span>
            <span className="text-sm text-muted-foreground">
              {score} of {attempt.totalQuestions} correct
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className={cn(
                "h-full transition-all",
                passed ? "bg-emerald-500" : "bg-rose-500"
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="rounded-xl border bg-card p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Topic Accuracy (Weakest First)
          </h3>
          <div className="max-h-44 space-y-2.5 overflow-y-auto pr-1">
            {categoryStats.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium">{cat.category}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {cat.correct}/{cat.total} ({cat.accuracy}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={cn(
                      "h-full",
                      cat.accuracy >= 70 ? "bg-emerald-500" : "bg-amber-500"
                    )}
                    style={{ width: `${cat.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Item-by-Item Review</h2>
        <div className="inline-flex rounded-lg border bg-card p-1">
          {(
            [
              { key: "all", label: `All (${attempt.items.length})` },
              {
                key: "missed",
                label: `Missed (${attempt.items.filter((i) => !i.isCorrect).length})`,
              },
              {
                key: "flagged",
                label: `Flagged (${attempt.items.filter((i) => i.isFlagged).length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                filter === tab.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question Review List */}
      <div className="space-y-4">
        {filteredItems.map((item) => {
          const q = item.question;
          return (
            <div
              key={item.id}
              className={cn(
                "rounded-xl border bg-card p-5 space-y-4",
                item.isCorrect
                  ? "border-emerald-500/30"
                  : "border-rose-500/35"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border px-2 py-0.5 text-xs font-semibold">
                    #{item.position}
                  </span>
                  <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium">
                    {q.category}
                  </span>
                  {item.isFlagged && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                      <Flag className="size-3 fill-amber-500" /> Flagged
                    </span>
                  )}
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 text-xs font-bold",
                    item.isCorrect
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  )}
                >
                  {item.isCorrect ? (
                    <>
                      <CheckCircle2 className="size-4" /> Correct
                    </>
                  ) : (
                    <>
                      <XCircle className="size-4" /> Incorrect
                    </>
                  )}
                </span>
              </div>

              <p className="text-sm font-semibold leading-relaxed sm:text-base">
                {q.prompt}
              </p>

              {(q.kind === "mcq" || q.kind === "console_mcq") && (
                <div className="space-y-3">
                  {q.kind === "console_mcq" && <ConsoleMockup data={q.console} />}
                  <div className="grid gap-2">
                    {q.options.map((opt, idx) => {
                      const isSelected = item.selectedOptionIndex === idx;
                      const isRight = q.correctOptionIndex === idx;
                      return (
                        <div
                          key={idx}
                          className={cn(
                            "flex items-start gap-2.5 rounded-lg border px-3 py-2 text-sm",
                            isRight &&
                              "border-emerald-500/60 bg-emerald-500/10 font-medium",
                            isSelected &&
                              !isRight &&
                              "border-rose-500/60 bg-rose-500/10"
                          )}
                        >
                          <span className="font-mono text-xs font-bold pt-0.5">
                            {OPTION_LETTERS[idx]}.
                          </span>
                          <span className="flex-1">{opt}</span>
                          {isRight && (
                            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              Correct Answer
                            </span>
                          )}
                          {isSelected && !isRight && (
                            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                              Your Pick
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {q.kind === "fill_blank" && (
                <FillBlankQuestion
                  question={q}
                  answers={item.blankAnswers}
                  disabled
                  showFeedback
                  onChangeBlank={() => {}}
                />
              )}

              {q.kind === "diagram_match" && (
                <DiagramQuestion
                  question={q}
                  slotAnswers={item.slotAnswers}
                  disabled
                  showFeedback
                  onChangeSlot={() => {}}
                />
              )}

              {q.explanation && (
                <div className="rounded-lg bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  <strong className="text-foreground">Explanation: </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}
