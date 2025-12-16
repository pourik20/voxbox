import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { SiSmartthings } from "react-icons/si";
import type { Box as BoxType } from "@/types/database";
import { BoxCard } from "@/components/box-card";
import { AddBoxDialog } from "@/components/add-box-dialog";
import { SystemRole } from "@/types/database";
import { getUserOrRedirect, AppPermission } from "@/utils/auth-service";
import { hasStaticPermission } from "@/utils/permissions";

interface BoxWithUser extends BoxType {
  user_email?: string;
  user_avatar?: string;
}

export default async function BoxesPage() {
  const { user, role } = await getUserOrRedirect();
  const supabase = await createClient();

  // Build query based on permissions
  let query = supabase.from("boxes").select("*").order("created_at", { ascending: false });

  if (hasStaticPermission(role, AppPermission.VIEW_ALL_BOXES)) {
    // Owner sees all
  } else if (hasStaticPermission(role, AppPermission.VIEW_OWN_BOXES)) {
    query = query.eq("admin_id", user.id);
  } else {
    // Should not ideally happen if middleware/nav protects it, but as fallback
    query = query.limit(0);
  }

  const { data: boxes, error } = await query;

  if (error) {
    console.error("Error fetching boxes:", error);
  }

  // Enrich boxes with Admin User details
  const adminClient = createAdminClient();
  const boxesWithUsers: BoxWithUser[] = boxes
    ? await Promise.all(
        boxes.map(async (box) => {
          let user_email = undefined;
          let user_avatar = undefined;

          // If current user is the admin of the box, use current user details (optimization)
          if (box.admin_id === user.id) {
            user_email = user.email;
            user_avatar = user.user_metadata?.avatar_url;
          } else if (box.admin_id) {
            // Fetch admin details
            const { data: userData } = await adminClient.auth.admin.getUserById(box.admin_id);
            if (userData?.user) {
              user_email = userData.user.email;
              user_avatar = userData.user.user_metadata?.avatar_url;
            }
          }

          return {
            ...box,
            user_email,
            user_avatar,
          };
        })
      )
    : [];

  const canRegisterBox = hasStaticPermission(role, AppPermission.REGISTER_BOX);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Boxy</h1>
          <p className="text-muted-foreground">Spravujte své IoT zařízení pro sběr zpětné vazby</p>
        </div>
        {canRegisterBox && <AddBoxDialog />}
      </div>

      {!boxesWithUsers || boxesWithUsers.length === 0 ? (
        <div className="text-center py-12">
          <SiSmartthings className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Zatím nemáte žádné boxy</h3>
          <p className="text-muted-foreground">
            {canRegisterBox
              ? "Začněte vytvořením nového zařízení pro sběr zpětné vazby"
              : "Nemáte oprávnění spravovat boxy."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {boxesWithUsers.map((box) => (
            <BoxCard
              key={box.id}
              box={box}
              userEmail={box.user_email}
              userAvatar={box.user_avatar}
            />
          ))}
        </div>
      )}
    </div>
  );
}
