import type { Entry, TimerState } from "./types";

const KEY = "baby-voice-log:v1";

export interface PersistedState {
  entries: Entry[];
  reminderAt: string | null;
  timer: TimerState;
}

export function loadPersisted(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.entries)) return null;
    return parsed as PersistedState;
  } catch {
    return null;
  }
}

export function savePersisted(state: PersistedState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage unavailable (private browsing quota, etc.) — fail silently
  }
}
