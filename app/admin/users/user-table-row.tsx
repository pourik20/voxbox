"use client";

import { useState } from "react";
import { UserResult, updateUserRole, deleteUser } from "../actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DeleteAlertDialog } from "@/components/delete-alert-dialog";
import { SystemRole } from "@/types/database";

interface UserTableRowProps {
  user: UserResult;
  currentUserRole: string;
}

export function UserTableRow({ user, currentUserRole }: UserTableRowProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Use local state for immediate feedback, though router.refresh will eventually sync
  const [currentRole, setCurrentRole] = useState(user.role || SystemRole.USER);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);

  const handleRoleChange = async (newRole: string) => {
    try {
      setIsLoading(true);
      await updateUserRole(user.id, newRole);
      setCurrentRole(newRole);
      router.refresh();
    } catch (error) {
      console.error("Failed to update role", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      await deleteUser(user.id);
      router.refresh();
    } catch (error) {
      console.error("Failed to delete user", error);
    } finally {
      setIsLoading(false);
      setShowDeleteAlert(false);
    }
  };

  return (
    <TableRow key={user.id}>
      <TableCell>
        <Avatar className="h-9 w-9">
          <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.email}`} />
          <AvatarFallback>
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell>
        <div className="flex flex-col">
          <span className="font-medium">{user.email}</span>
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {user.last_sign_in ? new Date(user.last_sign_in).toLocaleDateString("cs-CZ") : "-"}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Select value={currentRole} onValueChange={handleRoleChange} disabled={isLoading}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Vyberte roli" />
              {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin opacity-50" />}
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SystemRole.USER}>User</SelectItem>
              <SelectItem value={SystemRole.OPERATOR}>Operator</SelectItem>
              {currentUserRole === SystemRole.OWNER && (
                <SelectItem value={SystemRole.ADMIN}>Admin</SelectItem>
              )}
            </SelectContent>
          </Select>

          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => setShowDeleteAlert(true)}
            disabled={isLoading}
          >
            <Trash2 className="h-4 w-4" />
          </Button>

          <DeleteAlertDialog
            open={showDeleteAlert}
            onOpenChange={setShowDeleteAlert}
            title="Opravdu smazat uživatele?"
            description={
              <>
                Tato akce je nevratná. Uživatel <b>{user.email}</b> bude trvale odstraněn ze systému
                včetně všech jeho vazeb.
              </>
            }
            onConfirm={handleDelete}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}
