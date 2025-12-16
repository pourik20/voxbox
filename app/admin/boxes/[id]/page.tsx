import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { SiSmartthings } from "react-icons/si";
import { ArrowLeft, User } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getBoxOperators } from "../operators-actions";
import { BoxOperatorsManager } from "../box-operators-manager";
import { SystemRole } from "@/types/database";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getUserOrRedirect, AppPermission } from "@/utils/auth-service";
import { hasStaticPermission } from "@/utils/permissions";

interface BoxPageProps {
  params: Promise<{ id: string }>;
}

export default async function BoxPage({ params }: BoxPageProps) {
  const { id } = await params;
  const { user, role } = await getUserOrRedirect();
  const supabase = await createClient();

  // Fetch box
  const { data: box, error: boxError } = await supabase
    .from("boxes")
    .select("*")
    .eq("id", id)
    .single();

  if (boxError || !box) {
    notFound();
  }

  // Permission Check: Owner OR Assigned Admin
  // If user is Owner, they can see/manage everything.
  // If user is the Assigned Admin, they can see/manage this box.
  const canManageAll = hasStaticPermission(role, AppPermission.MANAGE_ALL_BOXES);
  const canManageOwn = hasStaticPermission(role, AppPermission.MANAGE_OWN_BOXES);
  const isAssignedAdmin = box.admin_id === user.id;

  if (!canManageAll && !(canManageOwn && isAssignedAdmin)) {
    redirect("/admin/boxes");
  }

  // Fetch Admin Details (Avatar + Email)
  // We need to fetch this regardless of who is viewing, to show "Assigned Admin"
  let adminDetails = null;
  if (box.admin_id) {
    const adminClient = createAdminClient();
    const { data: adminData } = await adminClient.auth.admin.getUserById(box.admin_id);
    if (adminData?.user) {
      adminDetails = {
        email: adminData.user.email,
        avatar: adminData.user.user_metadata?.avatar_url,
      };
    }
  }

  // Fetch reports for this box (for stats)
  const { data: reports, error: reportsError } = await supabase
    .from("reports")
    .select("*")
    .eq("box_id", id)
    .order("timestamp", { ascending: false });

  if (reportsError) {
    console.error("Error fetching reports:", reportsError);
  }

  const totalReports = reports?.length || 0;
  const lastReport = reports?.[0];
  const totalClicks = lastReport
    ? lastReport.button1 + lastReport.button2 + lastReport.button3 + lastReport.button4
    : 0;

  // Fetch initial assigned operators
  const initialOperators = await getBoxOperators(id);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-6">
        <Link href="/admin/boxes">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zpět na boxy
          </Button>
        </Link>
      </div>

      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <SiSmartthings className="h-10 w-10 text-primary shrink-0" />
            <div>
              <h1 className="text-3xl font-bold">Box Detail</h1>
              <p className="text-muted-foreground font-mono text-sm">{id}</p>
            </div>
          </div>

          {/* Assigned Admin Display */}
          {adminDetails && (
            <div className="flex items-center gap-3 bg-muted/50 p-3 rounded-lg border">
              <Avatar className="h-10 w-10 border-2 border-background">
                <AvatarImage
                  src={
                    adminDetails.avatar ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${adminDetails.email}`
                  }
                />
                <AvatarFallback>
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div className="text-left">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Admin
                </p>
                <p className="text-sm font-medium">{adminDetails.email}</p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Celkem reportů</CardDescription>
              <CardTitle className="text-3xl">{totalReports}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Celkem kliknutí</CardDescription>
              <CardTitle className="text-3xl">{totalClicks}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Datum vytvoření</CardDescription>
              <CardTitle className="text-lg">
                {new Date(box.created_at).toLocaleDateString("cs-CZ", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>

      <div className="mt-8 border-t pt-8">
        <BoxOperatorsManager boxId={id} initialOperators={initialOperators} />
      </div>
    </div>
  );
}
