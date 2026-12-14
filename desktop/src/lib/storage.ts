import type { OfflineStoreState, QuizAttemptRecord, ThemePreference } from "./types";

const STORAGE_KEY = "its-reviewer-offline-v1";

const DEFAULT_STATE: OfflineStoreState = {
  version: 1,
  theme: "dark",
  activeAttempt: null,
  completedAttempts: [],
};

export function loadStoreState(): OfflineStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<OfflineStoreState>;
    if (parsed.version !== 1) return DEFAULT_STATE;
    return {
      version: 1,
      theme: parsed.theme === "light" ? "light" : "dark",
      activeAttempt: parsed.activeAttempt ?? null,
      completedAttempts: Array.isArray(parsed.completedAttempts)
        ? parsed.completedAttempts
        : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveStoreState(state: OfflineStoreState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function updateThemePreference(theme: ThemePreference): OfflineStoreState {
  const current = loadStoreState();
  const next = { ...current, theme };
  saveStoreState(next);
  return next;
}

export function saveActiveAttempt(attempt: QuizAttemptRecord | null): OfflineStoreState {
  const current = loadStoreState();
  const next = { ...current, activeAttempt: attempt };
  saveStoreState(next);
  return next;
}

export function recordCompletedAttempt(attempt: QuizAttemptRecord): OfflineStoreState {
  const current = loadStoreState();
  const next: OfflineStoreState = {
    ...current,
    activeAttempt:
      current.activeAttempt?.id === attempt.id ? null : current.activeAttempt,
    completedAttempts: [attempt, ...current.completedAttempts.filter((a) => a.id !== attempt.id)].slice(0, 50),
  };
  saveStoreState(next);
  return next;
}

export function clearHistory(): OfflineStoreState {
  const current = loadStoreState();
  const next: OfflineStoreState = {
    ...current,
    activeAttempt: null,
    completedAttempts: [],
  };
  saveStoreState(next);
  return next;
}

export function exportStoreJson(): string {
  return JSON.stringify(loadStoreState(), null, 2);
}

export function importStoreJson(raw: string): OfflineStoreState {
  const parsed = JSON.parse(raw) as Partial<OfflineStoreState>;
  if (parsed.version !== 1 || !Array.isArray(parsed.completedAttempts)) {
    throw new Error("Invalid backup file format.");
  }
  const next: OfflineStoreState = {
    version: 1,
    theme: parsed.theme === "light" ? "light" : "dark",
    activeAttempt: parsed.activeAttempt ?? null,
    completedAttempts: parsed.completedAttempts,
  };
  saveStoreState(next);
  return next;
}
