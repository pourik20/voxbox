import { SupabaseClient } from "@supabase/supabase-js";
import { Event, SystemRole } from "@/types/database"; // Ensure SystemRole is exported from types
import { requireUser } from "@/utils/auth-service";
import { createAdminClient } from "@/utils/supabase/admin";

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
    // If no start date, baseline is effectively 0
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
    // Calculate delta
    stats.a = (endReport.button1 || 0) - (startReport?.button1 || 0);
    stats.b = (endReport.button2 || 0) - (startReport?.button2 || 0);
    stats.c = (endReport.button3 || 0) - (startReport?.button3 || 0);
    stats.d = (endReport.button4 || 0) - (startReport?.button4 || 0);

    // Ensure no negative values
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
  // Refactored to use Auth Service Logic logic (inline effectively for fetching)
  // We need to fetch the User Role first to know what to list
  // Optimization: pass user object if already known, but fetching user is cheap-ish or cached

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { events: [], boxes: [] };

  const role = (user.app_metadata.role as SystemRole) || SystemRole.USER;
  const adminClient = createAdminClient(); // Use admin client for cross-user data fetching if needed

  let eventQuery = supabase.from("events").select("*");
  let boxesQuery = supabase.from("boxes").select("*");

  // Filter Boxes first, as they are needed for UI dropdowns too
  let accessibleBoxIds: string[] = [];

  if (role === SystemRole.OWNER) {
    // Owner sees ALL boxes
    const { data: allBoxes } = await boxesQuery;
    accessibleBoxIds = allBoxes?.map((b) => b.id) || [];

    // Owner sees ALL events
    // No extra filter needed on eventQuery
  } else if (role === SystemRole.ADMIN) {
    // Admin sees OWN boxes
    boxesQuery = boxesQuery.eq("admin_id", userId);
    const { data: myBoxes } = await boxesQuery;
    accessibleBoxIds = myBoxes?.map((b) => b.id) || [];

    // Admin sees events on OWN boxes
    if (accessibleBoxIds.length > 0) {
      eventQuery = eventQuery.in("box_id", accessibleBoxIds);
    } else {
      // No boxes = no events
      return { events: [], boxes: [] };
    }
  } else if (role === SystemRole.OPERATOR) {
    // Operator sees ASSIGNED boxes (Read Only)
    // Use admin client to query boxes_operators

    const { data: assignments } = await adminClient
      .from("boxes_operators")
      .select("box_id")
      .eq("user_id", userId);

    const assignedIds = assignments?.map((a) => a.box_id) || [];

    // Fetch assigned boxes details for UI
    if (assignedIds.length > 0) {
      const { data: assignedBoxes } = await supabase
        .from("boxes")
        .select("*")
        .in("id", assignedIds);

      boxesQuery = supabase.from("boxes").select("*").in("id", assignedIds);
      accessibleBoxIds = assignedIds;

      // Operator sees ONLY THEIR OWN events (that they created)
      // We restrict by user_id = current user
      // Note: They can only create events on assigned boxes (enforced by create action)
      // But for listing, "Své eventy" means events created by me.
      eventQuery = eventQuery.eq("user_id", userId);

      // Optional: Should we ALSO restrict to currently assigned boxes?
      // If I created an event on Box A, and then was removed from Box A, should I see it?
      // User said "vidí pouze své eventy". Usually history is preserved.
      // Let's stick to "My events" (user_id) without enforcing box_id constraint on the LISTING,
      // to prevent "vanishing events" if assignment changes.
      // But commonly, context is "Active work".
      // Given "Operator by měl vidět boxy, ke kterým je přiřazený", implies focus on those boxes.
      // Let's filter by BOTH user_id AND box_id (assigned) to be consistent with "Operator view".
      eventQuery = eventQuery.in("box_id", accessibleBoxIds);
    } else {
      return { events: [], boxes: [] };
    }
  } else {
    // User sees nothing
    return { events: [], boxes: [] };
  }

  // Execute Queries
  const { data: events, error } = await eventQuery.order("created_at", { ascending: false });
  const { data: boxes } = await boxesQuery; // Execute the filtered query

  if (error) {
    console.error("Error fetching events:", error);
    return { events: [], boxes: [] };
  }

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

export async function getEventById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("events").select("*").eq("id", id).single();
  if (error) return null;
  return data;
}

export async function getBoxById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("boxes").select("title").eq("id", id).single();
  if (error) return null;
  return data;
}
