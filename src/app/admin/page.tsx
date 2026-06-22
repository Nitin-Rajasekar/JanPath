"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import {
  getComplaintsByDepartment,
  getUsersByRole,
  getUserById,
  getDepartmentById,
  assignComplaint,
  getComplaintsByOfficer,
  Complaint,
  User,
  ComplaintStatus,
  STATUS_CONFIG,
  SEVERITY_OPTIONS,
  subscribe,
} from "@/lib/store";
import { CATEGORY_CONFIG, type Cluster } from "@/lib/mock-data";
import { ClusterCard } from "@/components/dashboard/cluster-card";
import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Bell,
  ChevronDown,
  ChevronUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Users,
  BarChart3,
  Inbox,
  UserCheck,
  Layers,
  XCircle,
  CircleDot,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";

// ---- Helpers ----
function timeAgo(dateStr: string): string {
  const now = new Date();
  const then = new Date(dateStr);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function slaRemaining(deadline: string): {
  label: string;
  status: "on_track" | "at_risk" | "breached";
} {
  const now = new Date();
  const dl = new Date(deadline);
  const diffMs = dl.getTime() - now.getTime();

  if (diffMs <= 0) {
    const hoursOver = Math.abs(Math.floor(diffMs / 3600000));
    return {
      label: `Breached ${hoursOver}h ago`,
      status: "breached",
    };
  }

  const hoursLeft = Math.floor(diffMs / 3600000);
  // Consider "at risk" if less than 25% of total SLA time remains
  // We'll use a simpler heuristic: less than 6 hours left
  if (hoursLeft < 6) {
    return { label: `${hoursLeft}h left`, status: "at_risk" };
  }
  if (hoursLeft < 24) {
    return { label: `${hoursLeft}h left`, status: "on_track" };
  }
  const daysLeft = Math.floor(hoursLeft / 24);
  return { label: `${daysLeft}d ${hoursLeft % 24}h left`, status: "on_track" };
}

function slaStatusForComplaint(c: Complaint): {
  label: string;
  status: "on_track" | "at_risk" | "breached";
} {
  if (c.status === "verified" || c.status === "closed") {
    return { label: "Completed", status: "on_track" };
  }
  return slaRemaining(c.slaDeadline);
}

const SLA_COLORS = {
  on_track: { dot: "bg-emerald-600", text: "text-emerald-600", bg: "bg-emerald-50" },
  at_risk: { dot: "bg-amber-600", text: "text-amber-600", bg: "bg-amber-50" },
  breached: { dot: "bg-red-600", text: "text-red-600", bg: "bg-red-50" },
} as const;

const SEVERITY_COLORS: Record<string, { text: string; bg: string }> = {
  critical: { text: "text-red-600", bg: "bg-red-50" },
  high: { text: "text-orange-600", bg: "bg-orange-50" },
  medium: { text: "text-amber-600", bg: "bg-amber-50" },
  low: { text: "text-slate-600", bg: "bg-slate-100" },
};

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function DepartmentAdminDashboard() {
  const { currentUser } = useRole();
  const adminId = currentUser?.id ?? "u-admin-elec";
  const deptId = currentUser?.departmentId ?? "dept-001";
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsub = subscribe(() => setTick((t) => t + 1));
    return unsub;
  }, []);

  const admin = getUserById(adminId)!;
  const dept = getDepartmentById(deptId)!;
  const complaints = getComplaintsByDepartment(deptId);
  const officers = getUsersByRole("officer").filter(
    (u) => u.departmentId === deptId
  );

  // Stats
  const totalComplaints = complaints.length;
  const unassigned = complaints.filter(
    (c) =>
      !c.assignedOfficer ||
      c.status === "submitted"
  );
  const inProgress = complaints.filter(
    (c) => c.status === "in_progress" || c.status === "assigned"
  );
  const slaBreaches = complaints.filter((c) => {
    if (c.status === "verified" || c.status === "closed") return false;
    return new Date(c.slaDeadline) < new Date();
  });
  const resolved = complaints.filter(
    (c) => c.status === "verified" || c.status === "closed"
  );
  const resolutionRate =
    totalComplaints > 0
      ? Math.round((resolved.length / totalComplaints) * 100)
      : 0;

  // Department clusters from API
  const [deptClusters, setDeptClusters] = useState<Cluster[]>([]);
  useEffect(() => {
    fetch("/api/clusters").then((r) => r.json()).then((all: Cluster[]) => {
      setDeptClusters(all.filter((cl) => dept?.categories.includes(cl.category)));
    }).catch(() => {});
  }, [dept]);

  return (
    <div className="min-h-screen bg-gov-bg">
      {/* Gov Banner */}
      <GovHeader compact />
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gov-border bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center">
              <JanPathLogo className="h-9 w-9" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight text-gov-text">
                JanPath
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-gov-saffron">
                Department Admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg border border-gov-border bg-gov-card-alt px-3 py-1.5 sm:flex">
              <span className="text-xs text-gov-text-muted">{dept.name}</span>
            </div>
            <button className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-gov-border bg-gov-card-alt text-gov-text-secondary transition-colors hover:text-gov-text">
              <Bell className="h-4 w-4" />
              {unassigned.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                  {unassigned.length}
                </span>
              )}
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-700 text-[11px] font-bold text-white">
                {admin.avatar}
              </div>
              <span className="hidden text-sm font-medium text-gov-text-secondary sm:block">
                {admin.name}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-6">
        {/* Page Title */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold tracking-tight text-gov-text">
            {dept.name}
          </h2>
          <p className="mt-0.5 text-sm text-gov-text-muted">
            Department administration and complaint management
          </p>
        </div>

        {/* A. Stats Row */}
        <StatsRow
          total={totalComplaints}
          unassigned={unassigned.length}
          inProgress={inProgress.length}
          slaBreaches={slaBreaches.length}
          resolutionRate={resolutionRate}
        />

        {/* B. Unassigned Queue */}
        <section className="mt-8">
          <UnassignedQueue
            complaints={unassigned}
            officers={officers}
            adminId={adminId}
          />
        </section>

        {/* C & D side by side on larger screens */}
        <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <AllComplaintsTable complaints={complaints} />
          </div>
          <div>
            <OfficerWorkload officers={officers} />
          </div>
        </div>

        {/* E. Department Clusters */}
        {deptClusters.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-50">
                <BarChart3 className="h-3.5 w-3.5 text-cyan-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gov-text">Department Clusters</h3>
                <p className="text-[11px] text-gov-text-muted">Issue clusters related to this department</p>
              </div>
            </div>
            <div className="space-y-4">
              {deptClusters.map((cl, i) => (
                <ClusterCard key={cl.id} cluster={cl} rank={i + 1} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

// ============================================================
// A. STATS ROW
// ============================================================
function StatsRow({
  total,
  unassigned,
  inProgress,
  slaBreaches,
  resolutionRate,
}: {
  total: number;
  unassigned: number;
  inProgress: number;
  slaBreaches: number;
  resolutionRate: number;
}) {
  const stats = [
    {
      label: "Total Complaints",
      value: total,
      icon: Inbox,
      color: "text-gov-navy",
      iconBg: "bg-gov-navy/10",
    },
    {
      label: "Unassigned",
      value: unassigned,
      icon: AlertTriangle,
      color: "text-amber-600",
      iconBg: "bg-amber-50",
    },
    {
      label: "In Progress",
      value: inProgress,
      icon: Clock,
      color: "text-purple-600",
      iconBg: "bg-purple-50",
    },
    {
      label: "Overdue",
      value: slaBreaches,
      icon: XCircle,
      color: "text-red-600",
      iconBg: "bg-red-50",
    },
    {
      label: "Resolution Rate",
      value: `${resolutionRate}%`,
      icon: CheckCircle2,
      color: "text-emerald-600",
      iconBg: "bg-emerald-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-4"
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${s.iconBg}`}
            >
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <div>
              <p className="text-[11px] font-medium text-gov-text-muted">
                {s.label}
              </p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// B. UNASSIGNED COMPLAINTS QUEUE
// ============================================================
function UnassignedQueue({
  complaints,
  officers,
  adminId,
}: {
  complaints: Complaint[];
  officers: User[];
  adminId: string;
}) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const handleAssign = useCallback(
    (complaintId: string, officerId: string) => {
      assignComplaint(complaintId, officerId, adminId);
      setOpenDropdown(null);
    },
    [adminId]
  );

  // Sort by severity then by creation date
  const sorted = useMemo(() => {
    const severityOrder: Record<string, number> = {
      critical: 0,
      high: 1,
      medium: 2,
      low: 3,
    };
    return [...complaints].sort((a, b) => {
      const sd = (severityOrder[a.severity] ?? 4) - (severityOrder[b.severity] ?? 4);
      if (sd !== 0) return sd;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }, [complaints]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gov-text">
              Unassigned Complaints
            </h3>
            <p className="text-[11px] text-gov-text-muted">
              {sorted.length} complaints awaiting assignment
            </p>
          </div>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-8 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600/40" />
          <p className="mt-2 text-sm text-gov-text-muted">
            All complaints have been assigned
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gov-border bg-gov-card shadow-sm">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-gov-border">
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                  Complaint
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                  Severity
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                  District
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                  Submitted
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                  Deadline
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c) => {
                const sla = slaRemaining(c.slaDeadline);
                const slaColor = SLA_COLORS[sla.status];
                const sevColor = SEVERITY_COLORS[c.severity] ?? SEVERITY_COLORS.low;
                const catConfig = CATEGORY_CONFIG[c.category];

                return (
                  <tr
                    key={c.id}
                    className="border-b border-gov-border transition-colors hover:bg-gray-50"
                  >
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gov-text line-clamp-1">
                        {c.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gov-text-muted">{c.id}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          color: catConfig.color,
                          backgroundColor: catConfig.color + "18",
                        }}
                      >
                        {catConfig.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${sevColor.text} ${sevColor.bg}`}
                      >
                        {c.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gov-text-secondary">
                      {c.district}
                    </td>
                    <td className="px-4 py-3 text-sm text-gov-text-secondary">
                      {timeAgo(c.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium ${slaColor.text} ${slaColor.bg}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${slaColor.dot}`}
                        />
                        {sla.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="relative inline-block">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-gov-border bg-gov-card-alt text-xs text-gov-text-secondary hover:bg-gray-100 hover:text-gov-text"
                          onClick={() =>
                            setOpenDropdown(
                              openDropdown === c.id ? null : c.id
                            )
                          }
                        >
                          <UserCheck className="mr-1 h-3 w-3" />
                          Assign
                          <ChevronDown className="ml-1 h-3 w-3" />
                        </Button>
                        {openDropdown === c.id && (
                          <AssignDropdown
                            officers={officers}
                            onSelect={(officerId) =>
                              handleAssign(c.id, officerId)
                            }
                            onClose={() => setOpenDropdown(null)}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AssignDropdown({
  officers,
  onSelect,
  onClose,
}: {
  officers: User[];
  onSelect: (officerId: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    if (ref.current) {
      const parent = ref.current.parentElement;
      if (parent) {
        const rect = parent.getBoundingClientRect();
        setPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
      }
    }
  }, []);

  return (
    <>
      <div ref={ref} />
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        className="fixed z-50 w-64 rounded-lg border border-gov-border bg-white shadow-xl shadow-gray-200/40"
        style={pos ? { top: pos.top, right: pos.right } : { display: "none" }}
      >
        <div className="border-b border-gov-border px-3 py-2">
          <p className="text-[11px] font-medium text-gov-text-secondary">
            Assign to Officer
          </p>
        </div>
        <div className="max-h-48 overflow-y-auto py-1">
          {officers.map((officer) => {
            const assignedCount = getComplaintsByOfficer(officer.id).length;
            return (
              <button
                key={officer.id}
                onClick={() => onSelect(officer.id)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-gray-50"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gov-navy text-[10px] font-bold text-white">
                  {officer.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gov-text truncate">
                    {officer.name}
                  </p>
                  <p className="text-[11px] text-gov-text-muted">
                    {officer.district}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gov-text-secondary">
                  {assignedCount} assigned
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ============================================================
// C. ALL COMPLAINTS TABLE
// ============================================================
function AllComplaintsTable({ complaints }: { complaints: Complaint[] }) {
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | "all">(
    "all"
  );
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (severityFilter !== "all" && c.severity !== severityFilter)
        return false;
      return true;
    });
  }, [complaints, statusFilter, severityFilter]);

  const statusOptions: (ComplaintStatus | "all")[] = [
    "all",
    "submitted",
    "acknowledged",
    "assigned",
    "in_progress",
    "resolved",
    "verification_pending",
    "verified",
    "reopened",
    "closed",
  ];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gov-navy/10">
            <Layers className="h-3.5 w-3.5 text-gov-navy" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gov-text">
              All Complaints
            </h3>
            <p className="text-[11px] text-gov-text-muted">
              {filtered.length} of {complaints.length} shown
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-3 flex flex-wrap gap-2">
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as ComplaintStatus | "all")
          }
          className="rounded-lg border border-gov-border bg-white px-3 py-1.5 text-xs text-gov-text outline-none focus:border-gov-navy/40"
        >
          {statusOptions.map((s) => (
            <option key={s} value={s} className="bg-white">
              {s === "all" ? "All Statuses" : STATUS_CONFIG[s].label}
            </option>
          ))}
        </select>
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="rounded-lg border border-gov-border bg-white px-3 py-1.5 text-xs text-gov-text outline-none focus:border-gov-navy/40"
        >
          <option value="all">All Severities</option>
          {SEVERITY_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gov-border bg-gov-card shadow-sm">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-gov-border">
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                ID
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                Title
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                Status
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                Severity
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                Assigned To
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                District
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                Deadline
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                Created
              </th>
              <th className="w-8 px-2 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => {
              const sla = slaStatusForComplaint(c);
              const slaColor = SLA_COLORS[sla.status];
              const sevColor =
                SEVERITY_COLORS[c.severity] ?? SEVERITY_COLORS.low;
              const statusCfg = STATUS_CONFIG[c.status];
              const officer = c.assignedOfficer
                ? getUserById(c.assignedOfficer)
                : null;
              const isExpanded = expandedId === c.id;

              return (
                <ComplaintRow
                  key={c.id}
                  complaint={c}
                  sla={sla}
                  slaColor={slaColor}
                  sevColor={sevColor}
                  statusCfg={statusCfg}
                  officer={officer ?? null}
                  isExpanded={isExpanded}
                  onToggle={() =>
                    setExpandedId(isExpanded ? null : c.id)
                  }
                />
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-8 text-center text-sm text-gov-text-muted"
                >
                  No complaints match the selected filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ComplaintRow({
  complaint: c,
  sla,
  slaColor,
  sevColor,
  statusCfg,
  officer,
  isExpanded,
  onToggle,
}: {
  complaint: Complaint;
  sla: { label: string; status: string };
  slaColor: { dot: string; text: string; bg: string };
  sevColor: { text: string; bg: string };
  statusCfg: { label: string; color: string; bg: string };
  officer: User | null;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className="cursor-pointer border-b border-gov-border transition-colors hover:bg-gray-50"
      >
        <td className="px-4 py-3 text-xs font-mono text-gov-text-muted">
          {c.id}
        </td>
        <td className="px-4 py-3 text-sm text-gov-text max-w-[200px] truncate">
          {c.title}
        </td>
        <td className="px-4 py-3">
          <span
            className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium"
            style={{ color: statusCfg.color, backgroundColor: statusCfg.bg }}
          >
            {statusCfg.label}
          </span>
        </td>
        <td className="px-4 py-3">
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${sevColor.text} ${sevColor.bg}`}
          >
            {c.severity}
          </span>
        </td>
        <td className="px-4 py-3 text-sm text-gov-text-secondary">
          {officer ? officer.name : (
            <span className="text-gov-text-muted italic">Unassigned</span>
          )}
        </td>
        <td className="px-4 py-3 text-sm text-gov-text-secondary">{c.district}</td>
        <td className="px-4 py-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium ${slaColor.text} ${slaColor.bg}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${slaColor.dot}`}
            />
            {sla.label}
          </span>
        </td>
        <td className="px-4 py-3 text-xs text-gov-text-muted">
          {new Date(c.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
          })}
        </td>
        <td className="px-2 py-3 text-gov-text-muted">
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </td>
      </tr>
      {isExpanded && (
        <tr className="border-b border-gov-border">
          <td colSpan={9} className="bg-gray-50 px-4 py-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-[11px] font-medium uppercase text-gov-text-muted">
                  Description
                </p>
                <p className="text-sm text-gov-text-secondary">{c.description}</p>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-[11px] font-medium uppercase text-gov-text-muted">
                    Address
                  </p>
                  <p className="text-sm text-gov-text-secondary">{c.address}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase text-gov-text-muted">
                    Ward
                  </p>
                  <p className="text-sm text-gov-text-secondary">{c.ward}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase text-gov-text-muted">
                    Source
                  </p>
                  <p className="text-sm text-gov-text-secondary capitalize">{c.source}</p>
                </div>
                {c.clusterId && (
                  <div>
                    <p className="text-[11px] font-medium uppercase text-gov-text-muted">
                      Cluster
                    </p>
                    <p className="text-sm text-gov-text-secondary">{c.clusterId}</p>
                  </div>
                )}
                <div>
                  <p className="text-[11px] font-medium uppercase text-gov-text-muted">
                    Deadline
                  </p>
                  <p className="text-sm text-gov-text-secondary">
                    {new Date(c.slaDeadline).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ============================================================
// D. OFFICER WORKLOAD
// ============================================================
function OfficerWorkload({ officers }: { officers: User[] }) {
  const officerStats = useMemo(() => {
    return officers.map((officer) => {
      const complaints = getComplaintsByOfficer(officer.id);
      const assigned = complaints.length;
      const inProgress = complaints.filter(
        (c) => c.status === "in_progress"
      ).length;
      const resolved = complaints.filter(
        (c) =>
          c.status === "verified" ||
          c.status === "closed" ||
          c.status === "verification_pending" ||
          c.status === "resolved"
      ).length;
      return { officer, assigned, inProgress, resolved };
    });
  }, [officers]);

  const maxAssigned = Math.max(...officerStats.map((o) => o.assigned), 1);

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-50">
          <Users className="h-3.5 w-3.5 text-purple-600" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gov-text">
            Officer Workload
          </h3>
          <p className="text-[11px] text-gov-text-muted">
            {officers.length} officers in department
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {officerStats.map(({ officer, assigned, inProgress, resolved }) => (
          <div
            key={officer.id}
            className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-4"
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gov-navy text-[11px] font-bold text-white">
                {officer.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gov-text truncate">
                  {officer.name}
                </p>
                <p className="text-[11px] text-gov-text-muted">{officer.district}</p>
              </div>
            </div>

            {/* Workload bar */}
            <div className="mb-2">
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-500"
                  style={{
                    width: `${(assigned / maxAssigned) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <div className="flex items-center gap-1">
                <CircleDot className="h-3 w-3 text-gov-navy" />
                <span className="text-gov-text-secondary">
                  {assigned} <span className="text-gov-text-muted">assigned</span>
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-amber-600" />
                <span className="text-gov-text-secondary">
                  {inProgress}{" "}
                  <span className="text-gov-text-muted">in progress</span>
                </span>
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                <span className="text-gov-text-secondary">
                  {resolved}{" "}
                  <span className="text-gov-text-muted">resolved</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// E. DEPARTMENT CLUSTERS
// ============================================================
function DepartmentClusters({ clusters }: { clusters: Cluster[] }) {
  const CLUSTER_STATUS_COLORS: Record<
    string,
    { text: string; bg: string }
  > = {
    seedling: { text: "text-gov-navy", bg: "bg-gov-navy/10" },
    active: { text: "text-amber-600", bg: "bg-amber-50" },
    monitoring: { text: "text-purple-600", bg: "bg-purple-50" },
    closed: { text: "text-slate-600", bg: "bg-slate-100" },
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-50">
          <BarChart3 className="h-3.5 w-3.5 text-cyan-600" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gov-text">
            Department Clusters
          </h3>
          <p className="text-[11px] text-gov-text-muted">
            Issue clusters related to this department
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clusters.map((cl) => {
          const statusColor =
            CLUSTER_STATUS_COLORS[cl.status] ?? CLUSTER_STATUS_COLORS.active;
          const sevColor =
            SEVERITY_COLORS[cl.severity] ?? SEVERITY_COLORS.low;

          return (
            <Link
              href={`/clusters/${cl.id}`}
              key={cl.id}
              className="block rounded-xl border border-gov-border bg-gov-card shadow-sm p-4 transition-colors hover:border-gray-300"
            >
              <div className="mb-3 flex items-start justify-between">
                <h4 className="text-sm font-medium text-gov-text line-clamp-2 leading-snug">
                  {cl.title}
                </h4>
                <span
                  className={`ml-2 shrink-0 inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-medium capitalize ${statusColor.text} ${statusColor.bg}`}
                >
                  {cl.status}
                </span>
              </div>

              <div className="mb-3 flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-medium capitalize ${sevColor.text} ${sevColor.bg}`}
                >
                  {cl.severity}
                </span>
                <span className="text-[11px] text-gov-text-muted">
                  {cl.district}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] font-medium uppercase text-gov-text-muted">
                    Impact Score
                  </p>
                  <p className="text-lg font-bold text-gov-text">
                    {cl.impactScore.total}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase text-gov-text-muted">
                    Complaints
                  </p>
                  <p className="text-lg font-bold text-gov-text">
                    {cl.complaintCount}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[10px]">
                  <span className="text-gov-text-muted">Resolution Progress</span>
                  <span className="text-gov-text-secondary">
                    {cl.resolution.progress.toFixed(1)}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${Math.min(cl.resolution.progress, 100)}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
