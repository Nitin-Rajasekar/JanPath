"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Building2,
  Shield,
  Crown,
  Landmark,
  ChevronUp,
  Check,
  LogOut,
} from "lucide-react";
import { useRole } from "@/lib/role-context";
import { getUsersByRole, type UserRole } from "@/lib/store";

const ROLES: {
  key: UserRole;
  label: string;
  shortLabel: string;
  route: string;
  icon: typeof User;
  color: string;
}[] = [
  { key: "cm", label: "CM Office", shortLabel: "CM Office", route: "/", icon: Crown, color: "#e87a1e" },
  { key: "dept_admin", label: "Department Admin", shortLabel: "Admin", route: "/admin", icon: Building2, color: "#3b82f6" },
  { key: "officer", label: "Field Officer", shortLabel: "Officer", route: "/officer", icon: Shield, color: "#10b981" },
  { key: "citizen", label: "Citizen", shortLabel: "Citizen", route: "/citizen", icon: User, color: "#64748b" },
];

export function RoleSwitcher() {
  const [open, setOpen] = useState(false);
  const { role, currentUser, loginAs, logout } = useRole();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const currentRoleConfig = ROLES.find((r) => r.key === role) ?? ROLES[4];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  function handleSelect(r: (typeof ROLES)[number]) {
    const users = getUsersByRole(r.key);
    if (users.length > 0) {
      loginAs(users[0].id);
    }
    setOpen(false);
    router.push(r.route);
  }

  function handleLogout() {
    setOpen(false);
    logout();
  }

  if (!currentUser) return null;

  return (
    <div ref={containerRef} className="fixed bottom-5 right-5 z-[9999]">
      {open && (
        <div className="mb-2 w-[240px] overflow-hidden rounded-xl border border-gov-border bg-white/95 shadow-xl shadow-black/10 backdrop-blur-xl">
          <div className="px-3 pb-1.5 pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gov-text-muted">
              Switch Role
            </p>
          </div>
          <div className="px-1.5 pb-1.5">
            {ROLES.map((r) => {
              const Icon = r.icon;
              const isActive = r.key === role;
              return (
                <button
                  key={r.key}
                  onClick={() => handleSelect(r)}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    isActive ? "bg-gov-navy/8 text-gov-text" : "text-gov-text-secondary hover:bg-gray-100 hover:text-gov-text"
                  }`}
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md" style={{ backgroundColor: `${r.color}20` }}>
                    <Icon className="h-3.5 w-3.5" style={{ color: r.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium leading-tight">{r.label}</p>
                  </div>
                  {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-gov-navy" />}
                </button>
              );
            })}
          </div>
          <div className="border-t border-gov-border">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="group flex items-center gap-2.5 rounded-full border border-gov-border bg-white/95 px-3 py-2 shadow-lg shadow-black/8 backdrop-blur-xl transition-all hover:border-gray-300 hover:bg-white"
      >
        <div
          className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold"
          style={{ backgroundColor: `${currentRoleConfig.color}25`, color: currentRoleConfig.color }}
        >
          {currentUser.avatar}
        </div>
        <div className="flex flex-col items-start">
          <span className="text-[12px] font-medium leading-tight text-gov-text">{currentRoleConfig.shortLabel}</span>
          <span className="text-[10px] leading-tight text-gov-text-muted">{currentUser.name.split(" ")[0]}</span>
        </div>
        <ChevronUp className={`h-3.5 w-3.5 text-gov-text-muted transition-transform ${open ? "" : "rotate-180"}`} />
      </button>
    </div>
  );
}
