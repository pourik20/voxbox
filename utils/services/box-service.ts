import { SupabaseClient } from "@supabase/supabase-js";
import { Box, BoxUpdate, SystemRole } from "@/types/database";
import { createAdminClient } from "@/utils/supabase/admin";

export async function getAccessibleBoxes(
  supabase: SupabaseClient,
  userId: string,
  role: SystemRole
): Promise<Box[]> {
  const adminClient = createAdminClient();
  let boxesQuery = supabase.from("boxes").select("*");

  if (role === SystemRole.OWNER) {
    const { data: allBoxes } = await boxesQuery;
    return allBoxes || [];
  } else if (role === SystemRole.ADMIN) {
    boxesQuery = boxesQuery.eq("admin_id", userId);
    const { data: myBoxes } = await boxesQuery;
    return myBoxes || [];
  } else if (role === SystemRole.OPERATOR) {
    const { data: assignments } = await adminClient
      .from("boxes_operators")
      .select("box_id")
      .eq("user_id", userId);

    const assignedIds = assignments?.map((a) => a.box_id) || [];

    if (assignedIds.length > 0) {
      const { data: assignedBoxes } = await supabase
        .from("boxes")
        .select("*")
        .in("id", assignedIds);
      return assignedBoxes || [];
    }
    return [];
  }
  return [];
}

export async function getBoxById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("boxes").select("*").eq("id", id).single();

  if (error) return null;
  return data;
}

export async function getBoxTitleById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("boxes").select("title").eq("id", id).single();

  if (error) return null;
  return data;
}

// --- CRUD Operations ---

export async function createBox(
  supabase: SupabaseClient,
  boxId: string,
  adminId: string,
  title: string
) {
  // Check if box with this ID already exists
  const { data: existingBox } = await supabase.from("boxes").select("id").eq("id", boxId).single();

  if (existingBox) {
    return { error: "Box s tímto ID již existuje" };
  }

  const { data, error } = await supabase
    .from("boxes")
    .insert({
      id: boxId,
      admin_id: adminId,
      title: title || null,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating box:", error);
    return { error: "Chyba při vytváření boxu" };
  }

  return { data };
}

export async function updateBox(supabase: SupabaseClient, boxId: string, updates: BoxUpdate) {
  const { data, error } = await supabase
    .from("boxes")
    .update(updates)
    .eq("id", boxId)
    .select()
    .single();

  if (error) {
    console.error("Error updating box:", error);
    return { error: "Chyba při aktualizaci boxu" };
  }

  return { data };
}

export async function deleteBox(supabase: SupabaseClient, boxId: string) {
  const { error } = await supabase.from("boxes").delete().eq("id", boxId);

  if (error) {
    console.error("Error deleting box:", error);
    return { error: "Chyba při mazání boxu" };
  }

  return { success: true };
}

// --- Operator Management ---

export async function getOperatorIdsForBox(supabase: SupabaseClient, boxId: string) {
  const { data, error } = await supabase
    .from("boxes_operators")
    .select("user_id")
    .eq("box_id", boxId);

  if (error) {
    console.error("Error fetching operator IDs:", error);
    return [];
  }

  return data?.map((r) => r.user_id) || [];
}

export async function assignOperatorToBox(
  supabase: SupabaseClient,
  boxId: string,
  operatorId: string
) {
  const { error } = await supabase.from("boxes_operators").insert({
    box_id: boxId,
    user_id: operatorId,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Provozovatel je již k tomuto boxu přiřazen" };
    }
    console.error("Error assigning operator:", error);
    return { error: "Chyba při přidávání provozovatele" };
  }

  return { success: true };
}

export async function removeOperatorFromBox(
  supabase: SupabaseClient,
  boxId: string,
  operatorId: string
) {
  const { error } = await supabase
    .from("boxes_operators")
    .delete()
    .eq("box_id", boxId)
    .eq("user_id", operatorId);

  if (error) {
    console.error("Error removing operator:", error);
    return { error: "Chyba při odebírání provozovatele" };
  }

  return { success: true };
}
