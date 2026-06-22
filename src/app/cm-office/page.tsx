"use client";

import { useState, useEffect } from "react";
import {
  getComplaints, getResolutions, getAuditLog, getDepartments,
  getUserById, Complaint, Resolution, AuditEntry,
  STATUS_CONFIG, getResolutionConfidenceLabel, subscribe,
} from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import {
  Shield, AlertTriangle, Eye, Clock, CheckCircle2,
  XCircle, TrendingDown, FileText, Users, ArrowRight,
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

export default function CMOfficeDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [resolutions, setResolutions] = useState<Resolution[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [activeTab, setActiveTab] = useState<"escalations" | "low_confidence" | "audit">("escalations");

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
    const deadline = new Date(c.slaDeadline).getTime();
    return deadline < Date.now();
  });

  const lowConfidence = resolutions.filter((r) => r.resolutionConfidence < 50 && r.citizenVerification.status === "pending");

  const disputedComplaints = complaints.filter((c) => c.status === "reopened");

  const stats = {
    totalOpen: complaints.filter((c) => !["verified", "closed"].includes(c.status)).length,
    slaBreach: escalated.length,
    disputed: disputedComplaints.length,
    lowConfidence: lowConfidence.length,
  };

  return (
    <div className="min-h-screen bg-gov-bg">
      {/* Gov Banner */}
      <GovHeader compact />
      <header className="sticky top-0 z-50 border-b border-gov-border bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center">
              <JanPathLogo className="h-9 w-9" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight text-gov-text">JanPath</h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-gov-saffron">CM Office Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-purple-200 bg-purple-50 text-purple-700">
              <Eye className="mr-1 h-3 w-3" /> CM Office
            </Badge>
            <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-purple-600 text-[11px] font-bold text-white">
              AJ
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold tracking-tight text-gov-text">Oversight & Escalations</h2>
          <p className="mt-0.5 text-sm text-gov-text-muted">Monitor escalations, review low-confidence resolutions, audit trail</p>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Total Open", value: stats.totalOpen, icon: FileText, color: "#1e3a5f" },
            { label: "Overdue", value: stats.slaBreach, icon: AlertTriangle, color: "#dc2626" },
            { label: "Disputed", value: stats.disputed, icon: XCircle, color: "#d97706" },
            { label: "Low Confidence", value: stats.lowConfidence, icon: TrendingDown, color: "#7c3aed" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-gov-border bg-gov-card p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${stat.color}12` }}>
                  <stat.icon className="h-4 w-4" style={{ color: stat.color }} />
                </div>
                <div>
                  <p className="text-xl font-bold text-gov-text">{stat.value}</p>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-gov-text-muted">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-4 flex gap-1 rounded-lg border border-gov-border bg-gov-card-alt p-1 w-fit">
          {([
            { key: "escalations" as const, label: "Overdue Escalations", count: escalated.length },
            { key: "low_confidence" as const, label: "Low Confidence", count: lowConfidence.length },
            { key: "audit" as const, label: "Audit Trail", count: null },
          ]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-gov-navy/10 text-gov-navy"
                  : "text-gov-text-muted hover:text-gov-text"
              }`}
            >
              {tab.label}
              {tab.count !== null && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  activeTab === tab.key ? "bg-gov-navy/15 text-gov-navy" : "bg-gray-100 text-gov-text-muted"
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Overdue Escalations Tab */}
        {activeTab === "escalations" && (
          <div className="space-y-3">
            {escalated.length === 0 ? (
              <div className="flex h-40 items-center justify-center rounded-xl border border-gov-border bg-gov-card shadow-sm">
                <div className="text-center">
                  <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-400" />
                  <p className="text-sm text-gov-text-muted">No overdue complaints</p>
                </div>
              </div>
            ) : (
              escalated.map((c) => {
                const hoursOverdue = Math.floor((Date.now() - new Date(c.slaDeadline).getTime()) / 3600000);
                const catConfig = CATEGORY_CONFIG[c.category];
                const citizen = getUserById(c.citizenId);
                return (
                  <div key={c.id} className="rounded-xl border border-red-200 bg-gov-card p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gov-text">{c.title}</h3>
                        <div className="mt-1 flex items-center gap-2 text-xs text-gov-text-muted">
                          <span style={{ color: catConfig.color }}>{catConfig.label}</span>
                          <span>·</span>
                          <span>{c.district}</span>
                          <span>·</span>
                          <span>by {citizen?.name || "Unknown"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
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
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-gov-text-muted">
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

        {/* Low Confidence Tab */}
        {activeTab === "low_confidence" && (
          <div className="space-y-3">
            {lowConfidence.length === 0 ? (
              <div className="flex h-40 items-center justify-center rounded-xl border border-gov-border bg-gov-card shadow-sm">
                <div className="text-center">
                  <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-400" />
                  <p className="text-sm text-gov-text-muted">No low-confidence resolutions requiring review</p>
                </div>
              </div>
            ) : (
              lowConfidence.map((r) => {
                const complaint = complaints.find((c) => c.id === r.complaintId);
                if (!complaint) return null;
                const officer = getUserById(r.officerId);
                const conf = getResolutionConfidenceLabel(r.resolutionConfidence);
                return (
                  <div key={r.id} className="rounded-xl border border-amber-200 bg-gov-card p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gov-text">{complaint.title}</h3>
                        <p className="mt-1 text-xs text-gov-text-muted">
                          Resolved by {officer?.name || "Unknown"} · Attempt #{r.attemptNumber}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold" style={{ color: conf.color }}>{r.resolutionConfidence}</span>
                        <Badge variant="outline" className="text-[10px]" style={{ color: conf.color, borderColor: `${conf.color}30` }}>
                          {conf.label} Confidence
                        </Badge>
                      </div>
                    </div>
                    <div className="mt-3 rounded-lg border border-gov-border bg-gov-card-alt p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-gov-text-muted mb-1">Resolution Description</p>
                      <p className="text-xs text-gov-text-secondary">{r.description}</p>
                    </div>
                    {r.proofUrls.length > 0 && (
                      <div className="mt-2 flex gap-2">
                        {r.proofUrls.map((url, i) => (
                          <span key={i} className="rounded-md bg-gray-100 px-2 py-1 text-[10px] text-gov-text-muted">
                            Proof {i + 1}: {url}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Audit Trail Tab */}
        {activeTab === "audit" && (
          <div className="rounded-xl border border-gov-border bg-gov-card p-5 shadow-sm">
            <div className="space-y-0">
              {auditLog.slice(0, 30).map((entry, i) => (
                <div key={entry.id} className="flex gap-4 py-3 border-b border-gov-border last:border-0">
                  <div className="flex flex-col items-center">
                    <div className="h-2 w-2 rounded-full bg-gov-navy mt-1.5" />
                    {i < auditLog.length - 1 && <div className="w-px flex-1 bg-gov-border mt-1" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gov-text">{entry.action}</span>
                      <Badge variant="outline" className="text-[9px] border-gov-border text-gov-text-muted">
                        {entry.userRole}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-gov-text-secondary truncate">{entry.details}</p>
                    <div className="mt-0.5 flex items-center gap-2 text-[10px] text-gov-text-muted">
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
          </div>
        )}
      </main>
    </div>
  );
}
