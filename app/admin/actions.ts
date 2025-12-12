"use server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { revalidatePath } from "next/cache";
import { SystemRole } from "@/types/database";

// Helper to ensure user is authorized (Owner or Admin)
async function ensureAuthorizedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized: Not logged in");
  }

  const role = user.app_metadata.role;
  if (role !== SystemRole.OWNER && role !== SystemRole.ADMIN) {
    throw new Error("Unauthorized: Insufficient permissions");
  }
  return user;
}

export interface UserResult {
  id: string;
  email: string;
  role: string | null;
  last_sign_in: string | null;
}

export async function searchUsers(query: string): Promise<UserResult[]> {
  const currentUser = await ensureAuthorizedUser();
  const currentRole = currentUser.app_metadata.role;
  const adminClient = createAdminClient();

  // Fetch all users
  const {
    data: { users },
    error,
  } = await adminClient.auth.admin.listUsers({
    page: 1,
    perPage: 50,
  });

  if (error) {
    console.error("Error fetching users:", error);
    return [];
  }

  // Filter based on hierarchy
  const filtered = users.filter((u) => {
    // Basic exclusion: Don't show the current user
    if (u.id === currentUser.id) return false;

    // Filter by query
    const matchesQuery = u.email?.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;

    // Hierarchy check
    const targetRole = u.app_metadata.role || SystemRole.USER;

    // Admin can only see Operators and Users
    if (currentRole === SystemRole.ADMIN) {
      if (targetRole === SystemRole.OWNER || targetRole === SystemRole.ADMIN) {
        return false;
      }
    }

    return true;
  });

  return filtered.map((u) => ({
    id: u.id,
    email: u.email || "",
    role: u.app_metadata.role || SystemRole.USER,
    last_sign_in: u.last_sign_in_at || null,
  }));
}

export async function updateUserRole(userId: string, newRole: string) {
  const currentUser = await ensureAuthorizedUser();
  const currentRole = currentUser.app_metadata.role;
  const adminClient = createAdminClient();

  // Validate allowed roles for Admin
  if (currentRole === SystemRole.ADMIN) {
    if (newRole === SystemRole.OWNER || newRole === SystemRole.ADMIN) {
      throw new Error("Unauthorized: Admins cannot promote to Owner or Admin");
    }
  }

  // Pre-fetch target user to ensure Admin isn't modifying an Owner or another Admin
  if (currentRole === SystemRole.ADMIN) {
    const { data: targetUser, error: fetchError } = await adminClient.auth.admin.getUserById(
      userId
    );

    if (fetchError || !targetUser.user) {
      throw new Error("User not found");
    }

    const targetRole = targetUser.user.app_metadata.role;
    if (targetRole === SystemRole.OWNER || targetRole === SystemRole.ADMIN) {
      throw new Error("Unauthorized: Admins cannot modify Owners or Admins");
    }
  }

  const { error } = await adminClient.auth.admin.updateUserById(userId, {
    app_metadata: { role: newRole },
  });

  if (error) {
    console.error("Error updating user role:", error);
    throw new Error("Failed to update role");
  }

  revalidatePath("/admin/users");
  return { success: true, newRole };
}

export async function deleteUser(userId: string) {
  const currentUser = await ensureAuthorizedUser();
  const currentRole = currentUser.app_metadata.role;
  const adminClient = createAdminClient();

  // Validate that we are not deleting ourselves
  if (userId === currentUser.id) {
    throw new Error("Cannot delete yourself");
  }

  // If Admin, ensure not deleting Owner or Admin
  if (currentRole === SystemRole.ADMIN) {
    const { data: targetUser, error: fetchError } = await adminClient.auth.admin.getUserById(
      userId
    );

    if (fetchError || !targetUser.user) {
      throw new Error("User not found");
    }

    const targetRole = targetUser.user.app_metadata.role;
    if (targetRole === SystemRole.OWNER || targetRole === SystemRole.ADMIN) {
      throw new Error("Unauthorized: Admins cannot delete Owners or Admins");
    }
  }

  const { error } = await adminClient.auth.admin.deleteUser(userId);

  if (error) {
    console.error("Error deleting user:", error);
    throw new Error("Failed to delete user");
  }

  revalidatePath("/admin/users");
  return { success: true };
}
