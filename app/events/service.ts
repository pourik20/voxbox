import { SupabaseClient } from "@supabase/supabase-js";
import { Event } from "@/types/database";

export interface EventStats {
  a: number;
  b: number;
  c: number;
  d: number;
  total: number;
}

export async function getEventStats(supabase: SupabaseClient, event: Event): Promise<EventStats> {
  // Best practice for calculating deltas from cumulative counters:
  // Delta = (Value at End) - (Value at Start)
  // Value at Start = Last report BEFORE or AT the start time (Baseline)
  // Value at End = Last report BEFORE or AT the end time (Snapshot)

  // 1. Fetch the End Snapshot (Latest report within the event period)
  let endSnapshotQuery = supabase
    .from("reports")
    .select("button1, button2, button3, button4")
    .eq("box_id", event.box_id)
    .order("timestamp", { ascending: false })
    .limit(1);

  if (event.date_end) {
    const endDate = new Date(event.date_end);
    endDate.setDate(endDate.getDate() + 1); // Inclusive of the end day
    endSnapshotQuery = endSnapshotQuery.lt("timestamp", endDate.toISOString());
  }

  // 2. Fetch the Start Baseline (Latest report before the event started)
  let startBaselineQuery = supabase
    .from("reports")
    .select("button1, button2, button3, button4")
    .eq("box_id", event.box_id)
    .order("timestamp", { ascending: false })
    .limit(1);

  if (event.date_start) {
    // We want the state of the box right before the event started
    startBaselineQuery = startBaselineQuery.lte("timestamp", event.date_start);
  } else {
    // If no start date, baseline is effectively 0 (or we could fetch the very first report ever, but usually events have starts)
    // If we assume "since beginning of time" if no start date, then baseline is 0.
    // To implement "baseline is 0", we can just skip this query or handle null result.
    // However, if we want to be safe, let's say if no date_start, we assume 0 baseline.
    // We can simulate this by making the query impossible or just handling it in code.
    // Let's handle it in code: if !date_start, baseline is null/0.
  }

  const promises = [endSnapshotQuery];
  if (event.date_start) {
    promises.push(startBaselineQuery);
  }

  const [endSnapshotResult, startBaselineResult] = await Promise.all(promises);

  const endReport = endSnapshotResult.data?.[0];
  // If we didn't run the query (no date_start), baseline is undefined -> treated as 0s
  const startReport = startBaselineResult?.data?.[0];

  const stats = {
    a: 0,
    b: 0,
    c: 0,
    d: 0,
    total: 0,
  };

  if (endReport) {
    // Calculate delta
    // If startReport exists, subtract its values. If not, assume 0 baseline.
    stats.a = (endReport.button1 || 0) - (startReport?.button1 || 0);
    stats.b = (endReport.button2 || 0) - (startReport?.button2 || 0);
    stats.c = (endReport.button3 || 0) - (startReport?.button3 || 0);
    stats.d = (endReport.button4 || 0) - (startReport?.button4 || 0);

    // Ensure no negative values (counters should strictly increase, but safety first)
    stats.a = Math.max(0, stats.a);
    stats.b = Math.max(0, stats.b);
    stats.c = Math.max(0, stats.c);
    stats.d = Math.max(0, stats.d);

    stats.total = 0;
    if (event.label_a) stats.total += stats.a;
    if (event.label_b) stats.total += stats.b;
    if (event.label_c) stats.total += stats.c;
    if (event.label_d) stats.total += stats.d;
  }

  return stats;
}

export interface EventWithDetails extends Event {
  box_name?: string;
  response_count?: number;
  is_active?: boolean;
}

export async function getEventsWithDetails(
  supabase: SupabaseClient,
  userId: string
): Promise<{ events: EventWithDetails[]; boxes: any[] }> {
  // Fetch events
  const { data: events, error } = await supabase
    .from("events")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching events:", error);
    return { events: [], boxes: [] };
  }

  // Fetch boxes to get their titles
  const { data: boxes } = await supabase.from("boxes").select("*").eq("user_id", userId);

  // Fetch additional details for events
  const eventsWithDetails: EventWithDetails[] = events
    ? await Promise.all(
        events.map(async (event) => {
          const box = boxes?.find((b) => b.id === event.box_id);
          const isActive =
            event.date_start && event.date_end
              ? new Date() >= new Date(event.date_start) && new Date() <= new Date(event.date_end)
              : false;

          const stats = await getEventStats(supabase, event);
          const responseCount = stats.total;

          return {
            ...event,
            box_name:
              box?.title || (event.box_id ? "Box #" + event.box_id.slice(0, 8) : "Žádný box"),
            response_count: responseCount,
            is_active: isActive,
          };
        })
      )
    : [];

  return { events: eventsWithDetails, boxes: boxes || [] };
}
