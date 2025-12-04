"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { EventInsert } from "@/types/database";

export async function createEvent(data: {
  title: string;
  boxId: string;
  dateStart: Date;
  dateEnd: Date;
  labelA?: string;
  labelB?: string;
  labelC?: string;
  labelD?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Musíte být přihlášeni" };
  }

  const eventData: EventInsert = {
    user_id: user.id,
    title: data.title,
    box_id: data.boxId,
    date_start: data.dateStart.toISOString(),
    date_end: data.dateEnd.toISOString(),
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
}

export async function deleteEvent(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Musíte být přihlášeni" };
  }

  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting event:", error);
    return { error: "Chyba při mazání eventu" };
  }

  revalidatePath("/events");
  return { success: true };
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
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Musíte být přihlášeni" };
  }

  const { error } = await supabase
    .from("events")
    .update(data)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error updating event:", error);
    return { error: "Chyba při aktualizaci eventu" };
  }

  revalidatePath("/events");
  revalidatePath(`/events/${id}`);
  return { success: true };
}
