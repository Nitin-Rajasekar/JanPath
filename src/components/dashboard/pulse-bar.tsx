"use client";

import { PulseStats } from "@/lib/mock-data";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FileWarning,
  Users,
  Clock,
} from "lucide-react";

interface PulseBarProps {
  stats: PulseStats;
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9"
        style={{ backgroundColor: accent ? `${accent}15` : "rgba(255,255,255,0.06)" }}
      >
        <Icon className="h-4 w-4" style={{ color: accent || "#94a3b8" }} />
      </div>
      <div className="min-w-0">
        <p className="text-lg font-semibold leading-tight tracking-tight text-gov-text sm:text-[22px]">
          {value}
        </p>
        <p className="text-[10px] font-medium uppercase tracking-wider text-gov-text-muted sm:text-[11px]">
          {label}
        </p>
      </div>
    </div>
  );
}

export function PulseBar({ stats }: PulseBarProps) {
  return (
    <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm overflow-hidden">
      <div className="h-0.5 bg-gradient-to-r from-gov-saffron via-white to-gov-green" />
      <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6">
        <StatCard
          icon={Activity}
          label="Clusters"
          value={stats.activeClusters}
          accent="#3b82f6"
        />
        <StatCard
          icon={AlertTriangle}
          label="Critical"
          value={stats.criticalClusters}
          accent="#ef4444"
        />
        <StatCard
          icon={CheckCircle2}
          label="Resolved"
          value={stats.resolvedToday}
          accent="#22c55e"
        />
        <StatCard
          icon={FileWarning}
          label="Open"
          value={stats.totalOpenComplaints}
          accent="#f59e0b"
        />
        <StatCard
          icon={Users}
          label="Impacted"
          value={stats.citizensImpacted.toLocaleString()}
          accent="#8b5cf6"
        />
        <StatCard
          icon={Clock}
          label="Avg Time"
          value={stats.avgResolutionTime}
          accent="#06b6d4"
        />
      </div>
    </div>
  );
}
