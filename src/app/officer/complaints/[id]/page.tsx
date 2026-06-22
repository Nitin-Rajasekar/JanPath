"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  getComplaintById,
  getUserById,
  getDepartmentById,
  getAuditForEntity,
  getResolutionByComplaint,
  updateComplaintStatus,
  getResolutionConfidenceLabel,
  subscribe,
  Complaint,
  Resolution,
  AuditEntry,
  STATUS_CONFIG,
} from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";
import {
  Shield,
  ArrowLeft,
  Clock,
  MapPin,
  User,
  CalendarDays,
  FileText,
  Image,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  MessageSquare,
  Zap,
  Droplets,
  Construction,
  Trash2,
  ShieldIcon,
  Bus,
  Heart,
  Building2,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Zap: <Zap className="h-3.5 w-3.5" />,
  Droplets: <Droplets className="h-3.5 w-3.5" />,
  Construction: <Construction className="h-3.5 w-3.5" />,
  Trash2: <Trash2 className="h-3.5 w-3.5" />,
  Shield: <ShieldIcon className="h-3.5 w-3.5" />,
  Bus: <Bus className="h-3.5 w-3.5" />,
  Heart: <Heart className="h-3.5 w-3.5" />,
  Building2: <Building2 className="h-3.5 w-3.5" />,
};

const SEVERITY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  low: { label: "Low", color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
  medium: { label: "Medium", color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
  high: { label: "High", color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
  critical: { label: "Critical", color: "#dc2626", bg: "rgba(220,38,38,0.15)" },
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getSlaInfo(slaDeadline: string): { text: string; color: string } {
  const now = new Date();
  const deadline = new Date(slaDeadline);
  const diffMs = deadline.getTime() - now.getTime();

  if (diffMs < 0) {
    const hoursOverdue = Math.abs(diffMs) / (1000 * 60 * 60);
    if (hoursOverdue < 1) {
      return { text: `${Math.ceil(Math.abs(diffMs) / (1000 * 60))}m overdue`, color: "#ef4444" };
    }
    return { text: `${Math.ceil(hoursOverdue)}h overdue`, color: "#ef4444" };
  }

  const hoursRemaining = diffMs / (1000 * 60 * 60);
  if (hoursRemaining < 1) {
    return { text: `${Math.ceil(diffMs / (1000 * 60))}m left`, color: "#f59e0b" };
  }
  if (hoursRemaining < 6) {
    return { text: `${Math.ceil(hoursRemaining)}h left`, color: "#f59e0b" };
  }
  if (hoursRemaining < 24) {
    return { text: `${Math.ceil(hoursRemaining)}h left`, color: "#22c55e" };
  }
  return { text: `${Math.ceil(hoursRemaining / 24)}d left`, color: "#22c55e" };
}

const VERIFICATION_STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: "Pending", color: "#a78bfa", icon: <Clock className="h-3.5 w-3.5" /> },
  verified: { label: "Verified", color: "#22c55e", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  disputed: { label: "Disputed", color: "#ef4444", icon: <XCircle className="h-3.5 w-3.5" /> },
  auto_verified: { label: "Auto-Verified", color: "#60a5fa", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
};

export default function ComplaintDetailPage() {
  const params = useParams();
  const complaintId = params.id as string;
  const { currentUser } = useRole();
  const officerId = currentUser?.id ?? "u-off-elec-1";

  const [complaint, setComplaint] = useState<Complaint | undefined>();
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [resolutions, setResolutions] = useState<Resolution[]>([]);
  const [, setTick] = useState(0);

  const officer = getUserById(officerId);

  const loadData = useCallback(() => {
    setComplaint(getComplaintById(complaintId));
    setAuditLog(getAuditForEntity(complaintId));
    setResolutions(getResolutionByComplaint(complaintId));
  }, [complaintId]);

  useEffect(() => {
    loadData();
    const unsub = subscribe(() => {
      loadData();
      setTick((t) => t + 1);
    });
    return unsub;
  }, [loadData]);

  if (!complaint) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gov-bg">
        <div className="text-center">
          <p className="text-sm text-gov-text-secondary">Complaint not found</p>
          <Link href="/officer" className="mt-3 inline-block text-sm text-gov-navy hover:text-gov-navy">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const cat = CATEGORY_CONFIG[complaint.category];
  const sev = SEVERITY_CONFIG[complaint.severity];
  const status = STATUS_CONFIG[complaint.status];
  const sla = getSlaInfo(complaint.slaDeadline);
  const citizen = getUserById(complaint.citizenId);
  const dept = complaint.assignedDepartment ? getDepartmentById(complaint.assignedDepartment) : null;

  function handleAcknowledge() {
    updateComplaintStatus(complaintId, "acknowledged", officerId);
  }

  function handleStartWork() {
    updateComplaintStatus(complaintId, "in_progress", officerId);
  }

  return (
    <div className="min-h-screen bg-gov-bg">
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
              </div>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-[11px] font-bold text-white">
              {officer?.avatar || "VS"}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        {/* Back */}
        <Link
          href="/officer"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-gov-text-muted transition-colors hover:text-gov-text"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {/* Complaint Header */}
        <div className="mb-6 rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
                >
                  {CATEGORY_ICONS[cat.icon]}
                  {cat.label}
                </span>
                <span
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{ backgroundColor: sev.bg, color: sev.color }}
                >
                  {sev.label}
                </span>
                <span
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
                  style={{ backgroundColor: status.bg, color: status.color }}
                >
                  {status.label}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-gov-text">{complaint.title}</h2>
              <p className="mt-0.5 text-xs text-gov-text-muted">ID: {complaint.id}</p>
            </div>
            <div
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium"
              style={{ backgroundColor: `${sla.color}15`, color: sla.color }}
            >
              <Clock className="h-3.5 w-3.5" />
              Deadline: {sla.text}
            </div>
          </div>

          <p className="mb-4 text-[13px] leading-relaxed text-gov-text-secondary">
            {complaint.description}
          </p>

          <div className="grid grid-cols-1 gap-3 border-t border-gov-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem icon={<MapPin className="h-3.5 w-3.5" />} label="Location" value={`${complaint.district}, ${complaint.ward}`} />
            <InfoItem icon={<MapPin className="h-3.5 w-3.5" />} label="Address" value={complaint.address} />
            <InfoItem icon={<User className="h-3.5 w-3.5" />} label="Citizen" value={citizen?.name || "Unknown"} />
            <InfoItem icon={<CalendarDays className="h-3.5 w-3.5" />} label="Submitted" value={formatDate(complaint.createdAt)} />
            <InfoItem icon={<CalendarDays className="h-3.5 w-3.5" />} label="Last Updated" value={formatDate(complaint.updatedAt)} />
            <InfoItem icon={<FileText className="h-3.5 w-3.5" />} label="Department" value={dept?.name || "Unassigned"} />
            <InfoItem icon={<FileText className="h-3.5 w-3.5" />} label="Source" value={complaint.source} />
            <InfoItem icon={<FileText className="h-3.5 w-3.5" />} label="Resolution Attempts" value={String(complaint.resolutionAttempts)} />
            {complaint.resolvedAt && (
              <InfoItem icon={<CheckCircle2 className="h-3.5 w-3.5" />} label="Resolved At" value={formatDate(complaint.resolvedAt)} />
            )}
          </div>

          {/* Actions */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gov-border pt-4">
            {complaint.status === "assigned" && (
              <>
                <Button
                  size="sm"
                  className="bg-gov-navy/10 text-gov-navy hover:bg-gov-navy/15 border-gov-navy/20"
                  onClick={handleAcknowledge}
                >
                  Acknowledge
                </Button>
                <Button
                  size="sm"
                  className="bg-amber-50 text-amber-600 hover:bg-amber-100 border-amber-200"
                  onClick={handleStartWork}
                >
                  Start Work
                </Button>
              </>
            )}

            {complaint.status === "acknowledged" && (
              <Button
                size="sm"
                className="bg-amber-50 text-amber-600 hover:bg-amber-100 border-amber-200"
                onClick={handleStartWork}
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
                onClick={handleStartWork}
              >
                Start Work
              </Button>
            )}

            {complaint.status === "verification_pending" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1.5 text-[12px] font-medium text-purple-600">
                <Clock className="h-3.5 w-3.5" />
                Awaiting Citizen Verification
              </span>
            )}

            {complaint.status === "verified" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[12px] font-medium text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Evidence */}
            {complaint.evidenceUrls.length > 0 && (
              <section className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gov-text">
                  <Image className="h-4 w-4 text-gov-text-muted" />
                  Citizen Evidence
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {complaint.evidenceUrls.map((url, i) => {
                    const isImage = url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
                    return (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/img relative overflow-hidden rounded-lg border border-gov-border"
                      >
                        {isImage ? (
                          <img src={url} alt={`Evidence ${i + 1}`} className="h-28 w-full object-cover transition-transform group-hover/img:scale-105" />
                        ) : (
                          <div className="flex h-28 items-center justify-center bg-gov-card-alt">
                            <Image className="h-6 w-6 text-gov-text-muted" />
                          </div>
                        )}
                        <div className="px-2 py-1 text-[10px] text-gov-text-muted truncate">{url.split("/").pop()}</div>
                      </a>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Resolution History */}
            {resolutions.length > 0 && (
              <section className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gov-text">
                  <FileText className="h-4 w-4 text-gov-text-muted" />
                  Resolution History
                  <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] text-gov-text-muted">
                    {resolutions.length}
                  </span>
                </h3>
                <div className="space-y-4">
                  {resolutions.map((res) => {
                    const confidence = getResolutionConfidenceLabel(res.resolutionConfidence);
                    const verification = VERIFICATION_STATUS_CONFIG[res.citizenVerification.status];
                    const resOfficer = getUserById(res.officerId);

                    return (
                      <div
                        key={res.id}
                        className="rounded-lg border border-gov-border bg-gov-card-alt p-4"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-[11px] font-medium text-gov-text-muted">
                            Attempt #{res.attemptNumber} by {resOfficer?.name || "Officer"}
                          </span>
                          <span className="text-[11px] text-gov-text-muted">
                            {formatDate(res.createdAt)}
                          </span>
                        </div>

                        <p className="mb-3 text-[13px] leading-relaxed text-gov-text-secondary">
                          {res.description}
                        </p>

                        {/* Proof URLs */}
                        {res.proofUrls.length > 0 && (
                          <div className="mb-3">
                            <p className="mb-1 text-[11px] font-medium text-gov-text-muted">Proof:</p>
                            <div className="flex flex-wrap gap-1">
                              {res.proofUrls.map((url, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1 rounded bg-gray-50 px-2 py-0.5 text-[11px] text-gov-text-muted"
                                >
                                  <Image className="h-3 w-3" />
                                  {url.split("/").pop()}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Verification Status */}
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-gov-text-muted">Verification:</span>
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                              style={{
                                backgroundColor: `${verification.color}15`,
                                color: verification.color,
                              }}
                            >
                              {verification.icon}
                              {verification.label}
                            </span>
                          </div>
                        </div>

                        {/* Citizen Feedback */}
                        {res.citizenVerification.feedback && (
                          <div className="mt-3 rounded-lg border border-gov-border bg-gov-card-alt p-3">
                            <div className="mb-1 flex items-center gap-1.5">
                              <MessageSquare className="h-3 w-3 text-gov-text-muted" />
                              <span className="text-[11px] font-medium text-gov-text-muted">Citizen Feedback</span>
                            </div>
                            <p className="text-[12px] italic text-gov-text-secondary">
                              &ldquo;{res.citizenVerification.feedback}&rdquo;
                            </p>
                            {res.citizenVerification.verifiedAt && (
                              <p className="mt-1 text-[10px] text-gov-text-muted">
                                {formatDate(res.citizenVerification.verifiedAt)}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Audit Timeline */}
          <div>
            <section className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gov-text">
                <Clock className="h-4 w-4 text-gov-text-muted" />
                Status Timeline
              </h3>

              {auditLog.length === 0 ? (
                <p className="text-[13px] text-gov-text-muted">No audit entries yet.</p>
              ) : (
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-[11px] top-2 bottom-2 w-px bg-gov-border" />

                  <div className="space-y-4">
                    {auditLog.map((entry, i) => {
                      const isFirst = i === 0;
                      return (
                        <div key={entry.id} className="relative flex gap-3 pl-0">
                          {/* Dot */}
                          <div
                            className={`relative z-10 mt-1.5 h-[9px] w-[9px] flex-shrink-0 rounded-full border-2 ${
                              isFirst
                                ? "border-gov-navy bg-gov-navy"
                                : "border-gray-300 bg-white"
                            }`}
                            style={{ marginLeft: "3px" }}
                          />

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span className="text-[12px] font-medium text-gov-text">
                                {entry.action}
                              </span>
                              <span className="text-[10px] text-gov-text-muted">
                                by {entry.userName}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-gov-text-muted">
                              {entry.details}
                            </p>
                            <p className="mt-0.5 text-[10px] text-gov-text-muted">
                              {formatDate(entry.timestamp)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-gov-text-muted">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-wider text-gov-text-muted">{label}</p>
        <p className="truncate text-[13px] text-gov-text-secondary">{value}</p>
      </div>
    </div>
  );
}
