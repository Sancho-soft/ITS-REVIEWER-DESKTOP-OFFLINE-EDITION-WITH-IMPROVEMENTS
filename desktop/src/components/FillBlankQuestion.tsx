import { CheckCircle2, XCircle } from "lucide-react";
import { isBlankCorrect } from "../lib/grading";
import type { FillBlankQuestion as FillBlankQuestionType } from "../lib/types";
import { cn } from "../lib/utils";
import { ConsoleMockup } from "./ConsoleMockup";

export function FillBlankQuestion({
  question,
  answers,
  disabled,
  showFeedback,
  onChangeBlank,
  onEnterSubmit,
}: {
  question: FillBlankQuestionType;
  answers: string[];
  disabled?: boolean;
  showFeedback?: boolean;
  onChangeBlank: (blankIndex: number, value: string) => void;
  onEnterSubmit?: () => void;
}) {
  // Split template around {{0}}, {{1}}, etc.
  const parts = question.template.split(/(\{\{\d+\}\})/g);

  return (
    <div className="space-y-4">
      {question.console && <ConsoleMockup data={question.console} />}

      <div className="rounded-xl border bg-muted/40 p-4 font-mono text-sm leading-loose">
        {parts.map((part, idx) => {
          const match = part.match(/^\{\{(\d+)\}\}$/);
          if (!match) {
            return <span key={idx}>{part}</span>;
          }
          const blankIdx = Number(match[1]);
          const val = answers[blankIdx]?.trim();
          const blank = question.blanks[blankIdx];
          const ok =
            showFeedback && blank
              ? isBlankCorrect(answers[blankIdx], blank.acceptedAnswers, blank.caseSensitive)
              : null;

          return (
            <span
              key={idx}
              className={cn(
                "mx-1 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold align-baseline",
                ok === true &&
                  "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                ok === false &&
                  "border-rose-500/50 bg-rose-500/15 text-rose-700 dark:text-rose-300",
                ok === null &&
                  (val
                    ? "border-primary/50 bg-primary/10 text-foreground"
                    : "border-dashed border-muted-foreground/50 bg-background text-muted-foreground")
              )}
            >
              [{blankIdx + 1}] {val || "_____"}
            </span>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {question.blanks.map((blank, idx) => {
          const currentVal = answers[idx] ?? "";
          const ok = showFeedback
            ? isBlankCorrect(currentVal, blank.acceptedAnswers, blank.caseSensitive)
            : null;

          return (
            <div key={idx} className="space-y-1.5">
              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-foreground">
                <span>
                  Blank #{idx + 1}: {blank.label}
                </span>
                {showFeedback && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-medium",
                      ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                    )}
                  >
                    {ok ? (
                      <>
                        <CheckCircle2 className="size-3.5" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="size-3.5" /> Expected:{" "}
                        <code className="rounded bg-muted px-1">
                          {blank.acceptedAnswers[0]}
                        </code>
                      </>
                    )}
                  </span>
                )}
              </label>
              <input
                type="text"
                value={currentVal}
                disabled={disabled}
                placeholder={blank.placeholder ?? "Type your answer..."}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => onChangeBlank(idx, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && onEnterSubmit && !disabled) {
                    e.preventDefault();
                    onEnterSubmit();
                  }
                }}
                className={cn(
                  "w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-ring",
                  ok === true && "border-emerald-500/70 bg-emerald-500/5",
                  ok === false && "border-rose-500/70 bg-rose-500/5"
                )}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
