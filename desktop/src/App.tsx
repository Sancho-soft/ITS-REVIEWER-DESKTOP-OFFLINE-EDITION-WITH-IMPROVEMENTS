import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Download,
  LayoutDashboard,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  WifiOff,
} from "lucide-react";
import { Dashboard } from "./components/Dashboard";
import { QuizRunner } from "./components/QuizRunner";
import { ResultsView } from "./components/ResultsView";
import { TermsAndCheatSheet } from "./components/TermsAndCheatSheet";
import { createQuizAttempt } from "./lib/generator";
import {
  clearHistory,
  exportStoreJson,
  importStoreJson,
  loadStoreState,
  recordCompletedAttempt,
  saveActiveAttempt,
  updateThemePreference,
} from "./lib/storage";
import type {
  OfflineStoreState,
  QuizAttemptRecord,
  QuizMode,
  QuizStyle,
} from "./lib/types";
import { cn } from "./lib/utils";

type ViewState =
  | { page: "dashboard" }
  | { page: "reference" }
  | { page: "quiz" }
  | { page: "results"; attempt: QuizAttemptRecord };

export function App() {
  const [store, setStore] = useState<OfflineStoreState>(() => loadStoreState());
  const [view, setView] = useState<ViewState>({ page: "dashboard" });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (store.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [store.theme]);

  function showToast(msg: string) {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3500);
  }

  function handleToggleTheme() {
    const nextTheme = store.theme === "dark" ? "light" : "dark";
    setStore(updateThemePreference(nextTheme));
  }

  function handleStartQuiz(
    mode: QuizMode,
    style: QuizStyle,
    focusTopics: string[]
  ) {
    const attempt = createQuizAttempt({ mode, style, focusTopics });
    setStore(saveActiveAttempt(attempt));
    setView({ page: "quiz" });
  }

  function handleSaveActive(updated: QuizAttemptRecord) {
    setStore(saveActiveAttempt(updated));
  }

  function handleCompleteAttempt(completed: QuizAttemptRecord) {
    setStore(recordCompletedAttempt(completed));
    setView({ page: "results", attempt: completed });
  }

  function handleDiscardActive() {
    setStore(saveActiveAttempt(null));
    setView({ page: "dashboard" });
  }

  function handleExportBackup() {
    const json = exportStoreJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `its-reviewer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported offline progress backup.");
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const next = importStoreJson(String(reader.result ?? ""));
        setStore(next);
        showToast("Imported offline progress backup.");
      } catch {
        showToast("Failed to import backup: invalid JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleResetHistory() {
    if (window.confirm("Clear all saved offline attempts and stats?")) {
      setStore(clearHistory());
      setView({ page: "dashboard" });
      showToast("Cleared local history.");
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView({ page: "dashboard" })}
              className="flex cursor-pointer items-center gap-2 font-bold tracking-tight"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ShieldCheck className="size-4" />
              </span>
              <span className="hidden sm:inline">ITS Cybersecurity Reviewer</span>
              <span className="sm:hidden">ITS Reviewer</span>
            </button>

            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <WifiOff className="size-3" />
              Offline Desktop
            </span>
          </div>

          <nav className="flex items-center gap-1.5">
            {view.page !== "quiz" && (
              <>
                <button
                  type="button"
                  onClick={() => setView({ page: "dashboard" })}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold",
                    view.page === "dashboard"
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-accent"
                  )}
                >
                  <LayoutDashboard className="size-3.5" />
                  <span className="hidden md:inline">Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView({ page: "reference" })}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold",
                    view.page === "reference"
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-accent"
                  )}
                >
                  <BookOpen className="size-3.5" />
                  <span className="hidden md:inline">Cheat Sheet &amp; Terms</span>
                </button>
                <button
                  type="button"
                  title="Export progress JSON"
                  onClick={handleExportBackup}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium hover:bg-accent"
                >
                  <Download className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Import progress JSON"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium hover:bg-accent"
                >
                  <Upload className="size-3.5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                {store.completedAttempts.length > 0 && (
                  <button
                    type="button"
                    title="Clear local history"
                    onClick={handleResetHistory}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              title="Toggle theme"
              onClick={handleToggleTheme}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border p-1.5 hover:bg-accent"
            >
              {store.theme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </button>
          </nav>
        </div>
      </header>

      {statusMessage && (
        <div className="mx-auto mt-3 max-w-6xl px-4">
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {statusMessage}
          </div>
        </div>
      )}

      {view.page === "dashboard" && (
        <Dashboard
          activeAttempt={store.activeAttempt}
          completedAttempts={store.completedAttempts}
          onStartQuiz={handleStartQuiz}
          onResumeAttempt={() => setView({ page: "quiz" })}
          onDiscardActive={handleDiscardActive}
          onViewResults={(attempt) => setView({ page: "results", attempt })}
          onOpenReference={() => setView({ page: "reference" })}
        />
      )}

      {view.page === "reference" && <TermsAndCheatSheet />}

      {view.page === "quiz" && store.activeAttempt && (
        <QuizRunner
          key={store.activeAttempt.id}
          attempt={store.activeAttempt}
          onSaveAttempt={handleSaveActive}
          onCompleteAttempt={handleCompleteAttempt}
          onDiscardAttempt={handleDiscardActive}
        />
      )}

      {view.page === "results" && (
        <ResultsView
          attempt={view.attempt}
          onBackDashboard={() => setView({ page: "dashboard" })}
          onRetakeSameMode={(prev) =>
            handleStartQuiz(prev.mode, prev.style, prev.focusTopics ?? [])
          }
        />
      )}
    </div>
  );
}
export default App;
