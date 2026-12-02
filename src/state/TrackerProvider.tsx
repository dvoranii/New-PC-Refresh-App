import { useEffect, useReducer, type ReactNode } from "react";
import { reducer } from "./reducer";
import { loadState, saveState, STORAGE_KEY } from "./storage";
import { TrackerContext } from "./tracker-context";

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    if (!saveState(state)) {
      alert(
        "Could not save to localStorage. Export a backup as soon as possible."
      );
    }
  }, [state]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY)
        dispatch({ type: "replace", state: loadState() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <TrackerContext.Provider value={{ state, dispatch }}>
      {children}
    </TrackerContext.Provider>
  );
}
