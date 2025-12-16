"use client";

import { createContext, useContext, useMemo } from "react";
import { User } from "@supabase/supabase-js";
import { SystemRole } from "@/types/database";
import { AppPermission, hasStaticPermission } from "@/utils/permissions";

interface UserContextType {
  user: User | null;
  userRole: SystemRole | undefined;
  isLoading: boolean;
  hasRole: (role: SystemRole) => boolean;
  hasPermission: (permission: AppPermission) => boolean;
}

const UserContext = createContext<UserContextType>({
  user: null,
  userRole: undefined,
  isLoading: true,
  hasRole: () => false,
  hasPermission: () => false,
});

export const useUser = () => useContext(UserContext);

interface UserProviderProps {
  children: React.ReactNode;
  user: User | null;
}

export function UserProvider({ children, user }: UserProviderProps) {
  // We can assume loading is false since data is passed from Server Component
  const isLoading = false;

  const userRole = useMemo(() => {
    return user?.app_metadata?.role as SystemRole | undefined;
  }, [user]);

  const hasRole = (role: SystemRole) => {
    if (!userRole) return false;
    return userRole === role;
  };

  const hasPermission = (permission: AppPermission) => {
    if (!userRole) return false;
    return hasStaticPermission(userRole, permission);
  };

  return (
    <UserContext.Provider value={{ user, userRole, isLoading, hasRole, hasPermission }}>
      {children}
    </UserContext.Provider>
  );
}
