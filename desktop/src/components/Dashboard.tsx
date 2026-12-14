import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  History,
  Play,
  PlayCircle,
  Shuffle,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { PRACTICAL_BANK } from "../data/practical-bank";
import {
  getAllAvailableCategories,
  SEED_QUESTIONS,
  SEED_TERMS,
} from "../lib/generator";
import { computeCategoryPerformance, isItemAnswered } from "../lib/grading";
import {
  formatQuizModeLabel,
  type QuizAttemptRecord,
  type QuizMode,
  type QuizStyle,
} from "../lib/types";
import { cn } from "../lib/utils";

const MODE_CARDS: Array<{
  mode: QuizMode;
  title: string;
  badge: string;
  desc: string;
}> = [
  {
    mode: "exam_mix",
    title: "Real Exam Mix",
    badge: "50 items • 60 min",
    desc: "26 practical (console, diagrams, blanks, subnetting) + 19 MCQs + 5 terms.",
  },
  {
    mode: "practical_only",
    title: "Practical Scenarios",
    badge: "30 items • 40 min",
    desc: `Console attack logs, Diamond/SOAR diagrams, Linux/Windows CLI & subnetting (${PRACTICAL_BANK.length} total).`,
  },
  {
    mode: "topic_focus",
    title: "Topic Focus Drill",
    badge: "Up to 30 items",
    desc: "Pick the exact exam domains you want to drill right now.",
  },
  {
    mode: "classic_mcq",
    title: "Classic 185 MCQs",
    badge: "50 items • 60 min",
    desc: `Pure random draw from all ${SEED_QUESTIONS.length} original ITS Reviewer items.`,
  },
  {
    mode: "terms_only",
    title: "Terms & Laws Drill",
    badge: `${SEED_TERMS.length} items • 25 min`,
    desc: `Shuffled drill covering all ${SEED_TERMS.length} regulations & frameworks.`,
  },
];

function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function Dashboard({
  activeAttempt,
  completedAttempts,
  onStartQuiz,
  onResumeAttempt,
  onDiscardActive,
  onViewResults,
  onOpenReference,
}: {
  activeAttempt: QuizAttemptRecord | null;
  completedAttempts: QuizAttemptRecord[];
  onStartQuiz: (mode: QuizMode, style: QuizStyle, focusTopics: string[]) => void;
  onResumeAttempt: () => void;
  onDiscardActive: () => void;
  onViewResults: (attempt: QuizAttemptRecord) => void;
  onOpenReference: () => void;
}) {
  const [selectedMode, setSelectedMode] = useState<QuizMode>("exam_mix");
  const [selectedStyle, setSelectedStyle] = useState<QuizStyle>("study");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([
    "CONSOLE ATTACK INTERPRETATION",
    "NETWORKING & SUBNETTING",
    "DIAMOND MODEL OF INTRUSION ANALYSIS",
    "SOAR & SECURITY AUTOMATION",
  ]);

  const allCategories = useMemo(() => getAllAvailableCategories(), []);

  const stats = useMemo(() => {
    const scores = completedAttempts.map((a) =>
      Math.round(((a.score ?? 0) / a.totalQuestions) * 100)
    );
    const avgScore =
      scores.length > 0
        ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
        : null;
    const bestScore = scores.length > 0 ? Math.max(...scores) : null;
    const totalPracticed = completedAttempts.reduce(
      (sum, a) => sum + a.totalQuestions,
      0
    );
    const allItems = completedAttempts.flatMap((a) => a.items);
    const categoryStats = computeCategoryPerformance(allItems);

    return { avgScore, bestScore, totalPracticed, categoryStats };
  }, [completedAttempts]);

  function toggleTopic(topic: string) {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  }

  const activeAnsweredCount = activeAttempt
    ? activeAttempt.items.filter(isItemAnswered).length
    : 0;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            ITS Cybersecurity Offline Workspace
          </h1>
          <p className="text-sm text-muted-foreground">
            {PRACTICAL_BANK.length} practical scenarios + {SEED_QUESTIONS.length} MCQs +{" "}
            {SEED_TERMS.length} terms — stored 100% locally on your machine.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenReference}
          className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border bg-card px-3.5 py-2 text-sm font-medium hover:bg-accent"
        >
          <BookOpen className="size-4" />
          Exam Cheat Sheet &amp; Flashcards
        </button>
      </div>

      {/* Start Quiz Card */}
      <section className="rounded-2xl border border-primary/20 bg-card p-5 shadow-xs sm:p-6 space-y-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold">
                <Shuffle className="size-3" /> Non-Sequential Shuffle
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                <Cpu className="size-3" /> Console • Diagrams • Fill-in-the-Blank • Subnetting
              </span>
            </div>
            <h2 className="text-xl font-bold">Start a Practice Session</h2>
          </div>

          {/* Study vs Exam Toggle */}
          <div className="inline-flex w-fit rounded-lg border bg-background p-1">
            <button
              type="button"
              onClick={() => setSelectedStyle("study")}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                selectedStyle === "study"
                  ? "bg-emerald-600 text-white"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Study Mode (Instant Check)
            </button>
            <button
              type="button"
              onClick={() => setSelectedStyle("exam")}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                selectedStyle === "exam"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Exam Mode (Timed)
            </button>
          </div>
        </div>

        {/* Mode Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {MODE_CARDS.map((card) => {
            const active = selectedMode === card.mode;
            return (
              <button
                key={card.mode}
                type="button"
                onClick={() => setSelectedMode(card.mode)}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                  active
                    ? "border-primary bg-primary/10 ring-1 ring-primary"
                    : "bg-background hover:bg-accent/60"
                )}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-sm font-bold">{card.title}</span>
                  {card.mode === "exam_mix" && (
                    <Sparkles className="size-3.5 shrink-0 text-primary" />
                  )}
                </div>
                <span className="text-xs font-semibold text-primary">
                  {card.badge}
                </span>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {card.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Topic Picker when Topic Focus selected */}
        {selectedMode === "topic_focus" && (
          <div className="rounded-xl border bg-muted/30 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Select Topics ({selectedTopics.length} selected)
              </span>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedTopics(allCategories)}
                  className="cursor-pointer font-medium text-primary hover:underline"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTopics([])}
                  className="cursor-pointer font-medium text-muted-foreground hover:underline"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((topic) => {
                const picked = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      picked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:bg-accent"
                    )}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={selectedMode === "topic_focus" && selectedTopics.length === 0}
          onClick={() => onStartQuiz(selectedMode, selectedStyle, selectedTopics)}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:text-base"
        >
          <Play className="size-4" />
          Start {formatQuizModeLabel(selectedMode)} ({selectedStyle === "study" ? "Study Mode" : "Timed Exam"})
        </button>
      </section>

      {/* Active Attempt Resume Banner */}
      {activeAttempt && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                In Progress
              </span>
              <span className="text-xs text-muted-foreground">
                Started {formatShortDate(activeAttempt.startedAt)}
              </span>
            </div>
            <p className="text-sm font-semibold">
              {formatQuizModeLabel(activeAttempt.mode)} — {activeAnsweredCount} of{" "}
              {activeAttempt.totalQuestions} answered
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDiscardActive}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium hover:bg-background/60"
            >
              <Trash2 className="size-3.5" /> Discard
            </button>
            <button
              type="button"
              onClick={onResumeAttempt}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
            >
              <PlayCircle className="size-4" /> Resume Quiz
            </button>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Completed Runs</span>
            <CheckCircle2 className="size-4" />
          </div>
          <div className="text-2xl font-bold">{completedAttempts.length}</div>
          <p className="text-xs text-muted-foreground">Saved offline locally</p>
        </div>

        <div className="rounded-xl border bg-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Average Score</span>
            <Target className="size-4" />
          </div>
          <div className="text-2xl font-bold">
            {stats.avgScore !== null ? `${stats.avgScore}%` : "—"}
          </div>
          <p className="text-xs text-muted-foreground">Passing target: 70%</p>
        </div>

        <div className="rounded-xl border bg-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Best Score</span>
            <Award className="size-4" />
          </div>
          <div className="text-2xl font-bold">
            {stats.bestScore !== null ? `${stats.bestScore}%` : "—"}
          </div>
          <p className="text-xs text-muted-foreground">Personal high</p>
        </div>

        <div className="rounded-xl border bg-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Items Practiced</span>
            <Clock className="size-4" />
          </div>
          <div className="text-2xl font-bold">{stats.totalPracticed}</div>
          <p className="text-xs text-muted-foreground">
            Pool: {PRACTICAL_BANK.length + SEED_QUESTIONS.length + SEED_TERMS.length} items
          </p>
        </div>
      </div>

      {/* History + Topic Breakdown */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <History className="size-4 text-muted-foreground" />
            <h3 className="text-base font-bold">Recent Offline Attempts</h3>
          </div>

          {completedAttempts.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              No completed runs yet. Launch <strong>Real Exam Mix</strong> or{" "}
              <strong>Practical Scenarios</strong> above!
            </div>
          ) : (
            <div className="space-y-2.5">
              {completedAttempts.slice(0, 8).map((attempt) => {
                const pct = Math.round(
                  ((attempt.score ?? 0) / attempt.totalQuestions) * 100
                );
                const passed = pct >= 70;
                return (
                  <div
                    key={attempt.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-secondary px-2 py-0.5 text-xs font-semibold">
                          {formatQuizModeLabel(attempt.mode)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatShortDate(attempt.completedAt ?? attempt.startedAt)}
                        </span>
                      </div>
                      <p className="text-xs font-medium">
                        {attempt.score ?? 0} / {attempt.totalQuestions} correct
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-bold",
                          passed
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        )}
                      >
                        {pct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onViewResults(attempt)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-accent"
                      >
                        Review <ArrowRight className="size-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-card p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold">Topic Accuracy Breakdown</h3>
            <p className="text-xs text-muted-foreground">
              Weakest topics appear first so you know what to drill next.
            </p>
          </div>

          {stats.categoryStats.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Finish a quiz to track your accuracy across Subnetting, Console Logs, Diamond Model, SOAR, AD/GPO, Linux, and Risk Management.
            </div>
          ) : (
            <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
              {stats.categoryStats.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium">{cat.category}</span>
                    <span className="shrink-0 text-muted-foreground">
                      {cat.correct}/{cat.total} ({cat.accuracy}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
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
          )}
        </div>
      </div>
    </main>
  );
}
