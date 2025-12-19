"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidatePath } from "next/cache";
import { EventInsert, SystemRole } from "@/types/database";
import { authorize, AppPermission } from "@/utils/auth-service";

export async function createEvent(data: {
  title: string;
  boxId: string;
  dateStart: string;
  dateEnd: string;
  labelA?: string;
  labelB?: string;
  labelC?: string;
  labelD?: string;
}) {
  try {
    const { user } = await authorize(AppPermission.MANAGE_BOX_EVENTS, { boxId: data.boxId });
    const supabase = await createClient();

    const eventData: EventInsert = {
      user_id: user.id, // Store creator (could be Admin/Operator/Owner)
      title: data.title,
      box_id: data.boxId,
      date_start: data.dateStart,
      date_end: data.dateEnd,
      label_a: data.labelA || null,
      label_b: data.labelB || null,
      label_c: data.labelC || null,
      label_d: data.labelD || null,
    };

    const { error } = await supabase.from("events").insert(eventData);

    if (error) {
      console.error("Error creating event:", error);
      return { error: "Chyba při vytváření eventu" };
    }

    revalidatePath("/events");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

export async function deleteEvent(id: string) {
  try {
    const supabase = await createClient();

    // First, fetch the event details including box_id AND user_id
    const { data: event } = await supabase
      .from("events")
      .select("box_id, user_id")
      .eq("id", id)
      .single();

    if (!event) return { error: "Event nenalezen" };

    // Check general permission to access the box
    const { user, role } = await authorize(AppPermission.MANAGE_BOX_EVENTS, {
      boxId: event.box_id,
    });

    // Additional restriction for OPERATOR: Can only delete THEIR OWN events
    if (role === SystemRole.OPERATOR) {
      if (event.user_id !== user.id) {
        return { error: "Unauthorized: You can only delete your own events" };
      }
    }

    const { error } = await supabase.from("events").delete().eq("id", id);
    // Note: We don't restrict by user_id anymore, because Admins/Owners can delete events created by others

    if (error) {
      console.error("Error deleting event:", error);
      return { error: "Chyba při mazání eventu" };
    }

    revalidatePath("/events");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

export async function updateEvent(
  id: string,
  data: {
    title: string;
    box_id: string;
    date_start: string;
    date_end: string;
    label_a: string | null;
    label_b: string | null;
    label_c: string | null;
    label_d: string | null;
  }
) {
  try {
    // 1. Check target box permission (can I creating event on this box?)
    const { user, role } = await authorize(AppPermission.MANAGE_BOX_EVENTS, { boxId: data.box_id });
    const supabase = await createClient();

    // 2. Operators need to own the event to update it
    // We must fetch the existing event to verify ownership
    if (role === SystemRole.OPERATOR) {
      const { data: existingEvent } = await supabase
        .from("events")
        .select("user_id")
        .eq("id", id)
        .single();

      if (!existingEvent || existingEvent.user_id !== user.id) {
        return { error: "Unauthorized: You can only update your own events" };
      }
    }

    const { error } = await supabase.from("events").update(data).eq("id", id);

    if (error) {
      console.error("Error updating event:", error);
      return { error: "Chyba při aktualizaci eventu" };
    }

    revalidatePath(`/events/${id}`);
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

export async function exportEventStatsCsv(id: string) {
  try {
    const supabase = createAdminClient();

    // 1. Fetch event
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .single();

    if (eventError || !event) {
      throw new Error("Event nenalezen");
    }

    // 2. Initial stats
    const { getEventStats } = await import("@/utils/services/event-service");
    const stats = await getEventStats(supabase, event);

    // 3. Prepare headers and data
    const labelA = event.label_a || "Tlačítko A";
    const labelB = event.label_b || "Tlačítko B";
    const labelC = event.label_c || "Tlačítko C";
    const labelD = event.label_d || "Tlačítko D";

    const headers = [
      "Timestamp",
      `"${labelA}"`,
      `"${labelB}"`,
      `"${labelC}"`,
      `"${labelD}"`,
      "Total",
    ];
    const row = [new Date().toISOString(), stats.a, stats.b, stats.c, stats.d, stats.total];

    const csvContent = [headers.join(","), row.join(",")].join("\n");
    const cleanTitle = event.title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_]/g, "")
      .toLowerCase();

    const filename = `${cleanTitle}_data.csv`;

    return { success: true, csv: csvContent, filename };
  } catch (err: any) {
    console.error("Export error:", err);
    return { error: err.message || "Export failed" };
  }
}
