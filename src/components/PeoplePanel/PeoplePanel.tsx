import { useMemo, useState } from "react";
import { useTracker } from "../../state/tracker-context";
import { STATUSES, type Status } from "../../types";
import { Panel } from "../Panel/Panel";
import styles from "./PeoplePanel.module.css";

export function PeoplePanel() {
  const { state, dispatch } = useTracker();
  const { people, techs } = state;

  const [name, setName] = useState("");
  const [desk, setDesk] = useState("");

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTechId, setFilterTechId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [reassigningId, setReassigningId] = useState<string | null>(null);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    dispatch({ type: "addPerson", name, desk });
    setName("");
    setDesk("");
  }

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    STATUSES.forEach((s) => {
      counts[s] = 0;
    });
    people.forEach((p) => {
      if (counts[p.status] !== undefined) counts[p.status]++;
    });
    return counts;
  }, [people]);

  const filteredPeople = useMemo(() => {
    return people.filter((p) => {
      const matchesTech = filterTechId ? p.techId === filterTechId : true;
      const matchesStatus = filterStatus ? p.status === filterStatus : true;
      const query = searchQuery.toLowerCase();
      const matchesText = searchQuery
        ? p.name.toLowerCase().includes(query) ||
          p.desk.toLowerCase().includes(query)
        : true;
      return matchesTech && matchesText && matchesStatus;
    });
  }, [people, filterTechId, searchQuery, filterStatus]);

  return (
    <Panel title="Employees / Dispatch List">
      {/* Status Dashboard */}
      <div className={styles.statsRow}>
        {STATUSES.map((status) => (
          <div key={status} className={styles.statBadge}>
            <span className="muted" style={{ fontSize: "0.85rem" }}>
              {status}
            </span>
            <strong style={{ fontSize: "1.2rem" }}>
              {statusCounts[status]}
            </strong>
          </div>
        ))}
      </div>
      <form
        className="row"
        onSubmit={handleAdd}
        style={{ marginBottom: "1rem" }}
      >
        <input
          placeholder="Employee Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          placeholder="Desk #"
          value={desk}
          onChange={(e) => setDesk(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          + Add Employee
        </button>
      </form>

      <div className={`row ${styles.filterRow}`}>
        <input
          type="search"
          placeholder="Search name or desk..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={filterTechId}
          onChange={(e) => setFilterTechId(e.target.value)}
        >
          <option value="">All Technicians</option>
          {techs.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        {(searchQuery || filterTechId || filterStatus) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setFilterTechId("");
              setFilterStatus("");
            }}
          >
            Clear
          </button>
        )}
      </div>

      {people.length === 0 ? (
        <p className="muted">No employees added yet.</p>
      ) : filteredPeople.length === 0 ? (
        <p className="muted">No employees match your current filters.</p>
      ) : (
        <ul className={styles.list}>
          {filteredPeople.map((person) => {
            const assignedTech = techs.find((t) => t.id === person.techId);
            const isReassigning = reassigningId === person.id;

            // COLOR CODING LOGIC
            let cardColorClass = "";
            if (person.status === "Done") cardColorClass = styles.cardDone;
            else if (person.status === "In Progress")
              cardColorClass = styles.cardInProgress;
            else if (person.status === "Needs IT")
              cardColorClass = styles.cardNeedsIT;
            else if (person.status === "Absent")
              cardColorClass = styles.cardAbsent;

            return (
              <li
                key={person.id}
                className={`${styles.card} ${cardColorClass}`}
              >
                <div className={styles.header}>
                  <div>
                    <strong className={styles.name}>{person.name}</strong>
                    {person.desk && (
                      <span className="muted"> · Desk {person.desk}</span>
                    )}
                  </div>
                  <button
                    className={styles.removeBtn}
                    onClick={() => {
                      if (confirm(`Remove ${person.name}?`))
                        dispatch({ type: "removePerson", id: person.id });
                    }}
                  >
                    ×
                  </button>
                </div>

                <div className={styles.controls}>
                  <div className={styles.field}>
                    <span>Tech:</span>
                    {person.techId && !isReassigning ? (
                      <div className={styles.assignedTech}>
                        <strong>{assignedTech?.name || "Unknown"}</strong>
                        <button
                          type="button"
                          onClick={() => setReassigningId(person.id)}
                          className={styles.changeTechBtn}
                        >
                          Change
                        </button>
                      </div>
                    ) : (
                      <div className={styles.assigningTech}>
                        <select
                          value={person.techId || ""}
                          onChange={(e) => {
                            dispatch({
                              type: "updatePerson",
                              id: person.id,
                              updates: { techId: e.target.value || null },
                            });
                            setReassigningId(null);
                          }}
                        >
                          <option value="">-- Unassigned --</option>
                          {techs.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                        {person.techId && (
                          <button
                            type="button"
                            onClick={() => setReassigningId(null)}
                            className={styles.cancelTechBtn}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <label className={styles.field}>
                    Status:
                    <select
                      value={person.status}
                      onChange={(e) =>
                        dispatch({
                          type: "updatePerson",
                          id: person.id,
                          updates: { status: e.target.value as Status },
                        })
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className={styles.field}>
                    Notes:
                    <textarea
                      placeholder="Add notes..."
                      value={person.notes}
                      onChange={(e) =>
                        dispatch({
                          type: "updatePerson",
                          id: person.id,
                          updates: { notes: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
