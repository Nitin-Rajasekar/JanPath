"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getComplaintById,
  getResolutionByComplaint,
  verifyCitizenResolution,
  STATUS_CONFIG,
  subscribe,
  type Complaint,
  type Resolution,
  type ComplaintStatus,
} from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Shield,
  ArrowLeft,
  MapPin,
  Clock,
  Calendar,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Image,
  User,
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

const STATUS_FLOW: ComplaintStatus[] = [
  "submitted",
  "acknowledged",
  "assigned",
  "in_progress",
  "resolved",
  "verification_pending",
  "verified",
  "closed",
];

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
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isOverdue(slaDeadline: string): boolean {
  return new Date(slaDeadline) < new Date();
}

export default function ComplaintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { currentUser } = useRole();
  const [complaint, setComplaint] = useState<Complaint | undefined>(undefined);
  const [resolutions, setResolutions] = useState<Resolution[]>([]);
  const [feedback, setFeedback] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    function load() {
      setComplaint(getComplaintById(id));
      setResolutions(getResolutionByComplaint(id));
      setLoading(false);
    }
    load();
    const unsub = subscribe(load);
    return unsub;
  }, [id]);

  function handleVerify(verified: boolean) {
    if (!complaint) return;
    if (!verified && !feedback.trim()) {
      setShowFeedback(true);
      return;
    }
    verifyCitizenResolution(
      complaint.id,
      currentUser?.id ?? "u-citizen-1",
      verified,
      verified ? "Confirmed fixed. Thank you." : feedback.trim()
    );
    router.push("/citizen");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gov-bg">
      <GovHeader compact />
        <Header />
        <main className="mx-auto max-w-[800px] px-6 py-20">
          <div className="flex items-center justify-center">
            <div className="text-sm text-gov-text-muted">Loading...</div>
          </div>
        </main>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen bg-gov-bg">
      <GovHeader compact />
        <Header />
        <main className="mx-auto max-w-[800px] px-6 py-20">
          <div className="flex flex-col items-center justify-center rounded-xl border border-gov-border bg-gov-card shadow-sm py-20">
            <FileText className="h-8 w-8 text-gov-text-muted" />
            <h3 className="mt-4 text-base font-medium text-gov-text">
              Complaint not found
            </h3>
            <p className="mt-1 text-sm text-gov-text-muted">
              The complaint you are looking for does not exist.
            </p>
            <Link href="/citizen" className="mt-5">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const categoryConfig = CATEGORY_CONFIG[complaint.category];
  const statusConfig = STATUS_CONFIG[complaint.status];
  const severityColor = SEVERITY_COLORS[complaint.severity];
  const overdue =
    isOverdue(complaint.slaDeadline) &&
    !["verified", "closed"].includes(complaint.status);
  const latestResolution =
    resolutions.length > 0 ? resolutions[resolutions.length - 1] : null;

  return (
    <div className="min-h-screen bg-gov-bg">
      <GovHeader compact />
      <Header />

      <main className="mx-auto max-w-[800px] px-6 py-6">
        {/* Back */}
        <Link
          href="/citizen"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-gov-text-muted transition-colors hover:text-gov-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Complaints
        </Link>

        {/* Verified Banner */}
        {complaint.status === "verified" && (
          <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-50 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-sm font-semibold text-emerald-600">
                  Resolution Verified
                </h4>
                <p className="mt-1 text-sm text-emerald-700/70">
                  You confirmed this issue has been resolved.
                </p>
                {latestResolution?.citizenVerification.feedback && (
                  <p className="mt-2 text-xs text-gov-text-secondary italic">
                    &quot;{latestResolution.citizenVerification.feedback}&quot;
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Reopened Banner */}
        {complaint.status === "reopened" && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <h4 className="text-sm font-semibold text-red-600">
                  Complaint Reopened
                </h4>
                <p className="mt-1 text-sm text-red-700/70">
                  You disputed the resolution. The complaint has been reopened
                  and reassigned for further action.
                </p>
                {latestResolution?.citizenVerification.feedback && (
                  <p className="mt-2 text-xs text-gov-text-secondary italic">
                    Your feedback: &quot;
                    {latestResolution.citizenVerification.feedback}&quot;
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Info Card */}
        <div className="mb-4 rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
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

          <h2 className="text-lg font-semibold text-gov-text">
            {complaint.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gov-text-secondary">
            {complaint.description}
          </p>

          {/* Metadata grid */}
          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gov-border pt-5 sm:grid-cols-3">
            <MetaItem
              icon={<MapPin className="h-3.5 w-3.5" />}
              label="District"
              value={complaint.district}
            />
            <MetaItem
              icon={<MapPin className="h-3.5 w-3.5" />}
              label="Ward"
              value={complaint.ward || "Not specified"}
            />
            <MetaItem
              icon={<MapPin className="h-3.5 w-3.5" />}
              label="Address"
              value={complaint.address || "Not specified"}
            />
            <MetaItem
              icon={<Calendar className="h-3.5 w-3.5" />}
              label="Submitted"
              value={formatDateTime(complaint.createdAt)}
            />
            <MetaItem
              icon={<Clock className="h-3.5 w-3.5" />}
              label="Tentative Due Date"
              value={formatDateTime(complaint.slaDeadline)}
              highlight={overdue ? "red" : undefined}
            />
            <MetaItem
              icon={<Clock className="h-3.5 w-3.5" />}
              label="Last Updated"
              value={formatDateTime(complaint.updatedAt)}
            />
          </div>

          {/* Location coordinates */}
          <div className="mt-4 flex items-center gap-4 rounded-lg border border-gov-border bg-gov-card-alt px-4 py-3">
            <div className="text-xs text-gov-text-muted">
              <span className="font-mono text-gov-text-secondary">
                {complaint.location.lat.toFixed(4)}
              </span>
              , {" "}
              <span className="font-mono text-gov-text-secondary">
                {complaint.location.lng.toFixed(4)}
              </span>
            </div>
          </div>

          {/* Evidence */}
          {complaint.evidenceUrls.length > 0 && (
            <div className="mt-4">
              <h4 className="mb-2 text-xs font-medium uppercase tracking-wider text-gov-text-muted">
                Evidence ({complaint.evidenceUrls.length})
              </h4>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {complaint.evidenceUrls.map((url, i) => {
                  const isImage = url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
                  return isImage ? (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="group overflow-hidden rounded-lg border border-gov-border">
                      <img src={url} alt={`Evidence ${i + 1}`} className="h-28 w-full object-cover transition-transform group-hover:scale-105 sm:h-32" />
                      <div className="px-2 py-1 text-[10px] text-gov-text-muted truncate">{url.split("/").pop()}</div>
                    </a>
                  ) : (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg border border-gov-border bg-gov-card-alt px-3 py-2">
                      <Image className="h-3.5 w-3.5 text-gov-text-muted" />
                      <span className="flex-1 truncate text-xs text-gov-text-secondary">{url.split("/").pop()}</span>
                      <ExternalLink className="h-3 w-3 text-gov-text-muted" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Status Timeline */}
        <div className="mb-4 rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
          <h3 className="mb-4 text-sm font-semibold text-gov-text">
            Status Timeline
          </h3>
          <StatusTimeline
            currentStatus={complaint.status}
            createdAt={complaint.createdAt}
            resolvedAt={complaint.resolvedAt}
          />
        </div>

        {/* Resolution Details + Verification Form */}
        {latestResolution && (
          <div
            className={`mb-4 rounded-xl border p-5 ${
              complaint.status === "verification_pending"
                ? "border-amber-500/20 bg-gov-card shadow-sm"
                : "border-gov-border bg-gov-card shadow-sm"
            }`}
          >
            <div className="mb-4 flex items-center gap-2">
              {complaint.status === "verification_pending" ? (
                <AlertTriangle className="h-4 w-4 text-amber-400" />
              ) : (
                <FileText className="h-4 w-4 text-gov-text-secondary" />
              )}
              <h3 className="text-sm font-semibold text-gov-text">
                Resolution Details
              </h3>
              <Badge
                className="text-[10px]"
                style={{
                  backgroundColor: "rgba(148,163,184,0.1)",
                  color: "#94a3b8",
                  border: "none",
                }}
              >
                Attempt #{latestResolution.attemptNumber}
              </Badge>
            </div>

            <div className="rounded-lg border border-gov-border bg-gov-card-alt p-4">
              <div className="mb-3 flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-gov-text-muted" />
                <span className="text-xs text-gov-text-muted">
                  Resolved by officer on{" "}
                  {formatDate(latestResolution.createdAt)}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-gov-text">
                {latestResolution.description}
              </p>

              {latestResolution.proofUrls.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-gov-text-muted">
                    Proof Submitted
                  </p>
                  <div className="space-y-1.5">
                    {latestResolution.proofUrls.map((url, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 rounded border border-gov-border bg-gov-card-alt px-3 py-1.5"
                      >
                        <Image className="h-3 w-3 text-gov-text-muted" />
                        <span className="flex-1 truncate text-xs text-gov-text-secondary">
                          {url}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Verification Form */}
            {complaint.status === "verification_pending" && (
              <div className="mt-5 border-t border-gov-border pt-5">
                <h4 className="mb-1 text-sm font-semibold text-gov-text">
                  Has this issue been resolved?
                </h4>
                <p className="mb-4 text-xs text-gov-text-muted">
                  Please verify whether the resolution addressed your complaint.
                  If not fixed, provide details so the team can re-attempt.
                </p>

                {showFeedback && (
                  <div className="mb-4">
                    <label className="mb-1.5 block text-xs font-medium text-gov-text-secondary">
                      What is still wrong?{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      rows={3}
                      placeholder="Describe what has not been resolved..."
                      className="w-full resize-none rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text placeholder-gray-400 outline-none transition-colors focus:border-red-500/40 focus:bg-white"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    onClick={() => handleVerify(true)}
                    size="lg"
                    className="gap-2 bg-emerald-600 text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm Fixed
                  </Button>
                  <Button
                    onClick={() => handleVerify(false)}
                    variant="destructive"
                    size="lg"
                    className="gap-2"
                  >
                    <XCircle className="h-4 w-4" />
                    Not Fixed
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-gov-border bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[800px] items-center justify-between px-6 py-3">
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
        <Link
          href="/citizen"
          className="text-sm text-gov-text-secondary transition-colors hover:text-gov-text"
        >
          Dashboard
        </Link>
      </div>
    </header>
  );
}

function MetaItem({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: "red";
}) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-1.5 text-gov-text-muted">
        {icon}
        <span className="text-[10px] font-medium uppercase tracking-wider">
          {label}
        </span>
      </div>
      <p
        className={`text-sm ${
          highlight === "red" ? "font-medium text-red-600" : "text-gov-text"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function StatusTimeline({
  currentStatus,
  createdAt,
  resolvedAt,
}: {
  currentStatus: ComplaintStatus;
  createdAt: string;
  resolvedAt: string | null;
}) {
  // Determine which steps to show based on status
  let steps: { status: ComplaintStatus; label: string }[];

  if (currentStatus === "reopened") {
    steps = [
      { status: "submitted", label: "Submitted" },
      { status: "assigned", label: "Assigned" },
      { status: "in_progress", label: "In Progress" },
      { status: "verification_pending", label: "Resolution Submitted" },
      { status: "reopened", label: "Reopened" },
    ];
  } else {
    steps = [
      { status: "submitted", label: "Submitted" },
      { status: "acknowledged", label: "Acknowledged" },
      { status: "assigned", label: "Assigned" },
      { status: "in_progress", label: "In Progress" },
      { status: "verification_pending", label: "Resolution Submitted" },
      { status: "verified", label: "Verified" },
    ];
  }

  const currentIndex = STATUS_FLOW.indexOf(currentStatus);

  function getStepState(stepStatus: ComplaintStatus): "done" | "current" | "pending" {
    if (stepStatus === "reopened") {
      return currentStatus === "reopened" ? "current" : "pending";
    }
    const stepIndex = STATUS_FLOW.indexOf(stepStatus);
    if (stepIndex < currentIndex) return "done";
    if (stepIndex === currentIndex) return "current";
    return "pending";
  }

  return (
    <div className="space-y-0">
      {steps.map((step, i) => {
        const state = getStepState(step.status);
        return (
          <div key={step.status} className="flex gap-3">
            {/* Connector line + dot */}
            <div className="flex flex-col items-center">
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  state === "done"
                    ? "bg-emerald-50"
                    : state === "current"
                    ? step.status === "reopened"
                      ? "bg-red-50 ring-2 ring-red-500/30"
                      : "bg-gov-navy/10 ring-2 ring-gov-navy/30"
                    : "bg-gray-50"
                }`}
              >
                {state === "done" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : state === "current" ? (
                  <div
                    className={`h-2 w-2 rounded-full ${
                      step.status === "reopened"
                        ? "bg-red-600"
                        : "bg-gov-navy"
                    }`}
                  />
                ) : (
                  <div className="h-2 w-2 rounded-full bg-gray-300" />
                )}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`w-px flex-1 ${
                    state === "done" ? "bg-emerald-500/30" : "bg-gray-200"
                  }`}
                  style={{ minHeight: 24 }}
                />
              )}
            </div>

            {/* Label */}
            <div className="pb-4">
              <p
                className={`text-sm ${
                  state === "done"
                    ? "text-gov-text-secondary"
                    : state === "current"
                    ? step.status === "reopened"
                      ? "font-medium text-red-600"
                      : "font-medium text-gov-text"
                    : "text-gov-text-muted"
                }`}
              >
                {step.label}
              </p>
              {state === "current" && step.status === "submitted" && (
                <p className="text-[11px] text-gov-text-muted">
                  {formatDate(createdAt)}
                </p>
              )}
              {state === "done" && step.status === "submitted" && (
                <p className="text-[11px] text-gov-text-muted">
                  {formatDate(createdAt)}
                </p>
              )}
              {state === "current" &&
                step.status === "verification_pending" &&
                resolvedAt && (
                  <p className="text-[11px] text-gov-text-muted">
                    {formatDate(resolvedAt)}
                  </p>
                )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
