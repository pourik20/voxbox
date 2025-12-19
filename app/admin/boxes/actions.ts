"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidatePath } from "next/cache";
import { authorize, AppPermission } from "@/utils/auth-service";
import { SystemRole } from "@/types/database";
import {
  createBox,
  deleteBox as deleteBoxService,
  updateBox as updateBoxService,
  getOperatorIdsForBox,
  assignOperatorToBox,
  removeOperatorFromBox as removeOperatorFromBoxService,
} from "@/utils/services/box-service";

export interface OperatorResult {
  id: string;
  email: string;
  avatar_url?: string;
}

// --- Box Management ---

export async function addBox(boxId: string, title: string) {
  try {
    const { user } = await authorize(AppPermission.REGISTER_BOX);
    const supabase = await createClient();

    const { error } = await createBox(supabase, boxId, user.id, title);

    if (error) {
      if (typeof error === "string") return { error }; // Custom error from service
      return { error: "Chyba při vytváření boxu" };
    }

    revalidatePath("/admin/boxes");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

export async function deleteBox(id: string) {
  try {
    // Pass boxId to authorize to enforce ownership check for Admins
    await authorize(AppPermission.MANAGE_OWN_BOXES, { boxId: id });
    const supabase = await createClient();

    const { error } = await deleteBoxService(supabase, id);

    if (error) {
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
    await authorize(AppPermission.MANAGE_OWN_BOXES, { boxId: id });
    const supabase = await createClient();

    const { error } = await updateBoxService(supabase, id, data);

    if (error) {
      return { error: "Chyba při aktualizaci boxu" };
    }

    revalidatePath("/admin/boxes");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

// --- Operator Management ---

export async function searchOperators(query: string): Promise<OperatorResult[]> {
  try {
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
  } catch (err) {
    console.error("Search operators error:", err);
    return [];
  }
}

export async function getBoxOperators(boxId: string): Promise<OperatorResult[]> {
  const supabase = await createClient();

  // Fetch IDs using DAL
  const operatorIds = await getOperatorIdsForBox(supabase, boxId);

  if (operatorIds.length === 0) return [];

  const adminClient = createAdminClient();
  const operators: OperatorResult[] = [];

  // Enrich with User Details
  await Promise.all(
    operatorIds.map(async (uid) => {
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

export async function addOperatorToBox(boxId: string, operatorId: string) {
  try {
    await authorize(AppPermission.MANAGE_OWN_BOXES, { boxId });
    const supabase = await createClient();

    const { error } = await assignOperatorToBox(supabase, boxId, operatorId);

    if (error) {
      if (typeof error === "string") return { error };
      return { error: "Chyba při přidávání operátora" };
    }

    revalidatePath(`/admin/boxes/${boxId}`);
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}

export async function removeOperatorFromBox(boxId: string, operatorId: string) {
  try {
    await authorize(AppPermission.MANAGE_OWN_BOXES, { boxId });
    const supabase = await createClient();

    const { error } = await removeOperatorFromBoxService(supabase, boxId, operatorId);

    if (error) {
      if (typeof error === "string") return { error };
      return { error: "Chyba při odebírání operátora" };
    }

    revalidatePath(`/admin/boxes/${boxId}`);
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Unauthorized" };
  }
}
