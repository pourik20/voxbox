"use client";

import { useState } from "react";
import { EditBoxDialog } from "@/components/edit-box-dialog";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { SiSmartthings } from "react-icons/si";
import type { Box as BoxType } from "@/types/database";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { DeleteAlertDialog } from "@/components/delete-alert-dialog";
import { deleteBox } from "@/app/admin/boxes/actions";
import { useUser } from "@/components/providers/user-provider";
import { SystemRole } from "@/types/database";
import { AppPermission } from "@/utils/permissions";

interface BoxCardProps {
  box: BoxType;
  userEmail?: string;
  userAvatar?: string;
}

export function BoxCard({ box, userEmail, userAvatar }: BoxCardProps) {
  const { user, hasPermission } = useUser();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const handleDelete = async () => {
    await deleteBox(box.id);
    setShowDeleteDialog(false);
  };

  return (
    <>
      <Card className="hover:shadow-lg transition-all  duration-200 relative cursor-pointer group">
        <Link href={`/admin/boxes/${box.id}`} className="block h-full">
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="py-2">
                <SiSmartthings className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-lg mb-1 pr-8">{box.title}</CardTitle>
                <CardDescription className="font-mono text-[10px] leading-tight">
                  {box.id}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm pb-10">
              <div>
                <div className="text-muted-foreground text-xs">Datum vytvoření</div>
                <div className="font-medium">
                  {new Date(box.created_at).toLocaleDateString("cs-CZ", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
            <div className="absolute bottom-6 right-6">
              <Avatar className="h-10 w-10 border-2 border-background shadow-md">
                <AvatarImage src={userAvatar} alt={userEmail || "User"} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {userEmail?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
          </CardContent>
        </Link>

        {(hasPermission(AppPermission.MANAGE_ALL_BOXES) ||
          (hasPermission(AppPermission.MANAGE_OWN_BOXES) && box.admin_id === user?.id)) && (
          <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-muted cursor-pointer">
                  <span className="sr-only">Otevřít menu</span>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                  <Pencil className="mr-1 h-4 w-4" />
                  Upravit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="mr-1 h-4 w-4 text-destructive" />
                  Odstranit
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </Card>

      <EditBoxDialog box={box} open={showEditDialog} onOpenChange={setShowEditDialog} />

      <DeleteAlertDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        title="Smazat box?"
        description="Tato akce je nevratná. Opravdu chcete smazat tento box?"
      />
    </>
  );
}
