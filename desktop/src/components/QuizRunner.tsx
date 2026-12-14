import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import {
  evaluateAnswerItem,
  gradeAttemptItems,
  isItemAnswered,
} from "../lib/grading";
import {
  formatQuizModeLabel,
  type AttemptAnswerItem,
  type QuizAttemptRecord,
} from "../lib/types";
import { cn } from "../lib/utils";
import { ConsoleMockup } from "./ConsoleMockup";
import { DiagramQuestion } from "./DiagramQuestion";
import { FillBlankQuestion } from "./FillBlankQuestion";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function QuizRunner({
  attempt,
  onSaveAttempt,
  onCompleteAttempt,
  onDiscardAttempt,
}: {
  attempt: QuizAttemptRecord;
  onSaveAttempt: (updated: QuizAttemptRecord) => void;
  onCompleteAttempt: (completed: QuizAttemptRecord) => void;
  onDiscardAttempt: () => void;
}) {
  const [items, setItems] = useState<AttemptAnswerItem[]>(attempt.items);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showNavigator, setShowNavigator] = useState(false);
  const [showConfirmFinish, setShowConfirmFinish] = useState(false);

  const isStudyMode = attempt.style === "study";

  const expiresAtMs = useMemo(
    () => new Date(attempt.startedAt).getTime() + attempt.durationSeconds * 1000,
    [attempt.startedAt, attempt.durationSeconds]
  );

  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.floor((expiresAtMs - Date.now()) / 1000))
  );

  useEffect(() => {
    onSaveAttempt({
      ...attempt,
      items,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  useEffect(() => {
    if (isStudyMode) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAtMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        const { gradedItems, score } = gradeAttemptItems(items);
        onCompleteAttempt({
          ...attempt,
          status: "completed",
          score,
          completedAt: new Date().toISOString(),
          items: gradedItems,
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [attempt, expiresAtMs, isStudyMode, items, onCompleteAttempt]);

  const currentItem = items[currentIndex];
  const answeredCount = items.filter(isItemAnswered).length;
  const flaggedCount = items.filter((it) => it.isFlagged).length;
  const unansweredCount = items.length - answeredCount;

  function updateItem(idx: number, updater: (prev: AttemptAnswerItem) => AttemptAnswerItem) {
    setItems((prev) => prev.map((it, i) => (i === idx ? updater(it) : it)));
  }

  function handleSelectOption(optionIdx: number) {
    if (isStudyMode && currentItem.isChecked) return;
    updateItem(currentIndex, (prev) => ({
      ...prev,
      selectedOptionIndex: optionIdx,
    }));
  }

  function handleChangeBlank(blankIdx: number, val: string) {
    if (isStudyMode && currentItem.isChecked) return;
    updateItem(currentIndex, (prev) => {
      const nextBlanks = [...prev.blankAnswers];
      nextBlanks[blankIdx] = val;
      return { ...prev, blankAnswers: nextBlanks };
    });
  }

  function handleChangeSlot(slotId: string, val: string) {
    if (isStudyMode && currentItem.isChecked) return;
    updateItem(currentIndex, (prev) => ({
      ...prev,
      slotAnswers: { ...prev.slotAnswers, [slotId]: val },
    }));
  }

  function handleToggleFlag() {
    updateItem(currentIndex, (prev) => ({ ...prev, isFlagged: !prev.isFlagged }));
  }

  function handleCheckCurrent() {
    if (!isStudyMode) return;
    updateItem(currentIndex, (prev) => ({
      ...prev,
      isChecked: true,
      isCorrect: evaluateAnswerItem(prev),
    }));
  }

  function handleFinishQuiz() {
    const { gradedItems, score } = gradeAttemptItems(items);
    onCompleteAttempt({
      ...attempt,
      status: "completed",
      score,
      completedAt: new Date().toISOString(),
      items: gradedItems,
    });
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName ?? "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
      }
      if (showConfirmFinish) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentIndex((i) => Math.min(items.length - 1, i + 1));
        return;
      }
      if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        handleToggleFlag();
        return;
      }
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setShowNavigator((v) => !v);
        return;
      }

      const q = items[currentIndex]?.question;
      if (q && (q.kind === "mcq" || q.kind === "console_mcq")) {
        const keyMap: Record<string, number> = {
          "1": 0,
          a: 0,
          "2": 1,
          b: 1,
          "3": 2,
          c: 2,
          "4": 3,
          d: 3,
        };
        const opt = keyMap[e.key.toLowerCase()];
        if (opt !== undefined && opt < q.options.length) {
          e.preventDefault();
          handleSelectOption(opt);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!currentItem) return null;

  const q = currentItem.question;
  const showFeedback = Boolean(isStudyMode && currentItem.isChecked);

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-6">
      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold">
            {formatQuizModeLabel(attempt.mode)}
          </span>
          <span
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-semibold",
              isStudyMode
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            )}
          >
            {isStudyMode ? "Study Mode (Instant Check)" : "Exam Mode (Timed)"}
          </span>
          <span className="text-xs text-muted-foreground">
            {answeredCount}/{items.length} answered • {flaggedCount} flagged
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isStudyMode && (
            <div
              className={cn(
                "flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-bold",
                secondsLeft < 300
                  ? "border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "bg-background"
              )}
            >
              <Clock className="size-3.5" />
              {formatTimer(secondsLeft)}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowNavigator(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-xs font-medium hover:bg-accent"
          >
            <LayoutGrid className="size-3.5" />
            Navigator
          </button>

          <button
            type="button"
            onClick={() => setShowConfirmFinish(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            End &amp; Grade
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full bg-primary transition-all duration-200"
          style={{ width: `${Math.round((answeredCount / items.length) * 100)}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-xl border bg-card p-5 shadow-sm sm:p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border px-2.5 py-0.5 text-xs font-semibold">
                Question {currentItem.position} of {items.length}
              </span>
              <span className="rounded-md bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                {q.category}
              </span>
              <span className="rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase text-muted-foreground">
                {q.kind === "console_mcq"
                  ? "Console Analysis"
                  : q.kind === "fill_blank"
                    ? "Fill in the Blank"
                    : q.kind === "diagram_match"
                      ? "Interactive Diagram"
                      : q.sourceType === "term"
                        ? "Term Item"
                        : "Exam MCQ"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleFlag}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                currentItem.isFlagged
                  ? "border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "hover:bg-accent"
              )}
            >
              <Flag
                className={cn(
                  "size-3.5",
                  currentItem.isFlagged && "fill-amber-500 text-amber-500"
                )}
              />
              {currentItem.isFlagged ? "Flagged" : "Flag"}
            </button>
          </div>

          <h2 className="text-base font-semibold leading-relaxed sm:text-lg">
            {q.prompt}
          </h2>
        </div>

        {/* Question Body by Kind */}
        {(q.kind === "mcq" || q.kind === "console_mcq") && (
          <div className="space-y-4">
            {q.kind === "console_mcq" && <ConsoleMockup data={q.console} />}

            <div className="grid gap-2.5">
              {q.options.map((optText, idx) => {
                const isSelected = currentItem.selectedOptionIndex === idx;
                const isCorrectOption = idx === q.correctOptionIndex;

                return (
                  <button
                    key={`${currentItem.id}-opt-${idx}`}
                    type="button"
                    disabled={showFeedback}
                    onClick={() => handleSelectOption(idx)}
                    className={cn(
                      "flex w-full cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-left transition-all",
                      !showFeedback && isSelected && "border-primary bg-primary/10 ring-1 ring-primary",
                      !showFeedback && !isSelected && "bg-background hover:bg-accent/60",
                      showFeedback &&
                        isCorrectOption &&
                        "border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500",
                      showFeedback &&
                        isSelected &&
                        !isCorrectOption &&
                        "border-rose-500 bg-rose-500/10 ring-1 ring-rose-500"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold",
                        !showFeedback && isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                        showFeedback &&
                          isCorrectOption &&
                          "border-emerald-500 bg-emerald-500 text-white",
                        showFeedback &&
                          isSelected &&
                          !isCorrectOption &&
                          "border-rose-500 bg-rose-500 text-white"
                      )}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="min-w-0 flex-1 break-words pt-0.5 text-sm leading-relaxed sm:text-base">
                      {optText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {q.kind === "fill_blank" && (
          <FillBlankQuestion
            question={q}
            answers={currentItem.blankAnswers}
            disabled={showFeedback}
            showFeedback={showFeedback}
            onChangeBlank={handleChangeBlank}
            onEnterSubmit={isStudyMode && !showFeedback ? handleCheckCurrent : undefined}
          />
        )}

        {q.kind === "diagram_match" && (
          <DiagramQuestion
            question={q}
            slotAnswers={currentItem.slotAnswers}
            disabled={showFeedback}
            showFeedback={showFeedback}
            onChangeSlot={handleChangeSlot}
          />
        )}

        {/* Study Mode Instant Feedback Banner */}
        {showFeedback && (
          <div
            className={cn(
              "rounded-xl border p-4 text-sm",
              currentItem.isCorrect
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-rose-500/40 bg-rose-500/10"
            )}
          >
            <div className="mb-1 flex items-center gap-2 font-semibold">
              {currentItem.isCorrect ? (
                <>
                  <CheckCircle2 className="size-4 text-emerald-500" />
                  <span className="text-emerald-700 dark:text-emerald-300">
                    Correct!
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="size-4 text-rose-500" />
                  <span className="text-rose-700 dark:text-rose-300">
                    Not quite right
                  </span>
                </>
              )}
            </div>
            {q.explanation && (
              <p className="text-xs leading-relaxed text-foreground/90 sm:text-sm">
                {q.explanation}
              </p>
            )}
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
            Previous
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {isStudyMode && !showFeedback && (
              <button
                type="button"
                disabled={!isItemAnswered(currentItem)}
                onClick={handleCheckCurrent}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles className="size-4" />
                Check Answer
              </button>
            )}

            {currentIndex < items.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(items.length - 1, i + 1))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Next
                <ChevronRight className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmFinish(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Review &amp; Finish
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Shortcuts (outside text inputs): A–D / 1–4 select MCQ • ←/→ navigate • F flag • N navigator
      </p>

      {/* Navigator Modal */}
      {showNavigator && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl border bg-card p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Question Navigator</h3>
                <p className="text-xs text-muted-foreground">
                  {answeredCount} answered • {unansweredCount} remaining • {flaggedCount} flagged
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNavigator(false)}
                className="rounded-md p-1 hover:bg-accent cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="grid max-h-80 grid-cols-6 gap-2 overflow-y-auto p-1 sm:grid-cols-10">
              {items.map((item, idx) => {
                const answered = isItemAnswered(item);
                const active = idx === currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowNavigator(false);
                    }}
                    className={cn(
                      "relative flex h-9 cursor-pointer items-center justify-center rounded-md border text-xs font-semibold transition-colors",
                      active && "ring-2 ring-primary",
                      answered
                        ? "border-primary/40 bg-primary/15 text-foreground"
                        : "bg-background text-muted-foreground hover:bg-accent"
                    )}
                  >
                    {item.position}
                    {item.isFlagged && (
                      <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Finish Confirm Modal */}
      {showConfirmFinish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border bg-card p-5 shadow-xl space-y-4">
            <h3 className="text-lg font-bold">Finish &amp; Grade Quiz?</h3>
            <p className="text-sm text-muted-foreground">
              You have answered <strong>{answeredCount}</strong> of{" "}
              <strong>{items.length}</strong> questions
              {unansweredCount > 0 ? ` (${unansweredCount} unanswered will be marked incorrect)` : ""}.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={onDiscardAttempt}
                className="cursor-pointer rounded-lg px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10"
              >
                Discard Attempt
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmFinish(false)}
                  className="cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium hover:bg-accent"
                >
                  Keep Working
                </button>
                <button
                  type="button"
                  onClick={handleFinishQuiz}
                  className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  Submit &amp; View Score
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
