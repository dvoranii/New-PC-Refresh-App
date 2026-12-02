export const STATUSES = [
  "Not Started",
  "In Progress",
  "Done",
  "Needs IT",
  "Absent",
] as const;

export type Status = (typeof STATUSES)[number];

export const OPEN_STATUSES: Status[] = [];

// The happy path, in order
export const FLOW: Status[] = ["Not Started", "In Progress", "Done"];

export type Release = "" | "Yes" | "Blocked";

export interface HistoryEntry {
  t: string; // ISO timestamp
  msg: string;
}

export interface Tech {
  id: string;
  name: string;
}

export interface Person {
  id: string;
  name: string;
  desk: string;
  techId: string | null;
  status: Status;
  day: string;
  release: Release; // was the OLD laptop's IP released?
  newSerial: string;
  oldAsset: string;
  notes: string;
  updated: string;
  history: HistoryEntry[];
}

export type LogType = "note" | "event" | "cap-override" | "dhcp-incident";

export interface LogEntry {
  id: string;
  t: string;
  msg: string;
  type: LogType;
  resolvedAt?: string;
}

export interface Settings {
  cap: number;
  currentDay: string;
}

export interface TrackerState {
  version: 1;
  settings: Settings;
  techs: Tech[];
  people: Person[];
  log: LogEntry[];
}
