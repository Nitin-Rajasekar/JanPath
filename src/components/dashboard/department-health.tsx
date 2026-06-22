"use client";

import { useState } from "react";
import { DepartmentHealth } from "@/lib/mock-data";
import { TrendingUp, TrendingDown, Minus, Info, X } from "lucide-react";

interface DepartmentHealthCardsProps {
  departments: DepartmentHealth[];
}

function getHealthColor(score: number): string {
  if (score >= 70) return "#22c55e";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

function TrendIcon({ trend }: { trend: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="h-3 w-3 text-emerald-500" />;
  if (trend === "down") return <TrendingDown className="h-3 w-3 text-red-500" />;
  return <Minus className="h-3 w-3 text-gov-text-muted" />;
}

export function DepartmentHealthCards({ departments }: DepartmentHealthCardsProps) {
  const sorted = [...departments].sort((a, b) => a.healthScore - b.healthScore);
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gov-text">Department Health</h2>
          <p className="text-[11px] text-gov-text-muted">
            Performance across all departments
          </p>
        </div>
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="flex h-6 w-6 items-center justify-center rounded-full text-gov-text-muted transition-colors hover:bg-gray-100 hover:text-gov-text"
        >
          {showInfo ? <X className="h-3.5 w-3.5" /> : <Info className="h-3.5 w-3.5" />}
        </button>
      </div>

      {showInfo && (
        <div className="mb-4 rounded-lg border border-gov-border bg-gov-card-alt p-3 text-xs text-gov-text-secondary leading-relaxed">
          <p className="font-medium text-gov-text mb-1.5">How is the health score calculated?</p>
          <p>The score (0–100) is based on three factors:</p>
          <ul className="mt-1.5 space-y-1 ml-3 list-disc">
            <li><strong>Resolution rate (40%)</strong> — what percentage of complaints the department has successfully resolved</li>
            <li><strong>On Time rate (40%)</strong> — what percentage of complaints were resolved within the deadline</li>
            <li><strong>Workload (20%)</strong> — fewer open unresolved complaints = higher score</li>
          </ul>
          <p className="mt-2 text-gov-text-muted">A score above 70 is good (green), 40–70 needs attention (amber), below 40 is critical (red).</p>
        </div>
      )}

      <div className="space-y-3">
        {sorted.map((dept) => {
          const color = getHealthColor(dept.healthScore);
          return (
            <div
              key={dept.id}
              className="group rounded-lg border border-gov-border bg-gov-card-alt p-3 transition-colors hover:border-gov-border"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-gov-text">
                    {dept.name}
                  </span>
                  <TrendIcon trend={dept.trend} />
                </div>
                <span
                  className="text-lg font-bold tabular-nums"
                  style={{ color }}
                >
                  {dept.healthScore}
                </span>
              </div>

              <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${dept.healthScore}%`,
                    backgroundColor: color,
                  }}
                />
              </div>

              <div className="flex gap-4 text-[11px] text-gov-text-muted">
                <span>
                  Resolution{" "}
                  <span className="font-medium text-gov-text-secondary">
                    {dept.resolutionRate}%
                  </span>
                </span>
                <span>
                  On Time{" "}
                  <span className="font-medium text-gov-text-secondary">
                    {dept.slaCompliance}%
                  </span>
                </span>
                <span>
                  Open{" "}
                  <span className="font-medium text-gov-text-secondary">
                    {dept.openComplaints}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
