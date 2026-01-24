"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { DeleteAlertDialog } from "@/components/delete-alert-dialog";
import { deleteEvent } from "@/app/events/actions";
import { EditEventDialog } from "@/components/edit-event-dialog";
import { useUser } from "@/components/providers/user-provider";
import { SystemRole, Box, Event } from "@/types/database";

interface EventActionsMenuProps {
  event: Event;
  boxes: Box[];
  redirectOnDelete?: boolean;
}

export function EventActionsMenu({
  event,
  boxes,
  redirectOnDelete = false,
}: EventActionsMenuProps) {
  const { user, hasRole } = useUser();
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const canEdit =
    hasRole(SystemRole.OWNER) || hasRole(SystemRole.ADMIN) || user?.id === event.user_id;

  if (!canEdit) {
    return null;
  }

  const handleDelete = async () => {
    const result = await deleteEvent(event.id);
    if (result.success) {
      setShowDeleteDialog(false);
      if (redirectOnDelete) {
        router.push("/events");
      }
    } else {
      console.error(result.error);
    }
  };

  return (
    <>
      <div className="relative z-20" onClick={(e) => e.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted cursor-pointer">
              <span className="sr-only">Otevřít menu</span>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                setShowEditDialog(true);
              }}
            >
              <Pencil className="mr-1 h-4 w-4" />
              Upravit
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteDialog(true);
              }}
            >
              <Trash2 className="mr-1 h-4 w-4 text-destructive" />
              Odstranit
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <EditEventDialog
        event={event}
        boxes={boxes}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />

      <DeleteAlertDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        title="Smazat event?"
        description="Tato akce je nevratná. Opravdu chcete smazat tento event a všechna jeho data?"
      />
    </>
  );
}
