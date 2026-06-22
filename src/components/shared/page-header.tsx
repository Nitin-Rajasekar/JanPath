"use client";

import { Shield, Bell, Search } from "lucide-react";
import type { UserRole } from "@/lib/store";

const ROLE_LABELS: Record<UserRole, { label: string; color: string }> = {
  cm: { label: "CM Dashboard", color: "#f59e0b" },
  cm_office: { label: "CM Office", color: "#8b5cf6" },
  dept_admin: { label: "Department Admin", color: "#3b82f6" },
  officer: { label: "Field Officer", color: "#10b981" },
  citizen: { label: "Citizen Portal", color: "#64748b" },
};

interface PageHeaderProps {
  title: string;
  subtitle: string;
  role: UserRole;
  userName: string;
  userAvatar: string;
}

export function PageHeader({
  title,
  subtitle,
  role,
  userName,
  userAvatar,
}: PageHeaderProps) {
  const roleConfig = ROLE_LABELS[role];

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-gov-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3">
        {/* Left: branding + role badge */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[15px] font-semibold tracking-tight text-white">
                JanPath
              </h1>
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: `${roleConfig.color}15`,
                  color: roleConfig.color,
                  border: `1px solid ${roleConfig.color}30`,
                }}
              >
                {roleConfig.label}
              </span>
            </div>
            <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right: actions + user */}
        <div className="flex items-center gap-2">
          <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-slate-400 transition-colors hover:text-white">
            <Search className="h-4 w-4" />
          </button>
          <button className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-slate-400 transition-colors hover:text-white">
            <Bell className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-500 text-[8px] font-bold text-white">
              3
            </span>
          </button>
          <div className="ml-2 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5">
            <div
              className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold"
              style={{
                backgroundColor: `${roleConfig.color}25`,
                color: roleConfig.color,
              }}
            >
              {userAvatar}
            </div>
            <span className="text-[13px] font-medium text-slate-300">
              {userName}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
