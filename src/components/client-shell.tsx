"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { RoleProvider } from "@/lib/role-context";
import { RoleSwitcher } from "@/components/role-switcher";
import { useRole } from "@/lib/role-context";
import { LoginPage } from "@/components/login-page";

function AuthGate({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useRole();
  const pathname = usePathname();

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  const showSwitcher = pathname !== "/login";

  return (
    <>
      {children}
      {showSwitcher && <RoleSwitcher />}
    </>
  );
}

export function ClientShell({ children }: { children: ReactNode }) {
  return (
    <RoleProvider>
      <AuthGate>{children}</AuthGate>
    </RoleProvider>
  );
}
