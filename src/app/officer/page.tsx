"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  getComplaintsByOfficer,
  updateComplaintStatus,
  getUserById,
  getDepartmentById,
  subscribe,
  Complaint,
  STATUS_CONFIG,
} from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  MapPin,
  User,
  Zap,
  Droplets,
  Construction,
  Trash2,
  ShieldIcon,
  Bus,
  Heart,
  Building2,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Zap: <Zap className="h-3 w-3" />,
  Droplets: <Droplets className="h-3 w-3" />,
  Construction: <Construction className="h-3 w-3" />,
  Trash2: <Trash2 className="h-3 w-3" />,
  Shield: <ShieldIcon className="h-3 w-3" />,
  Bus: <Bus className="h-3 w-3" />,
  Heart: <Heart className="h-3 w-3" />,
  Building2: <Building2 className="h-3 w-3" />,
};

const SEVERITY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  low: { label: "Low", color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
  medium: { label: "Medium", color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
  high: { label: "High", color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
  critical: { label: "Critical", color: "#dc2626", bg: "rgba(220,38,38,0.15)" },
};

function getSlaInfo(slaDeadline: string): { text: string; color: string; urgency: "ok" | "warning" | "breached" } {
  const now = new Date();
  const deadline = new Date(slaDeadline);
  const diffMs = deadline.getTime() - now.getTime();

  if (diffMs < 0) {
    const hoursOverdue = Math.abs(diffMs) / (1000 * 60 * 60);
    if (hoursOverdue < 1) {
      const minsOverdue = Math.ceil(Math.abs(diffMs) / (1000 * 60));
      return { text: `${minsOverdue}m overdue`, color: "#ef4444", urgency: "breached" };
    }
    return { text: `${Math.ceil(hoursOverdue)}h overdue`, color: "#ef4444", urgency: "breached" };
  }

  const hoursRemaining = diffMs / (1000 * 60 * 60);
  const totalSlaMs = deadline.getTime() - new Date().getTime() + diffMs;
  const percentRemaining = diffMs / Math.max(totalSlaMs, 1);

  if (hoursRemaining < 1) {
    const minsRemaining = Math.ceil(diffMs / (1000 * 60));
    return { text: `${minsRemaining}m left`, color: percentRemaining < 0.25 ? "#f59e0b" : "#22c55e", urgency: percentRemaining < 0.25 ? "warning" : "ok" };
  }
  if (hoursRemaining < 24) {
    return { text: `${Math.ceil(hoursRemaining)}h left`, color: hoursRemaining < 6 ? "#f59e0b" : "#22c55e", urgency: hoursRemaining < 6 ? "warning" : "ok" };
  }
  const daysRemaining = Math.ceil(hoursRemaining / 24);
  return { text: `${daysRemaining}d left`, color: "#22c55e", urgency: "ok" };
}

function getCitizenName(citizenId: string): string {
  const user = getUserById(citizenId);
  return user?.name || "Unknown Citizen";
}

export default function OfficerDashboard() {
  const { currentUser } = useRole();
  const officerId = currentUser?.id ?? "u-off-elec-1";
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [, setTick] = useState(0);

  const officer = getUserById(officerId);
  const department = officer?.departmentId ? getDepartmentById(officer.departmentId) : null;

  const loadComplaints = useCallback(() => {
    const raw = getComplaintsByOfficer(officerId);
    const sorted = [...raw].sort(
      (a, b) => new Date(a.slaDeadline).getTime() - new Date(b.slaDeadline).getTime()
    );
    setComplaints(sorted);
  }, []);

  useEffect(() => {
    loadComplaints();
    const unsub = subscribe(() => {
      loadComplaints();
      setTick((t) => t + 1);
    });
    return unsub;
  }, [loadComplaints]);

  const inProgress = complaints.filter((c) => c.status === "in_progress").length;
  const pendingResolution = complaints.filter(
    (c) => c.status === "verification_pending"
  ).length;
  const slaBreach = complaints.filter((c) => {
    const now = new Date();
    const deadline = new Date(c.slaDeadline);
    return deadline.getTime() < now.getTime() && !["verified", "closed"].includes(c.status);
  }).length;

  function handleAcknowledge(complaintId: string) {
    updateComplaintStatus(complaintId, "acknowledged", officerId);
  }

  function handleStartWork(complaintId: string) {
    updateComplaintStatus(complaintId, "in_progress", officerId);
  }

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
                Officer Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <div className="text-right">
                <p className="text-sm font-medium text-gov-text">{officer?.name}</p>
                <p className="text-[11px] text-gov-text-muted">{department?.name}</p>
              </div>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-[11px] font-bold text-white">
              {officer?.avatar || "VS"}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        {/* Page Title */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold tracking-tight text-gov-text">
            My Assignments
          </h2>
          <p className="mt-0.5 text-sm text-gov-text-muted">
            Manage and resolve complaints assigned to you
          </p>
        </div>

        {/* Stats Row */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="Total Assigned"
            value={complaints.length}
            icon={<Loader2 className="h-4 w-4" />}
            color="#818cf8"
          />
          <StatCard
            label="In Progress"
            value={inProgress}
            icon={<ArrowRight className="h-4 w-4" />}
            color="#f59e0b"
          />
          <StatCard
            label="Pending Verification"
            value={pendingResolution}
            icon={<Clock className="h-4 w-4" />}
            color="#a78bfa"
          />
          <StatCard
            label="Overdue"
            value={slaBreach}
            icon={<AlertTriangle className="h-4 w-4" />}
            color="#ef4444"
          />
        </div>

        {/* Complaints List */}
        <div className="space-y-3">
          {complaints.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-gov-border bg-gov-card shadow-sm px-6 py-16">
              <CheckCircle2 className="mb-3 h-10 w-10 text-emerald-500/50" />
              <p className="text-sm font-medium text-gov-text-secondary">
                No complaints assigned
              </p>
              <p className="mt-1 text-xs text-gov-text-muted">
                You are all caught up.
              </p>
            </div>
          )}

          {complaints.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              onAcknowledge={handleAcknowledge}
              onStartWork={handleStartWork}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-4">
      <div className="mb-2 flex items-center gap-2">
        <div
          className="flex h-7 w-7 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${color}15`, color }}
        >
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-gov-text">{value}</p>
      <p className="mt-0.5 text-[11px] font-medium text-gov-text-muted">{label}</p>
    </div>
  );
}

function ComplaintCard({
  complaint,
  onAcknowledge,
  onStartWork,
}: {
  complaint: Complaint;
  onAcknowledge: (id: string) => void;
  onStartWork: (id: string) => void;
}) {
  const cat = CATEGORY_CONFIG[complaint.category];
  const sev = SEVERITY_CONFIG[complaint.severity];
  const status = STATUS_CONFIG[complaint.status];
  const sla = getSlaInfo(complaint.slaDeadline);
  const citizenName = getCitizenName(complaint.citizenId);

  return (
    <div className="group rounded-xl border border-gov-border bg-gov-card shadow-sm p-4 transition-colors hover:border-gray-300">
      {/* Top Row: Title + Status */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <Link
          href={`/officer/complaints/${complaint.id}`}
          className="flex-1"
        >
          <h3 className="text-sm font-semibold text-gov-text transition-colors group-hover:text-gov-navy">
            {complaint.title}
          </h3>
        </Link>
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Category */}
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
          >
            {CATEGORY_ICONS[cat.icon]}
            {cat.label}
          </span>

          {/* Severity */}
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: sev.bg, color: sev.color }}
          >
            {sev.label}
          </span>

          {/* Status */}
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: status.bg, color: status.color }}
          >
            {status.label}
          </span>
        </div>
      </div>

      {/* Info Row */}
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-gov-text-muted">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {complaint.district} &middot; {complaint.ward}
        </span>
        <span className="inline-flex items-center gap-1">
          <User className="h-3 w-3" />
          {citizenName}
        </span>
        <span
          className="inline-flex items-center gap-1 font-medium"
          style={{ color: sla.color }}
        >
          <Clock className="h-3 w-3" />
          {sla.urgency === "breached" ? `${sla.text}` : sla.text}
        </span>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {complaint.status === "assigned" && (
          <>
            <Button
              size="sm"
              className="bg-gov-navy/10 text-gov-navy hover:bg-gov-navy/15 border-gov-navy/20"
              onClick={() => onAcknowledge(complaint.id)}
            >
              Acknowledge
            </Button>
            <Button
              size="sm"
              className="bg-amber-50 text-amber-600 hover:bg-amber-100 border-amber-200"
              onClick={() => onStartWork(complaint.id)}
            >
              Start Work
            </Button>
          </>
        )}

        {complaint.status === "acknowledged" && (
          <Button
            size="sm"
            className="bg-amber-50 text-amber-600 hover:bg-amber-100 border-amber-200"
            onClick={() => onStartWork(complaint.id)}
          >
            Start Work
          </Button>
        )}

        {complaint.status === "in_progress" && (
          <Link href={`/officer/resolve/${complaint.id}`}>
            <Button
              size="sm"
              className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-emerald-200"
            >
              Submit Resolution
              <ChevronRight className="h-3 w-3" />
            </Button>
          </Link>
        )}

        {complaint.status === "reopened" && (
          <Button
            size="sm"
            className="bg-amber-50 text-amber-600 hover:bg-amber-100 border-amber-200"
            onClick={() => onStartWork(complaint.id)}
          >
            Start Work
          </Button>
        )}

        {complaint.status === "verification_pending" && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-[11px] font-medium text-purple-600">
            <Clock className="h-3 w-3" />
            Awaiting Citizen Verification
          </span>
        )}

        {complaint.status === "verified" && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-600">
            <CheckCircle2 className="h-3 w-3" />
            Verified
          </span>
        )}

        <Link
          href={`/officer/complaints/${complaint.id}`}
          className="ml-auto text-[11px] font-medium text-gov-text-muted transition-colors hover:text-gov-text"
        >
          View Details
          <ChevronRight className="ml-0.5 inline h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
