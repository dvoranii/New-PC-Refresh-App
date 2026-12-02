import { createContext, useContext, type Dispatch } from "react";
import type { TrackerState } from "../types";
import type { Action } from "./reducer";

interface TrackerContextValue {
  state: TrackerState;
  dispatch: Dispatch<Action>;
}

export const TrackerContext = createContext<TrackerContextValue | null>(null);

export function useTracker() {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error("useTracker must be used inside <TrackerProvider>");
  return ctx;
}
