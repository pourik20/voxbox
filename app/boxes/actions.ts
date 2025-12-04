"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function addBox(boxId: string, title: string) {
  const supabase = await createClient();

  // Get current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Musíte být přihlášeni" };
  }

  // Check if box with this ID already exists
  const { data: existingBox } = await supabase
    .from("boxes")
    .select("id")
    .eq("id", boxId)
    .single();

  if (existingBox) {
    return { error: "Box s tímto ID již existuje" };
  }

  // Insert new box
  const { error } = await supabase.from("boxes").insert({
    id: boxId,
    user_id: user.id,
    title: title || null,
  });

  if (error) {
    console.error("Error adding box:", error);
    return { error: "Chyba při přidávání boxu" };
  }

  revalidatePath("/boxes");
  return { success: true };
}

export async function deleteBox(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Musíte být přihlášeni" };
  }

  const { error } = await supabase
    .from("boxes")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting box:", error);
    return { error: "Chyba při mazání boxu" };
  }

  revalidatePath("/boxes");
  return { success: true };
}

export async function updateBox(id: string, data: { title: string }) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Musíte být přihlášeni" };
  }

  const { error } = await supabase
    .from("boxes")
    .update(data)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error updating box:", error);
    return { error: "Chyba při aktualizaci boxu" };
  }

  revalidatePath("/boxes");
  return { success: true };
}
