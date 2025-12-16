import { SystemRole } from "@/types/database";

export enum AppPermission {
  // Navigation / Visibility
  VIEW_ADMIN_PANEL = "view_admin_panel", // Base access to /admin routes
  VIEW_EVENTS_NAV = "view_events_nav", // See "Eventy" in navbar

  // User Management
  MANAGE_ALL_USERS = "manage_all_users", // Owner only
  MANAGE_LOWER_USERS = "manage_lower_users", // Admin managing Operator/User
  VIEW_USERS = "view_users",

  // Box Management
  VIEW_ALL_BOXES = "view_all_boxes", // Owner
  VIEW_OWN_BOXES = "view_own_boxes", // Admin
  MANAGE_ALL_BOXES = "manage_all_boxes", // Owner
  MANAGE_OWN_BOXES = "manage_own_boxes", // Admin
  REGISTER_BOX = "register_box", // Admin/Owner

  // Operator Logic
  VIEW_ASSIGNED_BOX = "view_assigned_box", // Operator viewing their box details

  // Event Management
  MANAGE_ALL_EVENTS = "manage_all_events",
  MANAGE_BOX_EVENTS = "manage_box_events", // Manage events on specific box
  VIEW_EVENTS = "view_events",
}

// Static permission mapping
export const ROLE_PERMISSIONS: Record<SystemRole, AppPermission[]> = {
  [SystemRole.OWNER]: Object.values(AppPermission), // Owner has ALL permissions

  [SystemRole.ADMIN]: [
    AppPermission.VIEW_ADMIN_PANEL,
    AppPermission.VIEW_EVENTS_NAV,
    AppPermission.MANAGE_LOWER_USERS,
    AppPermission.VIEW_USERS,
    AppPermission.VIEW_OWN_BOXES,
    AppPermission.MANAGE_OWN_BOXES,
    AppPermission.REGISTER_BOX,
    AppPermission.MANAGE_BOX_EVENTS,
    AppPermission.VIEW_EVENTS,
  ],

  [SystemRole.OPERATOR]: [
    AppPermission.VIEW_EVENTS_NAV,
    AppPermission.VIEW_ASSIGNED_BOX,
    AppPermission.MANAGE_BOX_EVENTS,
    AppPermission.VIEW_EVENTS,
  ],

  [SystemRole.USER]: [
    // Basic user might not have any permissions yet
  ],
};

/**
 * Checks if a role has the base static permission.
 * Does NOT check dynamic context (e.g. ownership).
 */
export function hasStaticPermission(role: SystemRole, permission: AppPermission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
