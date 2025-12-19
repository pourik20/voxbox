import { createClient } from "@/utils/supabase/server";
import { SystemRole } from "@/types/database";
import { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/utils/supabase/admin";
import { AppPermission, hasStaticPermission } from "@/utils/permissions";

export { AppPermission }; // Re-export for convenience

export type AuthContext = {
  user: User;
  role: SystemRole;
};

import { redirect } from "next/navigation";

/**
 * Ensures the user is logged in and returns their user object and role.
 * Throws error if not authenticated.
 */
export async function requireUser(): Promise<AuthContext> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized: Not logged in");
  }

  const role = (user.app_metadata.role as SystemRole) || SystemRole.USER;
  return { user, role };
}

/**
 * Helper for Server Components/Pages.
 * Redirects to /auth/login if not authenticated.
 */
export async function getUserOrRedirect(): Promise<AuthContext> {
  try {
    return await requireUser();
  } catch (e) {
    redirect("/auth/login");
  }
}

/**
 * Core authorization logic.
 * Checks if the user (with a specific role) can perform an Action on a Resource.
 */
export async function authorize(
  permission: AppPermission,
  context: { boxId?: string; targetUserId?: string } = {}
): Promise<AuthContext> {
  const auth = await requireUser();
  const { user, role } = auth;

  if (!hasStaticPermission(role, permission)) {
    throw new Error(`Unauthorized: Role '${role}' does not have permission '${permission}'`);
  }

  if (role === SystemRole.OWNER) {
    return auth;
  }

  if (role === SystemRole.ADMIN) {
    if (context.boxId) {
      const isOwner = await checkBoxOwnership(user.id, context.boxId);
      if (!isOwner) {
        throw new Error("Unauthorized: You do not manage this box");
      }
    }
  }

  if (role === SystemRole.OPERATOR) {
    if (context.boxId) {
      const isAssigned = await checkOperatorAssignment(user.id, context.boxId);
      if (!isAssigned) {
        throw new Error("Unauthorized: You are not assigned to this box");
      }
    }
  }

  return auth;
}

async function checkBoxOwnership(userId: string, boxId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("boxes").select("admin_id").eq("id", boxId).single();

  if (error || !data) return false;
  return data.admin_id === userId;
}

async function checkOperatorAssignment(userId: string, boxId: string): Promise<boolean> {
  const adminClient = createAdminClient();

  const { data } = await adminClient
    .from("boxes_operators")
    .select("user_id")
    .eq("box_id", boxId)
    .eq("user_id", userId)
    .single();

  return !!data;
}
