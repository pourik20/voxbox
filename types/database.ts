// Database types for Supabase tables
// These are temporary models - additional attributes will be added in the future

export interface Box {
  id: string
  created_at: string
  user_id: string | null
}

export interface Event {
  id: string
  created_at: string
  user_id: string | null
  box_id: string | null
  title: string | null
  date_start: string | null
  date_end: string | null
}

// Type helpers for inserting new records (omitting auto-generated fields)
export type BoxInsert = Omit<Box, 'id' | 'created_at'>
export type EventInsert = Omit<Event, 'id' | 'created_at'>

// Type helpers for updates (all fields optional except id)
export type BoxUpdate = Partial<Omit<Box, 'id'>>
export type EventUpdate = Partial<Omit<Event, 'id'>>
