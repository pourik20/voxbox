import { createClient } from "@/utils/supabase/server";
import { SystemRole } from "@/types/database";
import { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/utils/supabase/admin";

export enum AppPermission {
  // User Management
  MANAGE_ALL_USERS = "manage_all_users",
  MANAGE_LOWER_USERS = "manage_lower_users", // Admin managing Operator/User

  // Box Management
  MANAGE_ALL_BOXES = "manage_all_boxes",
  MANAGE_OWN_BOXES = "manage_own_boxes", // Admin managing their boxes
  REGISTER_BOX = "register_box",
  VIEW_ASSIGNED_BOX = "view_assigned_box", // Operator viewing their box

  // Event Management
  MANAGE_ALL_EVENTS = "manage_all_events",
  MANAGE_BOX_EVENTS = "manage_box_events", // Manage events on specific box (Owner/Admin/Operator)
  VIEW_EVENTS = "view_events",
}

export type AuthContext = {
  user: User;
  role: SystemRole;
};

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
 * Core authorization logic.
 * Checks if the user (with a specific role) can perform an Action on a Resource.
 */
export async function authorize(
  permission: AppPermission,
  context: { boxId?: string; targetUserId?: string } = {}
): Promise<AuthContext> {
  const auth = await requireUser();
  const { user, role } = auth;

  // 1. OWNER can do everything
  if (role === SystemRole.OWNER) {
    return auth;
  }

  // 2. ADMIN Rules
  if (role === SystemRole.ADMIN) {
    switch (permission) {
      case AppPermission.MANAGE_LOWER_USERS:
      case AppPermission.REGISTER_BOX:
      case AppPermission.MANAGE_OWN_BOXES:
        return auth;

      case AppPermission.MANAGE_BOX_EVENTS:
        // Admin can manage events on THEIR boxes
        if (context.boxId) {
          const isOwner = await checkBoxOwnership(user.id, context.boxId);
          if (isOwner) return auth;
        }
        break;

      case AppPermission.VIEW_EVENTS:
        // Admin can view events on their boxes (covered by manage)
        if (context.boxId) {
          const isOwner = await checkBoxOwnership(user.id, context.boxId);
          if (isOwner) return auth;
        }
        break;
    }
  }

  // 3. OPERATOR Rules
  if (role === SystemRole.OPERATOR) {
    switch (permission) {
      case AppPermission.VIEW_ASSIGNED_BOX:
      case AppPermission.MANAGE_BOX_EVENTS: // Can create/manage events on assigned box
      case AppPermission.VIEW_EVENTS:
        if (context.boxId) {
          const isAssigned = await checkOperatorAssignment(user.id, context.boxId);
          if (isAssigned) return auth;
        }
        break;
    }
  }

  // 4. USER Rules (None for now)

  throw new Error(`Unauthorized: Role '${role}' cannot perform '${permission}'`);
}

// Helpers

async function checkBoxOwnership(userId: string, boxId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase.from("boxes").select("admin_id").eq("id", boxId).single();

  return data?.admin_id === userId;
}

async function checkOperatorAssignment(userId: string, boxId: string): Promise<boolean> {
  const supabase = await createClient(); // Use standard client, RLS should handle it, or we use admin client to be sure?
  // Use admin client to verify assignment safely regardless of RLS state on boxes_operators
  const adminClient = createAdminClient();

  const { data } = await adminClient
    .from("boxes_operators")
    .select("user_id")
    .eq("box_id", boxId)
    .eq("user_id", userId)
    .single();

  return !!data;
}
