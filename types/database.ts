export interface Box {
  id: string;
  title: string;
  created_at: string;
  admin_id: string | null;
}

export interface BoxOperator {
  box_id: string;
  user_id: string;
  created_at?: string;
}

export interface Event {
  id: string;
  created_at: string;
  user_id: string | null;
  box_id: string | null;
  title: string | null;
  date_start: string | null;
  date_end: string | null;
  label_a: string | null;
  label_b: string | null;
  label_c: string | null;
  label_d: string | null;
}

export interface Report {
  id: string;
  box_id: string | null;
  button1: number | null;
  button2: number | null;
  button3: number | null;
  button4: number | null;
  timestamp: string | null;
  fcount: number | null;
}

// Globální role (uloženo v Session)
export enum SystemRole {
  OWNER = "owner",
  ADMIN = "admin",
  OPERATOR = "operator",
  USER = "user",
}

// Type helpers for inserting new records (omitting auto-generated fields)
export type BoxInsert = Omit<Box, "id" | "created_at">;
export type EventInsert = Omit<Event, "id" | "created_at">;
export type ReportInsert = Omit<Report, "id">;

// Type helpers for updates (all fields optional except id)
export type BoxUpdate = Partial<Omit<Box, "id">>;
export type EventUpdate = Partial<Omit<Event, "id">>;
export type ReportUpdate = Partial<Omit<Report, "id">>;
