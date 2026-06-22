"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { type Cluster, type DepartmentHealth, type PulseStats } from "@/lib/mock-data";
import {
  getComplaints, getResolutions, getAuditLog,
  getUserById, subscribe,
  STATUS_CONFIG,
  type Complaint, type Resolution, type AuditEntry,
} from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/mock-data";
import { PulseBar } from "@/components/dashboard/pulse-bar";
import { ClusterCard } from "@/components/dashboard/cluster-card";
import { DepartmentHealthCards } from "@/components/dashboard/department-health";
import { Badge } from "@/components/ui/badge";
import {
  Shield, Bell, BarChart3, AlertTriangle,
  UserCheck, ScrollText, Clock, CheckCircle2, XCircle, MapPin,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";

const DelhiMap = dynamic(
  () => import("@/components/dashboard/delhi-map").then((mod) => mod.DelhiMap),
  { ssr: false, loading: () => <MapSkeleton /> }
);

function MapSkeleton() {
  return (
    <div className="flex h-[300px] items-center justify-center rounded-xl border border-gov-border bg-gov-card shadow-sm sm:h-[400px]">
      <div className="text-sm text-gov-text-muted">Loading map...</div>
    </div>
  );
}

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return `${Math.floor(diff / 60000)}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

type Tab = "clusters" | "overdue" | "officers" | "audit";

interface OfficerPerf {
  id: string; name: string; avatar: string; departmentId: string;
  district: string; score: number; totalAssigned: number; resolved: number;
  verified: number; disputed: number; successRate: number;
  verificationRate: number; disputeRate: number; inProgress: number; pending: number;
}

const defaultPulse: PulseStats = { activeClusters: 0, criticalClusters: 0, resolvedToday: 0, totalOpenComplaints: 0, citizensImpacted: 0, avgResolutionTime: "—" };

export default function CMDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("clusters");
  const [showNotifications, setShowNotifications] = useState(false);
  const [clusterPage, setClusterPage] = useState(1);
  const [sortBy, setSortBy] = useState<string>("impact");
  const clustersPerPage = 10;
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [departments, setDepartments] = useState<DepartmentHealth[]>([]);
  const [pulse, setPulse] = useState<PulseStats>(defaultPulse);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [resolutions, setResolutions] = useState<Resolution[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [officerPerf, setOfficerPerf] = useState<OfficerPerf[]>([]);

  useEffect(() => {
    fetch("/api/clusters").then((r) => r.json()).then(setClusters).catch(() => {});
    fetch("/api/dashboard").then((r) => r.json()).then((data) => {
      if (data.pulse) setPulse(data.pulse);
      if (data.departmentHealth) setDepartments(data.departmentHealth);
    }).catch(() => {});
    fetch("/api/officers/performance").then((r) => r.json()).then(setOfficerPerf).catch(() => {});
  }, []);

  useEffect(() => {
    function refresh() {
      setComplaints(getComplaints());
      setResolutions(getResolutions());
      setAuditLog(getAuditLog());
    }
    refresh();
    return subscribe(refresh);
  }, []);

  const escalated = complaints.filter((c) => {
    if (c.status === "verified" || c.status === "closed") return false;
    return new Date(c.slaDeadline).getTime() < Date.now();
  });

  const tabs: { key: Tab; label: string; icon: React.ElementType; count?: number }[] = [
    { key: "clusters", label: "Priority Actions", icon: BarChart3 },
    { key: "overdue", label: "Overdue", icon: AlertTriangle, count: escalated.length },
    { key: "officers", label: "Officer Ratings", icon: UserCheck },
    { key: "audit", label: "Audit Trail", icon: ScrollText },
  ];

  return (
    <div className="min-h-screen bg-gov-bg">
      <GovHeader />

      <header className="sticky top-0 z-50 border-b border-gov-border bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center justify-center">
              <JanPathLogo className="h-9 w-9" />
            </div>
            <div>
              <h1 className="text-[14px] font-semibold tracking-tight text-gov-text sm:text-[15px]">
                JanPath
              </h1>
              <p className="hidden text-[10px] font-medium uppercase tracking-widest text-gov-saffron sm:block">
                CM Governance Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-gov-border bg-gov-card-alt text-gov-text-secondary transition-colors hover:text-gov-text"
              >
                <Bell className="h-4 w-4" />
                {escalated.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                    {escalated.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-gov-border bg-white shadow-xl sm:w-96">
                    <div className="border-b border-gov-border px-4 py-3">
                      <h3 className="text-sm font-semibold text-gov-text">Notifications</h3>
                      <p className="text-[11px] text-gov-text-muted">{escalated.length} overdue complaints</p>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {escalated.length === 0 && auditLog.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-emerald-400" />
                          <p className="text-xs text-gov-text-muted">All clear — no notifications</p>
                        </div>
                      ) : (
                        <>
                          {escalated.slice(0, 5).map((c) => {
                            const hoursOverdue = Math.floor((Date.now() - new Date(c.slaDeadline).getTime()) / 3600000);
                            return (
                              <div key={c.id} className="border-b border-gov-border px-4 py-3 hover:bg-gray-50">
                                <div className="flex items-start gap-2.5">
                                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-50">
                                    <AlertTriangle className="h-3 w-3 text-red-500" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium text-gov-text truncate">{c.title}</p>
                                    <p className="mt-0.5 text-[11px] text-red-600">{hoursOverdue}h overdue</p>
                                    <p className="text-[10px] text-gov-text-muted flex items-center gap-1 mt-0.5">
                                      <MapPin className="h-2.5 w-2.5" />{c.district}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                          {auditLog.slice(0, 5).map((entry) => (
                            <div key={entry.id} className="border-b border-gov-border px-4 py-3 hover:bg-gray-50">
                              <div className="flex items-start gap-2.5">
                                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gov-navy/10">
                                  <Clock className="h-3 w-3 text-gov-navy" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-medium text-gov-text">{entry.action}</p>
                                  <p className="mt-0.5 text-[11px] text-gov-text-muted truncate">{entry.details}</p>
                                  <p className="text-[10px] text-gov-text-muted">{entry.userName}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => { setShowNotifications(false); setActiveTab("overdue"); }}
                      className="w-full border-t border-gov-border px-4 py-2.5 text-xs font-medium text-gov-navy hover:bg-gray-50"
                    >
                      View all overdue complaints
                    </button>
                  </div>
                </>
              )}
            </div>
            <div className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-gov-navy text-[11px] font-bold text-white sm:ml-2">
              CM
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
        <div className="mb-4 sm:mb-6">
          <div className="mb-3 sm:mb-4">
            <h2 className="text-lg font-semibold tracking-tight text-gov-text sm:text-xl">
              Governance Dashboard
            </h2>
            <p className="mt-0.5 text-xs text-gov-text-muted sm:text-sm">
              Real-time civic intelligence across Delhi
            </p>
          </div>
          <PulseBar stats={pulse} />
        </div>

        {/* Tabs */}
        <div className="mb-4 flex flex-wrap gap-1 rounded-lg border border-gov-border bg-gov-card p-1 shadow-sm sm:mb-6 sm:w-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-gov-navy/10 text-gov-navy"
                    : "text-gov-text-muted hover:text-gov-text"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive ? "bg-gov-navy/15 text-gov-navy" : "bg-red-50 text-red-600"
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Priority Actions Tab */}
        {activeTab === "clusters" && (() => {
          const sortOptions: { key: string; label: string }[] = [
            { key: "impact", label: "Impact Score" },
            { key: "citizens", label: "Citizens Affected" },
            { key: "complaints", label: "Most Complaints" },
            { key: "severity", label: "Severity" },
            { key: "overdue", label: "Most Overdue" },
            { key: "growth", label: "Fastest Growing" },
            { key: "unresolved", label: "Longest Unresolved" },
          ];
          const sevOrder: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
          const sorted = [...clusters].sort((a, b) => {
            switch (sortBy) {
              case "citizens": return b.estimatedAffectedCitizens - a.estimatedAffectedCitizens;
              case "complaints": return b.complaintCount - a.complaintCount;
              case "severity": return (sevOrder[b.severity] || 0) - (sevOrder[a.severity] || 0);
              case "overdue": return (b.impactScore.breakdown.slaBreach.value as number) - (a.impactScore.breakdown.slaBreach.value as number);
              case "growth": return (b.impactScore.breakdown.growthRate.value as number) - (a.impactScore.breakdown.growthRate.value as number);
              case "unresolved": return (b.impactScore.breakdown.daysUnresolved.value as number) - (a.impactScore.breakdown.daysUnresolved.value as number);
              default: return b.impactScore.total - a.impactScore.total;
            }
          });
          const paged = sorted.slice((clusterPage - 1) * clustersPerPage, clusterPage * clustersPerPage);
          return (
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
            <div className="order-1 lg:col-span-2">
              <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-gov-text">
                    Top Actions to Take
                  </h2>
                  <p className="text-[11px] text-gov-text-muted">
                    {clusters.length} issue clusters · sorted by {sortOptions.find((s) => s.key === sortBy)?.label}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => { setSortBy(e.target.value); setClusterPage(1); }}
                    className="rounded-lg border border-gov-border bg-white px-2.5 py-1.5 text-[11px] font-medium text-gov-text-secondary outline-none focus:border-gov-navy/40 sm:text-xs"
                  >
                    {sortOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>{opt.label}</option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1.5 rounded-md bg-gov-navy/10 px-2.5 py-1 text-[11px] font-medium text-gov-navy">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gov-navy" />
                  Live
                </div>
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {paged.map((cluster, i) => (
                    <ClusterCard key={cluster.id} cluster={cluster} rank={(clusterPage - 1) * clustersPerPage + i + 1} />
                  ))}
              </div>

              {clusters.length > clustersPerPage && (
                <div className="mt-4 flex items-center justify-between rounded-lg border border-gov-border bg-gov-card p-3 shadow-sm">
                  <p className="text-xs text-gov-text-muted">
                    Showing {(clusterPage - 1) * clustersPerPage + 1}–{Math.min(clusterPage * clustersPerPage, clusters.length)} of {clusters.length} clusters
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setClusterPage((p) => Math.max(1, p - 1))}
                      disabled={clusterPage === 1}
                      className="rounded-md border border-gov-border px-3 py-1 text-xs font-medium text-gov-text-secondary transition-colors hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setClusterPage((p) => Math.min(Math.ceil(clusters.length / clustersPerPage), p + 1))}
                      disabled={clusterPage >= Math.ceil(clusters.length / clustersPerPage)}
                      className="rounded-md border border-gov-border px-3 py-1 text-xs font-medium text-gov-text-secondary transition-colors hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="order-2 space-y-4 sm:space-y-6">
              <DelhiMap clusters={clusters} />
              <DepartmentHealthCards departments={departments} />
            </div>
          </div>
          );
        })()}

        {/* Overdue Tab */}
        {activeTab === "overdue" && (
          <div className="max-w-4xl space-y-3">
            {escalated.length === 0 ? (
              <EmptyState message="No overdue complaints" />
            ) : (
              escalated.map((c) => {
                const hoursOverdue = Math.floor((Date.now() - new Date(c.slaDeadline).getTime()) / 3600000);
                const catConfig = CATEGORY_CONFIG[c.category];
                const citizen = getUserById(c.citizenId);
                return (
                  <div key={c.id} className="rounded-xl border border-red-200 bg-gov-card p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-gov-text">{c.title}</h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gov-text-muted">
                          <span style={{ color: catConfig.color }}>{catConfig.label}</span>
                          <span>·</span>
                          <span>{c.district}</span>
                          <span>·</span>
                          <span>by {citizen?.name || "Unknown"}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant="outline" className="border-0 text-[10px]" style={{ color: STATUS_CONFIG[c.status].color, backgroundColor: STATUS_CONFIG[c.status].bg }}>
                          {STATUS_CONFIG[c.status].label}
                        </Badge>
                        <Badge variant="outline" className="border-red-200 bg-red-50 text-[10px] text-red-600">
                          <Clock className="mr-1 h-2.5 w-2.5" />
                          {hoursOverdue}h overdue
                        </Badge>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-gov-text-secondary line-clamp-2">{c.description}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-gov-text-muted">
                      <span>Assigned: {c.assignedOfficer ? getUserById(c.assignedOfficer)?.name : "Unassigned"}</span>
                      <span>·</span>
                      <span>Filed {getTimeAgo(c.createdAt)}</span>
                      <span>·</span>
                      <span>Attempts: {c.resolutionAttempts}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Officer Ratings Tab */}
        {activeTab === "officers" && (
          <div className="max-w-4xl space-y-3">
            {officerPerf.length === 0 ? (
              <EmptyState message="No officer data available" />
            ) : (
              officerPerf.filter((o) => o.totalAssigned > 0).map((o) => {
                const scoreColor = o.score >= 70 ? "#16a34a" : o.score >= 40 ? "#d97706" : "#dc2626";
                return (
                  <div key={o.id} className="rounded-xl border border-gov-border bg-gov-card p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gov-navy text-xs font-bold text-white">
                          {o.avatar}
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-gov-text">{o.name}</h3>
                          <p className="text-[11px] text-gov-text-muted">{o.district} District</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-bold" style={{ color: scoreColor }}>{o.score}</span>
                        <p className="text-[10px] text-gov-text-muted">/100</p>
                      </div>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div className="h-full rounded-full transition-all" style={{ width: `${o.score}%`, backgroundColor: scoreColor }} />
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <div className="rounded-lg bg-gov-card-alt px-3 py-2">
                        <p className="text-lg font-semibold text-gov-text">{o.totalAssigned}</p>
                        <p className="text-[10px] text-gov-text-muted">Assigned</p>
                      </div>
                      <div className="rounded-lg bg-gov-card-alt px-3 py-2">
                        <p className="text-lg font-semibold text-emerald-600">{o.resolved}</p>
                        <p className="text-[10px] text-gov-text-muted">Resolved</p>
                      </div>
                      <div className="rounded-lg bg-gov-card-alt px-3 py-2">
                        <p className="text-lg font-semibold text-gov-navy">{o.verified}</p>
                        <p className="text-[10px] text-gov-text-muted">Citizen Verified</p>
                      </div>
                      <div className="rounded-lg bg-gov-card-alt px-3 py-2">
                        <p className="text-lg font-semibold text-red-600">{o.disputed}</p>
                        <p className="text-[10px] text-gov-text-muted">Disputed</p>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-gov-text-muted">
                      <span>Success rate: <strong className="text-gov-text-secondary">{o.successRate}%</strong></span>
                      <span>Verification rate: <strong className="text-gov-text-secondary">{o.verificationRate}%</strong></span>
                      <span>Dispute rate: <strong className={o.disputeRate > 20 ? "text-red-600" : "text-gov-text-secondary"}>{o.disputeRate}%</strong></span>
                      <span>In progress: <strong className="text-gov-text-secondary">{o.inProgress}</strong></span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Audit Trail Tab */}
        {activeTab === "audit" && (
          <div className="max-w-4xl rounded-xl border border-gov-border bg-gov-card p-5 shadow-sm">
            {auditLog.slice(0, 30).map((entry, i) => (
              <div key={entry.id} className="flex gap-4 py-3 border-b border-gov-border last:border-0">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full bg-gov-navy mt-1.5" />
                  {i < Math.min(auditLog.length, 30) - 1 && <div className="w-px flex-1 bg-gov-border mt-1" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gov-text">{entry.action}</span>
                    <Badge variant="outline" className="text-[9px] border-gov-border text-gov-text-muted">
                      {entry.userRole}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-gov-text-secondary truncate">{entry.details}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-gov-text-muted">
                    <span>{entry.userName}</span>
                    <span>·</span>
                    <span>{getTimeAgo(entry.timestamp)}</span>
                    <span>·</span>
                    <span className="font-mono">{entry.entityId}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-40 items-center justify-center rounded-xl border border-gov-border bg-gov-card shadow-sm">
      <div className="text-center">
        <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-400" />
        <p className="text-sm text-gov-text-muted">{message}</p>
      </div>
    </div>
  );
}
