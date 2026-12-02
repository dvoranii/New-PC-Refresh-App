import type { TrackerState } from "../types";

export const STORAGE_KEY = "vaughan-refresh-v1";

export const emptyState = (): TrackerState => ({
  version: 1,
  settings: { cap: 5, currentDay: "1" },
  techs: [],
  people: [],
  log: [],
});

export function loadState(): TrackerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    const base = emptyState();
    // Merge so older saves pick up any new fields we add later
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...parsed.settings },
    };
  } catch (err) {
    console.error("Failed to load saved state", err);
    return emptyState();
  }
}

export function saveState(state: TrackerState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.error("Failed to save state", err);
    return false;
  }
}

export const uid = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
