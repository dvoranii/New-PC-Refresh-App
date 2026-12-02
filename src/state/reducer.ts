import { type LogType, type TrackerState, type Person } from "../types";
import { emptyState, now, uid } from "./storage";

export type Action =
  | { type: "replace"; state: TrackerState }
  | { type: "reset" }
  | { type: "clearLogs" }
  | { type: "addTech"; name: string }
  | { type: "renameTech"; id: string; name: string }
  | { type: "removeTech"; id: string }
  | { type: "setCap"; cap: number }
  | { type: "setDay"; day: string }
  // Removed oldAsset from addPerson
  | { type: "addPerson"; name: string; desk: string; techId?: string }
  | {
      type: "updatePerson";
      id: string;
      updates: Partial<Omit<Person, "id" | "history" | "updated">>;
    }
  | { type: "removePerson"; id: string };
// Adds an entry to the event log (newest first)
function addLog(
  state: TrackerState,
  msg: string,
  type: LogType = "event"
): TrackerState {
  return { ...state, log: [{ id: uid(), t: now(), msg, type }, ...state.log] };
}

const nameTaken = (state: TrackerState, name: string, exceptId?: string) =>
  state.techs.some(
    (t) => t.id !== exceptId && t.name.toLowerCase() === name.toLowerCase()
  );

export function reducer(state: TrackerState, action: Action): TrackerState {
  switch (action.type) {
    case "replace":
      return action.state;

    case "reset":
      return emptyState();

    case "addTech": {
      const name = action.name.trim();
      if (!name || nameTaken(state, name)) return state;
      const next = { ...state, techs: [...state.techs, { id: uid(), name }] };
      return addLog(next, `Tech added: ${name}`);
    }

    case "renameTech": {
      const name = action.name.trim();
      const tech = state.techs.find((t) => t.id === action.id);
      if (
        !tech ||
        !name ||
        tech.name === name ||
        nameTaken(state, name, action.id)
      )
        return state;
      const next = {
        ...state,
        techs: state.techs.map((t) =>
          t.id === action.id ? { ...t, name } : t
        ),
      };
      return addLog(next, `Tech renamed: ${tech.name} → ${name}`);
    }

    case "removeTech": {
      const tech = state.techs.find((t) => t.id === action.id);
      // Safety net: never remove a tech who still owns people
      if (!tech || state.people.some((p) => p.techId === action.id))
        return state;
      const next = {
        ...state,
        techs: state.techs.filter((t) => t.id !== action.id),
      };
      return addLog(next, `Tech removed: ${tech.name}`);
    }

    case "setCap": {
      const cap = Math.max(1, Math.floor(action.cap));
      if (!Number.isFinite(cap) || cap === state.settings.cap) return state;
      const next = { ...state, settings: { ...state.settings, cap } };
      return addLog(next, `Open-laptop cap set to ${cap}`);
    }

    case "setDay": {
      if (action.day === state.settings.currentDay) return state;
      const next = {
        ...state,
        settings: { ...state.settings, currentDay: action.day },
      };
      return addLog(next, `Current day set to Day ${action.day}`);
    }

    case "addPerson": {
      const name = action.name.trim();
      if (!name) return state;
      const newPerson: Person = {
        id: uid(),
        name,
        desk: action.desk.trim(),
        techId: action.techId || null,
        status: "Not Started",
        day: state.settings.currentDay,
        release: "",
        newSerial: "",
        oldAsset: "", // Kept in type, just empty
        notes: "",
        updated: now(),
        history: [{ t: now(), msg: "Employee added to tracker" }],
      };
      const next = { ...state, people: [...state.people, newPerson] };
      return addLog(next, `Person added: ${name}`);
    }

    case "updatePerson": {
      const person = state.people.find((p) => p.id === action.id);
      if (!person) return state;

      if (action.updates.status && action.updates.status !== "Done") {
        action.updates.release = "";
      }

      // Safety net: If trying to set release to "Yes" but status isn't Done, ignore it
      if (
        action.updates.release === "Yes" &&
        (action.updates.status || person.status) !== "Done"
      ) {
        action.updates.release = "";
      }

      const newTechId = action.updates.techId;
      const isReassigning =
        newTechId !== undefined && newTechId !== person.techId;

      let historyMsg = "";
      let logMsg = "";

      // Figure out WHAT changed so we only log meaningful events
      if (isReassigning) {
        const newTech = state.techs.find((t) => t.id === newTechId);
        const techName = newTech ? newTech.name : "Unassigned";
        historyMsg = `Reassigned to tech: ${techName}`;
        logMsg = `${person.name} reassigned to ${techName}`;
      } else if (
        action.updates.status &&
        action.updates.status !== person.status
      ) {
        historyMsg = `Status changed to: ${action.updates.status}`;
        logMsg = `${person.name} status → ${action.updates.status}`;
      } else if (
        action.updates.release !== undefined &&
        action.updates.release !== person.release
      ) {
        historyMsg = `Old IP Release: ${action.updates.release || "Pending"}`;
      }

      const updatedPerson: Person = {
        ...person,
        ...action.updates,
        updated: now(),
        // Only add to history if historyMsg is not empty
        history: historyMsg
          ? [...person.history, { t: now(), msg: historyMsg }]
          : person.history,
      };

      const next = {
        ...state,
        people: state.people.map((p) =>
          p.id === action.id ? updatedPerson : p
        ),
      };

      if (logMsg) {
        return addLog(next, logMsg);
      }

      return next;
    }
    case "removePerson": {
      const person = state.people.find((p) => p.id === action.id);
      if (!person) return state;
      const next = {
        ...state,
        people: state.people.filter((p) => p.id !== action.id),
      };
      return addLog(next, `Person removed: ${person.name}`);
    }

    case "clearLogs":
      return {
        ...state,
        log: [],
        people: state.people.map((p) => ({ ...p, history: [] })),
      };

    default:
      return state;
  }
}
