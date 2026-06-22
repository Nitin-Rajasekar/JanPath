"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { CATEGORY_CONFIG, type Cluster } from "@/lib/mock-data";
import {
  getUserById, getResolutionByComplaint,
  getResolutionConfidenceLabel, STATUS_CONFIG,
  type Complaint,
} from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, MapPin, Clock, Users, AlertTriangle, TrendingUp,
  Calendar, User, ImageIcon, FileText, CheckCircle2, XCircle,
  RotateCcw, Shield, ChevronRight,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return `${Math.floor(diff / 60000)}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

const severityColors: Record<string, string> = {
  critical: "border-red-200 bg-red-50 text-red-700",
  high: "border-orange-200 bg-orange-50 text-orange-700",
  medium: "border-amber-200 bg-amber-50 text-amber-700",
  low: "border-green-200 bg-green-50 text-green-700",
};

export default function ClusterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [cluster, setCluster] = useState<Cluster | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState("");
  const [aiRecommendation, setAiRecommendation] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/clusters").then((r) => r.json()),
      fetch("/api/complaints").then((r) => r.json()),
    ]).then(([clusters, allComplaints]) => {
      const found = (clusters as Cluster[]).find((c) => c.id === id) || null;
      setCluster(found);
      if (found) {
        const mapped = (allComplaints as Record<string, unknown>[]).map((c) => ({
          id: (c.complaintId || c._id) as string,
          citizenId: c.citizenId as string,
          title: c.title as string,
          description: c.description as string,
          category: c.category as string,
          severity: c.severity as string,
          location: c.location as { lat: number; lng: number },
          district: c.district as string,
          ward: (c.ward || "") as string,
          address: (c.address || "") as string,
          evidenceUrls: (c.evidenceUrls || []) as string[],
          status: c.status as string,
          assignedDepartment: c.assignedDepartment as string | null,
          assignedOfficer: c.assignedOfficer as string | null,
          clusterId: c.clusterId as string | null,
          slaDeadline: (c.slaDeadline || "") as string,
          source: (c.source || "portal") as string,
          resolutionAttempts: (c.resolutionAttempts || 0) as number,
          createdAt: (c.createdAt || "") as string,
          updatedAt: (c.updatedAt || "") as string,
          resolvedAt: c.resolvedAt as string | null,
        })) as Complaint[];
        setComplaints(mapped.filter((c) => c.category === found.category && c.district === found.district));
      }
      setLoading(false);
      if (found) {
        fetch("/api/ai/summarize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: found.category, district: found.district }),
        }).then((r) => r.json()).then((d) => {
          if (d.summary) setAiSummary(d.summary);
          if (d.recommendation) setAiRecommendation(d.recommendation);
        }).catch(() => {});
      }
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gov-bg">
        <GovHeader compact />
        <div className="flex h-[60vh] items-center justify-center">
          <p className="text-sm text-gov-text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  if (!cluster) {
    return (
      <div className="min-h-screen bg-gov-bg">
        <GovHeader compact />
        <div className="flex h-[60vh] items-center justify-center">
          <div className="text-center">
            <FileText className="mx-auto mb-3 h-10 w-10 text-gov-text-muted" />
            <p className="text-sm text-gov-text-muted">Cluster not found</p>
            <Link href="/" className="mt-3 inline-block text-sm text-gov-navy hover:underline">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const catConfig = CATEGORY_CONFIG[cluster.category];
  const { breakdown } = cluster.impactScore;

  const getScoreColor = (s: number) => {
    if (s >= 80) return "#ef4444";
    if (s >= 60) return "#f59e0b";
    if (s >= 40) return "#3b82f6";
    return "#22c55e";
  };

  return (
    <div className="min-h-screen bg-gov-bg">
      <GovHeader compact />

      <header className="sticky top-0 z-50 border-b border-gov-border bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1000px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center">
              <JanPathLogo className="h-9 w-9" />
            </div>
            <div>
              <h1 className="text-[14px] font-semibold tracking-tight text-gov-text sm:text-[15px]">JanPath</h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-gov-saffron">Cluster Detail</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1000px] px-4 py-4 sm:px-6 sm:py-6">
        <button onClick={() => window.history.back()} className="mb-4 inline-flex items-center gap-1.5 text-xs text-gov-text-muted hover:text-gov-text transition-colors">
          <ArrowLeft className="h-3 w-3" /> Back
        </button>

        {/* Cluster Header Card */}
        <div className="mb-6 rounded-xl border border-gov-border bg-gov-card p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gov-text sm:text-xl">{cluster.title}</h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium" style={{ color: catConfig.color }}>{catConfig.label}</span>
                <span className="text-gov-text-muted">·</span>
                <span className="flex items-center gap-1 text-gov-text-muted">
                  <MapPin className="h-3 w-3" />{cluster.district}, {cluster.ward}
                </span>
              </div>
            </div>
            <Badge variant="outline" className={`${severityColors[cluster.severity]} shrink-0 text-[10px] font-semibold uppercase`}>
              {cluster.severity}
            </Badge>
          </div>

          {/* Score + Stats Row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold" style={{ color: getScoreColor(cluster.impactScore.total) }}>
                {cluster.impactScore.total}
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-gov-text-muted">Impact Score</p>
                <div className="mt-1 h-2 w-24 overflow-hidden rounded-full bg-gray-200">
                  <div className="h-full rounded-full" style={{ width: `${cluster.impactScore.total}%`, backgroundColor: getScoreColor(cluster.impactScore.total) }} />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-gov-text-secondary">
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-gov-text-muted" />
                <strong>{cluster.estimatedAffectedCitizens.toLocaleString()}</strong> citizens
              </span>
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-gov-text-muted" />
                <strong>{cluster.complaintCount}</strong> complaints
              </span>
              {cluster.timeline.currentRate > 3 && (
                <span className="flex items-center gap-1.5 text-amber-600">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {cluster.timeline.currentRate}/day
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-gov-text-muted" />
                {breakdown.daysUnresolved.value as number}d old
              </span>
              {breakdown.repeatPattern.value && (
                <span className="flex items-center gap-1.5 text-purple-600">
                  <RotateCcw className="h-3.5 w-3.5" /> Repeat
                </span>
              )}
            </div>
          </div>

          {/* Recommended Action */}
          {aiRecommendation ? (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-600">AI Recommended Action</p>
              <p className="text-sm text-emerald-800">{aiRecommendation}</p>
              <p className="mt-1 text-[11px] text-emerald-600/70">
                Est. {cluster.recommendation.estimatedResolutionDays}d · {cluster.recommendation.resourceType}
              </p>
            </div>
          ) : (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-gov-saffron/20 bg-gov-saffron-light px-3 py-3">
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gov-saffron/30 border-t-gov-saffron" />
              <span className="text-xs text-gov-saffron">Generating AI recommendation...</span>
            </div>
          )}

          {/* AI Summary */}
          {aiSummary && (
            <div className="mt-4 rounded-lg border border-gov-saffron/20 bg-gov-saffron-light p-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-gov-saffron">AI Summary</p>
              <p className="text-sm text-gov-text-secondary leading-relaxed">{aiSummary}</p>
            </div>
          )}

          {/* Resolution Progress */}
          {cluster.resolution.progress > 0 && (
            <div className="mt-4">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="text-gov-text-muted">Resolution Progress</span>
                <span className="font-medium text-gov-text-secondary">
                  {cluster.resolution.resolvedCount}/{cluster.resolution.totalCount}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${cluster.resolution.progress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Individual Complaints */}
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gov-text">
            Complaints in this Cluster ({complaints.length})
          </h3>
          <p className="text-[11px] text-gov-text-muted">Individual citizen reports grouped into this issue</p>
        </div>

        {complaints.length === 0 ? (
          <div className="rounded-xl border border-gov-border bg-gov-card p-8 text-center shadow-sm">
            <p className="text-sm text-gov-text-muted">No complaints linked to this cluster yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {complaints.map((complaint) => {
              const citizen = getUserById(complaint.citizenId);
              const officer = complaint.assignedOfficer ? getUserById(complaint.assignedOfficer) : null;
              const statusConfig = STATUS_CONFIG[complaint.status];
              const resolutions = getResolutionByComplaint(complaint.id);
              const latestRes = resolutions.length > 0 ? resolutions[resolutions.length - 1] : null;
              const isOverdue = new Date(complaint.slaDeadline) < new Date() && !["verified", "closed"].includes(complaint.status);

              return (
                <div key={complaint.id} className="rounded-xl border border-gov-border bg-gov-card shadow-sm overflow-hidden">
                  <div className="p-4 sm:p-5">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <h4 className="text-sm font-medium text-gov-text">{complaint.title}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-gov-text-muted">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {citizen?.name || "Unknown"}
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {complaint.address || complaint.district}
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {getTimeAgo(complaint.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Badge variant="outline" className="border-0 text-[10px]" style={{ color: statusConfig.color, backgroundColor: statusConfig.bg }}>
                          {statusConfig.label}
                        </Badge>
                        {isOverdue && (
                          <Badge variant="outline" className="border-red-200 bg-red-50 text-[10px] text-red-600">
                            Overdue
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs leading-relaxed text-gov-text-secondary mb-3">{complaint.description}</p>

                    {/* Evidence */}
                    {complaint.evidenceUrls.length > 0 && (
                      <div className="mb-3">
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-gov-text-muted">
                          Evidence ({complaint.evidenceUrls.length})
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {complaint.evidenceUrls.map((url, i) => {
                            const isImage = url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
                            return isImage ? (
                              <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded-md border border-gov-border">
                                <img src={url} alt={`Evidence ${i + 1}`} className="h-20 w-full object-cover" />
                              </a>
                            ) : (
                              <div key={i} className="flex items-center gap-1.5 rounded-md border border-gov-border bg-gov-card-alt px-2.5 py-1.5 text-[11px] text-gov-text-secondary">
                                <ImageIcon className="h-3 w-3 text-gov-text-muted" />
                                {url.split("/").pop()}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Meta Row */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gov-text-muted">
                      <span>Assigned: <strong className="text-gov-text-secondary">{officer?.name || "Pending"}</strong></span>
                      <span>Severity: <strong className="text-gov-text-secondary">{complaint.severity}</strong></span>
                      <span>Filed: <strong className="text-gov-text-secondary">{formatDate(complaint.createdAt)}</strong></span>
                      <span className="font-mono">{complaint.id}</span>
                    </div>
                  </div>

                  {/* Resolution Section */}
                  {latestRes && (
                    <div className="border-t border-gov-border bg-gov-card-alt px-4 py-3 sm:px-5">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-gov-text-muted">
                          Resolution (Attempt #{latestRes.attemptNumber})
                        </p>
                        <div className="flex items-center gap-2">
                          {latestRes.citizenVerification.status === "verified" && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          )}
                          {latestRes.citizenVerification.status === "disputed" && (
                            <XCircle className="h-3.5 w-3.5 text-red-500" />
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-gov-text-secondary">{latestRes.description}</p>
                      {latestRes.proofUrls.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {latestRes.proofUrls.map((url, i) => (
                            <span key={i} className="rounded bg-gray-100 px-2 py-0.5 text-[10px] text-gov-text-muted">
                              <ImageIcon className="mr-1 inline h-2.5 w-2.5" />Proof {i + 1}
                            </span>
                          ))}
                        </div>
                      )}
                      {latestRes.citizenVerification.feedback && (
                        <div className="mt-2 rounded-md bg-gov-card border border-gov-border px-3 py-2">
                          <p className="text-[10px] text-gov-text-muted mb-0.5">Citizen Feedback:</p>
                          <p className="text-xs text-gov-text-secondary italic">&ldquo;{latestRes.citizenVerification.feedback}&rdquo;</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
