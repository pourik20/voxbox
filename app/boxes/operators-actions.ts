"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidatePath } from "next/cache";
import { SystemRole } from "@/types/database";
import { authorize, AppPermission, requireUser } from "@/utils/auth-service";

export interface OperatorResult {
  id: string;
  email: string;
  avatar_url?: string;
}

// 1. Search for available operators
export async function searchOperators(query: string): Promise<OperatorResult[]> {
  // Only Admin or Owner can search operators
  await authorize(AppPermission.MANAGE_LOWER_USERS);

  const adminClient = createAdminClient();

  const {
    data: { users },
    error,
  } = await adminClient.auth.admin.listUsers({
    page: 1,
    perPage: 50,
  });

  if (error) {
    console.error("Error searching operators:", error);
    return [];
  }

  const lowerQuery = query.toLowerCase();

  return users
    .filter((u) => {
      const isOperator = u.app_metadata.role === SystemRole.OPERATOR;
      const matchesQuery = u.email?.toLowerCase().includes(lowerQuery);
      return isOperator && matchesQuery;
    })
    .map((u) => ({
      id: u.id,
      email: u.email || "",
      avatar_url: u.user_metadata?.avatar_url,
    }));
}

// 2. Get operators assigned to a specific box
export async function getBoxOperators(boxId: string): Promise<OperatorResult[]> {
  const supabase = await createClient();

  // Anyone who can view the box can see its operators?
  // Or just Owner/Admin?
  // Let's assume anyone with view access (including Operator assigned to it).
  // But for now, let's just fetch it. Validating view access usually happens on Page load.

  const { data: relations, error } = await supabase
    .from("boxes_operators")
    .select("user_id")
    .eq("box_id", boxId);

  if (error) {
    console.error("Error fetching box operators:", error);
    return [];
  }

  if (!relations || relations.length === 0) return [];

  const userIds = relations.map((r) => r.user_id);
  const adminClient = createAdminClient();

  const operators: OperatorResult[] = [];

  await Promise.all(
    userIds.map(async (uid) => {
      const { data: userData } = await adminClient.auth.admin.getUserById(uid);
      if (userData?.user) {
        operators.push({
          id: uid,
          email: userData.user.email || "",
          avatar_url: userData.user.user_metadata?.avatar_url,
        });
      }
    })
  );

  return operators;
}

// 3. Add operator to box
export async function addOperatorToBox(boxId: string, operatorId: string) {
  try {
    const { user, role } = await authorize(AppPermission.MANAGE_OWN_BOXES);
    const supabase = await createClient();

    // Authorization: Owner can do anything. Admin can only manage THEIR boxes.
    if (role !== SystemRole.OWNER) {
      const { data: box } = await supabase
        .from("boxes")
        .select("admin_id")
        .eq("id", boxId)
        .single();

      if (!box || box.admin_id !== user.id) {
        return { error: "Unauthorized: You do not manage this box" };
      }
    }

    const { error } = await supabase.from("boxes_operators").insert({
      box_id: boxId,
      user_id: operatorId,
    });

    if (error) {
      if (error.code === "23505") {
        return { error: "Operátor je již k tomuto boxu přiřazen" };
      }
      console.error("Error adding operator:", error);
      return { error: "Chyba při přidávání operátora" };
    }

    revalidatePath(`/boxes/${boxId}`);
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

// 4. Remove operator from box
export async function removeOperatorFromBox(boxId: string, operatorId: string) {
  try {
    const { user, role } = await authorize(AppPermission.MANAGE_OWN_BOXES);
    const supabase = await createClient();

    if (role !== SystemRole.OWNER) {
      const { data: box } = await supabase
        .from("boxes")
        .select("admin_id")
        .eq("id", boxId)
        .single();

      if (!box || box.admin_id !== user.id) {
        return { error: "Unauthorized: You do not manage this box" };
      }
    }

    const { error } = await supabase
      .from("boxes_operators")
      .delete()
      .eq("box_id", boxId)
      .eq("user_id", operatorId);

    if (error) {
      console.error("Error removing operator:", error);
      return { error: "Chyba při odebírání operátora" };
    }

    revalidatePath(`/boxes/${boxId}`);
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}
