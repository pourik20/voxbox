import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { searchUsers } from "../actions";
import { UserTableRow } from "./user-table-row";
import { UserSearch } from "./user-search";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SystemRole } from "@/types/database";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    !user ||
    (user.app_metadata.role !== SystemRole.OWNER && user.app_metadata.role !== SystemRole.ADMIN)
  ) {
    redirect("/");
  }

  const currentUserRole = user.app_metadata.role;

  const { q } = await searchParams;
  const query = q || "";
  const users = await searchUsers(query);

  return (
    <div className="container mx-auto py-10 max-w-5xl space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Správa uživatelů</h1>
      </div>

      <div className="flex items-center gap-4">
        <UserSearch />
      </div>

      <div className="rounded-md border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[60px] sm:w-[80px]">Avatar</TableHead>
                <TableHead>Uživatel</TableHead>
                <TableHead className="hidden md:table-cell">Poslední aktivita</TableHead>
                <TableHead className="w-[140px] sm:w-[200px]">Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableHead colSpan={4} className="h-24 text-center">
                    Žádní uživatelé nenalezeni.
                  </TableHead>
                </TableRow>
              ) : (
                users.map((u) => (
                  <UserTableRow key={u.id} user={u} currentUserRole={currentUserRole} />
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
