import { SupabaseClient } from "@supabase/supabase-js";
import { Event, SystemRole } from "@/types/database";
import { createAdminClient } from "@/utils/supabase/admin";

export interface EventStats {
  a: number;
  b: number;
  c: number;
  d: number;
  total: number;
}

export interface EventWithDetails extends Event {
  box_name?: string;
  response_count?: number;
  is_active?: boolean;
}

export async function getEventById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("events").select("*").eq("id", id).single();
  if (error) return null;
  return data;
}

export async function getEventStats(supabase: SupabaseClient, event: Event): Promise<EventStats> {
  // Delta = (Snapshot at End) - (Baseline at Start)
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

  let startBaselineQuery = supabase
    .from("reports")
    .select("button1, button2, button3, button4")
    .eq("box_id", event.box_id)
    .order("timestamp", { ascending: false })
    .limit(1);

  if (event.date_start) {
    startBaselineQuery = startBaselineQuery.lte("timestamp", event.date_start);
  }

  const promises = [endSnapshotQuery];
  if (event.date_start) {
    promises.push(startBaselineQuery);
  }

  const [endSnapshotResult, startBaselineResult] = await Promise.all(promises);

  const endReport = endSnapshotResult.data?.[0];
  const startReport = startBaselineResult?.data?.[0];

  const stats = {
    a: 0,
    b: 0,
    c: 0,
    d: 0,
    total: 0,
  };

  if (endReport) {
    stats.a = (endReport.button1 || 0) - (startReport?.button1 || 0);
    stats.b = (endReport.button2 || 0) - (startReport?.button2 || 0);
    stats.c = (endReport.button3 || 0) - (startReport?.button3 || 0);
    stats.d = (endReport.button4 || 0) - (startReport?.button4 || 0);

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

export async function getEventsWithDetails(
  supabase: SupabaseClient,
  userId: string
): Promise<{ events: EventWithDetails[]; boxes: any[] }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { events: [], boxes: [] };

  const role = (user.app_metadata.role as SystemRole) || SystemRole.USER;
  const adminClient = createAdminClient(); // Use admin client for cross-user data fetching if needed

  let eventQuery = supabase.from("events").select("*");
  const { getAccessibleBoxes } = await import("@/utils/services/box-service");
  const boxes = await getAccessibleBoxes(supabase, userId, role);
  const accessibleBoxIds = boxes.map((b) => b.id);

  if (accessibleBoxIds.length === 0 && role !== SystemRole.OWNER) {
    return { events: [], boxes: [] };
  }

  // Owner sees all events
  // Admin sees events in their boxes
  if (role === SystemRole.ADMIN) {
    eventQuery = eventQuery.in("box_id", accessibleBoxIds);
  }
  // Operator sees THEIR events in their boxes
  else if (role === SystemRole.OPERATOR) {
    eventQuery = eventQuery.eq("user_id", userId).in("box_id", accessibleBoxIds);
  } else if (role !== SystemRole.OWNER) {
    // Should not happen if accessibleBoxIds check passes, but strictness
    return { events: [], boxes: [] };
  }

  const { data: events, error } = await eventQuery.order("created_at", {
    ascending: false,
  });
  // Boxes are already fetched using getAccessibleBoxes

  if (error) {
    console.error("Error fetching events:", error);
    return { events: [], boxes: [] };
  }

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
