import { TechPanel } from "./components/TechPanel/TechPanel";
import { ExportButton } from "./components/ExportButton";
import { PeoplePanel } from "./components/PeoplePanel/PeoplePanel";
import { useTracker } from "./state/tracker-context";
import styles from "./App.module.css";

export default function App() {
  // Add dispatch here
  const { state, dispatch } = useTracker();

  return (
    <main className={styles.app}>
      <h1 className={styles.title}>Vaughan PC Refresh Tracker</h1>
      <ExportButton />
      <TechPanel />
      <PeoplePanel />

      <details className={styles.debug}>
        <summary className="muted">Debug: raw state</summary>

        {/* Add a small toolbar for the debug section */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            marginTop: "1rem",
            marginBottom: "1rem",
          }}
        >
          <button
            onClick={() => {
              if (
                confirm(
                  "Wipe the global log AND all individual employee histories?"
                )
              ) {
                dispatch({ type: "clearLogs" });
              }
            }}
          >
            Clear Debug Logs
          </button>

          {/* Optional: Show them how much space they are using */}
          <span
            className="muted"
            style={{ alignSelf: "center", fontSize: "0.85rem" }}
          >
            Storage used:{" "}
            {((JSON.stringify(state).length * 2) / 1024).toFixed(1)} KB
          </span>
        </div>

        <pre>{JSON.stringify(state, null, 2)}</pre>
      </details>
    </main>
  );
}
