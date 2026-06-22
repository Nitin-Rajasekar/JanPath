"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { type UserRole, type User, getUserById } from "@/lib/store";

interface RoleContextValue {
  role: UserRole;
  currentUser: User | null;
  isLoggedIn: boolean;
  loginAs: (userId: string) => void;
  logout: () => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const loginAs = useCallback((userId: string) => {
    const user = getUserById(userId);
    if (user) setCurrentUser(user);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  return (
    <RoleContext.Provider
      value={{
        role: currentUser?.role ?? "citizen",
        currentUser,
        isLoggedIn: currentUser !== null,
        loginAs,
        logout,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole(): RoleContextValue {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
