import { useMemo, useState } from "react";
import { useTracker } from "../../state/tracker-context";
import { OPEN_STATUSES } from "../../types";
import { Panel } from "../Panel/Panel";
import styles from "./TechPanel.module.css";

export function TechPanel() {
  const { state, dispatch } = useTracker();
  const { techs, people, settings } = state;

  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  // Per-tech counts: how many people assigned, how many laptops open
  const counts = useMemo(() => {
    const map: Record<string, { assigned: number; open: number }> = {};
    for (const t of techs) map[t.id] = { assigned: 0, open: 0 };
    for (const p of people) {
      if (!p.techId || !map[p.techId]) continue;
      map[p.techId].assigned++;
      if (OPEN_STATUSES.includes(p.status)) map[p.techId].open++;
    }
    return map;
  }, [techs, people]);

  const isTaken = (name: string, exceptId?: string) =>
    techs.some(
      (t) => t.id !== exceptId && t.name.toLowerCase() === name.toLowerCase()
    );

  function handleAdd() {
    const name = newName.trim();
    if (!name) return;
    if (isTaken(name)) {
      setError(`"${name}" is already on the list.`);
      return;
    }
    dispatch({ type: "addTech", name });
    setNewName("");
    setError("");
  }

  function startEdit(id: string, name: string) {
    setEditingId(id);
    setEditName(name);
    setError("");
  }

  function saveEdit() {
    if (!editingId) return;
    const name = editName.trim();
    if (!name) return;
    if (isTaken(name, editingId)) {
      setError(`"${name}" is already on the list.`);
      return;
    }
    dispatch({ type: "renameTech", id: editingId, name });
    setEditingId(null);
    setError("");
  }

  function handleRemove(id: string, name: string) {
    if (confirm(`Remove ${name} from the tech list?`))
      dispatch({ type: "removeTech", id });
  }

  return (
    <Panel title="Technicians">
      <div className="row">
        <label className="field">
          Current day
          <select
            value={settings.currentDay}
            onChange={(e) => dispatch({ type: "setDay", day: e.target.value })}
          >
            <option value="1">Day 1</option>
            <option value="2">Day 2</option>
            <option value="3">Day 3</option>
          </select>
        </label>
      </div>

      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          handleAdd();
        }}
      >
        <input
          placeholder="Tech name"
          value={newName}
          onChange={(e) => {
            setNewName(e.target.value);
            setError("");
          }}
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={!newName.trim()}
        >
          + Add tech
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {techs.length === 0 ? (
        <p className="muted">No techs yet. Add your first one above.</p>
      ) : (
        <ul className={styles.list}>
          {techs.map((t) => {
            const c = counts[t.id] ?? { assigned: 0, open: 0 };
            const atCap = c.open >= settings.cap;
            return (
              <li
                key={t.id}
                className={`${styles.item} ${atCap ? styles.atCap : ""}`}
              >
                {editingId === t.id ? (
                  <form
                    className={styles.editForm}
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveEdit();
                    }}
                  >
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                    <button type="submit" className="btn-primary">
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <span className={styles.name}>{t.name}</span>
                    <span
                      className={`${styles.count} ${
                        atCap ? styles.countFull : ""
                      }`}
                    >
                      {c.open}/{settings.cap} open
                    </span>
                    <span className="muted">· {c.assigned} assigned</span>
                    <span className={styles.spacer} />
                    <button onClick={() => startEdit(t.id, t.name)}>
                      Rename
                    </button>
                    <button
                      onClick={() => handleRemove(t.id, t.name)}
                      disabled={c.assigned > 0}
                      title={
                        c.assigned > 0
                          ? "Reassign their people first"
                          : undefined
                      }
                    >
                      Remove
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
