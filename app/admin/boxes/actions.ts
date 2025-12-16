"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { authorize, AppPermission } from "@/utils/auth-service";

export async function addBox(boxId: string, title: string) {
  try {
    const { user } = await authorize(AppPermission.REGISTER_BOX);
    const supabase = await createClient();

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
      admin_id: user.id, // Only Admins/Owners can register, and they become the admin
      title: title || null,
    });

    if (error) {
      console.error("Error adding box:", error);
      return { error: "Chyba při přidávání boxu" };
    }

    revalidatePath("/admin/boxes");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

export async function deleteBox(id: string) {
  try {
    const { user, role } = await authorize(AppPermission.MANAGE_OWN_BOXES);
    const supabase = await createClient();

    let query = supabase.from("boxes").delete().eq("id", id);

    // If NOT owner, enforce ownership
    const { SystemRole } = await import("@/types/database");
    if (role !== SystemRole.OWNER) {
      query = query.eq("admin_id", user.id);
    }

    const { error } = await query;

    if (error) {
      console.error("Error deleting box:", error);
      return { error: "Chyba při mazání boxu" };
    }

    revalidatePath("/admin/boxes");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

export async function updateBox(id: string, data: { title: string }) {
  try {
    const { user, role } = await authorize(AppPermission.MANAGE_OWN_BOXES);
    const supabase = await createClient();

    const { SystemRole } = await import("@/types/database");

    let query = supabase.from("boxes").update(data).eq("id", id);

    if (role !== SystemRole.OWNER) {
      query = query.eq("admin_id", user.id);
    }

    const { error } = await query;

    if (error) {
      console.error("Error updating box:", error);
      return { error: "Chyba při aktualizaci boxu" };
    }

    revalidatePath("/admin/boxes");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}
