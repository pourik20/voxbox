import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/utils/supabase/server";
import { signOut } from "@/app/auth/actions";
import { LogOut } from "lucide-react";
import { SystemRole } from "@/types/database";

export async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <nav className="border-b bg-background">
      <div className="flex h-16 items-center px-4 container mx-auto">
        <div className="flex items-center gap-6 flex-1">
          <Link href="/" className="font-semibold text-lg">
            voxBox
          </Link>
          <NavigationMenu>
            <NavigationMenuList>
              {(user?.app_metadata.role === SystemRole.OWNER ||
                user?.app_metadata.role === SystemRole.ADMIN) && (
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/boxes" className={navigationMenuTriggerStyle()}>
                      Boxy
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )}
              {(user?.app_metadata.role === SystemRole.OWNER ||
                user?.app_metadata.role === SystemRole.ADMIN ||
                user?.app_metadata.role === SystemRole.OPERATOR) && (
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/events" className={navigationMenuTriggerStyle()}>
                      Eventy
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )}
              {(user?.app_metadata.role === SystemRole.OWNER ||
                user?.app_metadata.role === SystemRole.ADMIN) && (
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/admin/users" className={navigationMenuTriggerStyle()}>
                      Správa uživatelů
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )}
            </NavigationMenuList>
          </NavigationMenu>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full border">
                  <Avatar>
                    <AvatarImage
                      src={user.user_metadata?.avatar_url || undefined}
                      alt={user.email || "User"}
                    />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {user.email?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <form action={signOut} className="w-full">
                    <button type="submit" className="flex w-full items-center cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Odhlásit
                    </button>
                  </form>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild>
              <Link href="/auth/login">Přihlásit</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
