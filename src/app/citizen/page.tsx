"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  getComplaintsByCitizen,
  STATUS_CONFIG,
  subscribe,
  type Complaint,
} from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Plus,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FileText,
  ChevronRight,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";

const SEVERITY_COLORS: Record<string, { text: string; bg: string }> = {
  low: { text: "#22c55e", bg: "rgba(34,197,94,0.1)" },
  medium: { text: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
  high: { text: "#f97316", bg: "rgba(249,115,22,0.1)" },
  critical: { text: "#ef4444", bg: "rgba(239,68,68,0.1)" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isOverdue(slaDeadline: string): boolean {
  return new Date(slaDeadline) < new Date();
}

export default function CitizenDashboard() {
  const { currentUser } = useRole();
  const citizenId = currentUser?.id ?? "u-citizen-1";
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    setComplaints(getComplaintsByCitizen(citizenId));
    const unsub = subscribe(() =>
      setComplaints(getComplaintsByCitizen(citizenId))
    );
    return unsub;
  }, [citizenId]);

  const pendingVerification = complaints.filter(
    (c) => c.status === "verification_pending"
  );
  const activeComplaints = complaints.filter(
    (c) =>
      !["verified", "closed"].includes(c.status) &&
      c.status !== "verification_pending"
  );
  const resolvedComplaints = complaints.filter((c) =>
    ["verified", "closed"].includes(c.status)
  );

  return (
    <div className="min-h-screen bg-gov-bg">
      {/* Gov Banner */}
      <GovHeader compact />
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gov-border bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[900px] items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center">
              <JanPathLogo className="h-9 w-9" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight text-gov-text">
                JanPath
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-gov-saffron">
                Citizen Portal
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gov-navy text-[10px] font-bold text-white">
                PS
              </div>
              <span className="text-sm text-gov-text-secondary">Priya Sharma</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[900px] px-6 py-6">
        {/* Page Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-gov-text">
              My Complaints
            </h2>
            <p className="mt-0.5 text-sm text-gov-text-muted">
              Track and manage your civic complaints
            </p>
          </div>
          <Link href="/citizen/submit">
            <Button size="lg" className="gap-2">
              <Plus className="h-4 w-4" />
              Submit New Complaint
            </Button>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
              Total
            </p>
            <p className="mt-1 text-2xl font-semibold text-gov-text">
              {complaints.length}
            </p>
          </div>
          <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
              Active
            </p>
            <p className="mt-1 text-2xl font-semibold text-gov-navy">
              {activeComplaints.length}
            </p>
          </div>
          <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
              Needs Action
            </p>
            <p className="mt-1 text-2xl font-semibold text-amber-400">
              {pendingVerification.length}
            </p>
          </div>
          <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
              Resolved
            </p>
            <p className="mt-1 text-2xl font-semibold text-emerald-600">
              {resolvedComplaints.length}
            </p>
          </div>
        </div>

        {/* Verification Pending Section */}
        {pendingVerification.length > 0 && (
          <div className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-amber-400">
                Action Required
              </h3>
              <Badge
                className="text-[10px]"
                style={{
                  backgroundColor: "rgba(245,158,11,0.15)",
                  color: "#f59e0b",
                  border: "none",
                }}
              >
                {pendingVerification.length}
              </Badge>
            </div>
            <div className="space-y-3">
              {pendingVerification.map((complaint) => (
                <ComplaintCard
                  key={complaint.id}
                  complaint={complaint}
                  showVerifyButton
                />
              ))}
            </div>
          </div>
        )}

        {/* Active Complaints */}
        {activeComplaints.length > 0 && (
          <div className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-gov-navy" />
              <h3 className="text-sm font-semibold text-gov-text">
                Active Complaints
              </h3>
              <Badge
                className="text-[10px]"
                style={{
                  backgroundColor: "rgba(59,130,246,0.15)",
                  color: "#3b82f6",
                  border: "none",
                }}
              >
                {activeComplaints.length}
              </Badge>
            </div>
            <div className="space-y-3">
              {activeComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
            </div>
          </div>
        )}

        {/* Resolved */}
        {resolvedComplaints.length > 0 && (
          <div className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-semibold text-gov-text">
                Resolved
              </h3>
              <Badge
                className="text-[10px]"
                style={{
                  backgroundColor: "rgba(16,185,129,0.15)",
                  color: "#10b981",
                  border: "none",
                }}
              >
                {resolvedComplaints.length}
              </Badge>
            </div>
            <div className="space-y-3">
              {resolvedComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {complaints.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-gov-border bg-gov-card shadow-sm py-20">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gov-card-alt">
              <FileText className="h-6 w-6 text-gov-text-muted" />
            </div>
            <h3 className="mt-4 text-base font-medium text-gov-text">
              No complaints yet
            </h3>
            <p className="mt-1 text-sm text-gov-text-muted">
              Submit your first civic complaint to get started
            </p>
            <Link href="/citizen/submit" className="mt-5">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Submit Complaint
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

function ComplaintCard({
  complaint,
  showVerifyButton,
}: {
  complaint: Complaint;
  showVerifyButton?: boolean;
}) {
  const categoryConfig = CATEGORY_CONFIG[complaint.category];
  const statusConfig = STATUS_CONFIG[complaint.status];
  const severityColor = SEVERITY_COLORS[complaint.severity];
  const overdue =
    isOverdue(complaint.slaDeadline) &&
    !["verified", "closed"].includes(complaint.status);

  return (
    <Link href={`/citizen/complaints/${complaint.id}`}>
      <div
        className={`group rounded-xl border bg-gov-card shadow-sm p-4 transition-all hover:border-gray-300 hover:bg-gray-50 ${
          showVerifyButton
            ? "border-amber-500/20"
            : "border-gov-border"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {/* Category Badge */}
              <Badge
                className="text-[10px] font-medium"
                style={{
                  backgroundColor: `${categoryConfig.color}15`,
                  color: categoryConfig.color,
                  border: "none",
                }}
              >
                {categoryConfig.label}
              </Badge>

              {/* Severity Badge */}
              <Badge
                className="text-[10px] font-medium uppercase"
                style={{
                  backgroundColor: severityColor.bg,
                  color: severityColor.text,
                  border: "none",
                }}
              >
                {complaint.severity}
              </Badge>

              {/* Status Badge */}
              <Badge
                className="text-[10px] font-medium"
                style={{
                  backgroundColor: statusConfig.bg,
                  color: statusConfig.color,
                  border: "none",
                }}
              >
                {statusConfig.label}
              </Badge>

              {/* Overdue indicator */}
              {overdue && (
                <Badge
                  className="text-[10px] font-medium"
                  style={{
                    backgroundColor: "rgba(239,68,68,0.12)",
                    color: "#ef4444",
                    border: "none",
                  }}
                >
                  Overdue
                </Badge>
              )}
            </div>

            <h4 className="text-sm font-medium text-gov-text group-hover:text-gov-navy transition-colors">
              {complaint.title}
            </h4>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gov-text-muted">
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {complaint.district}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDate(complaint.createdAt)}
              </span>
              <span>
                Tentative due date:{" "}
                <span className={overdue ? "text-red-600" : "text-gov-text-secondary"}>
                  {formatDateTime(complaint.slaDeadline)}
                </span>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {showVerifyButton && (
              <span className="hidden rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-600 sm:inline-flex">
                Verify Resolution
              </span>
            )}
            <ChevronRight className="h-4 w-4 text-gov-text-muted transition-colors group-hover:text-gov-text-secondary" />
          </div>
        </div>
      </div>
    </Link>
  );
}
