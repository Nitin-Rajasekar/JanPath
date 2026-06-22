"use client";

import Link from "next/link";
import { Cluster, CATEGORY_CONFIG } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import {
  Zap,
  Droplets,
  Construction,
  Trash2,
  Shield,
  Bus,
  Heart,
  Building2,
  TrendingUp,
  Clock,
  MapPin,
  Users,
  AlertTriangle,
  RotateCcw,
  School,
  Hospital,
  TrainFront,
  Gauge,
  Flame,
  Timer,
  Activity,
  ShieldAlert,
  Repeat,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Loader2,
} from "lucide-react";
import { useState } from "react";

const iconMap: Record<string, React.ElementType> = {
  Zap, Droplets, Construction, Trash2, Shield, Bus, Heart, Building2,
};

function ScoreBar({ score }: { score: number }) {
  const getColor = (s: number) => {
    if (s >= 80) return "#ef4444";
    if (s >= 60) return "#f59e0b";
    if (s >= 40) return "#3b82f6";
    return "#22c55e";
  };
  const color = getColor(score);

  return (
    <div className="flex items-center gap-3">
      <div className="text-3xl font-bold tracking-tight sm:text-4xl" style={{ color }}>
        {score}
      </div>
      <div className="flex-1">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-gov-text-muted">
            Citizen Impact Score
          </span>
          <span className="text-[10px] text-gov-text-muted">/100</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${score}%`, backgroundColor: color }}
          />
        </div>
      </div>
    </div>
  );
}

interface FactorRowProps {
  icon: React.ElementType;
  label: string;
  score: number;
  maxScore: number;
  color: string;
  detail?: string;
}

function FactorRow({ icon: Icon, label, score, maxScore, color, detail }: FactorRowProps) {
  const pct = Math.min(100, (score / maxScore) * 100);
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
        style={{ backgroundColor: `${color}15` }}
      >
        <Icon className="h-3 w-3" style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-gov-text-secondary truncate">{label}</span>
          <span className="ml-2 shrink-0 font-mono text-[11px] font-medium text-gov-text-secondary">
            +{score.toFixed(1)}
          </span>
        </div>
        <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: color }}
          />
        </div>
        {detail && (
          <p className="mt-0.5 text-[9px] text-gov-text-muted">{detail}</p>
        )}
      </div>
    </div>
  );
}

function ScoreBreakdown({ cluster }: { cluster: Cluster }) {
  const { breakdown } = cluster.impactScore;

  const baseFactors = [
    { icon: Users, label: "Citizens Affected", score: breakdown.affectedCitizens.score, maxScore: 15, color: "#8b5cf6", detail: `~${Number(breakdown.affectedCitizens.value).toLocaleString()} estimated` },
    { icon: Gauge, label: "Severity Level", score: breakdown.severity.score, maxScore: 15, color: breakdown.severity.value === "critical" ? "#ef4444" : breakdown.severity.value === "high" ? "#f97316" : "#f59e0b", detail: `${String(breakdown.severity.value).charAt(0).toUpperCase()}${String(breakdown.severity.value).slice(1)}` },
    { icon: BarChart3, label: "Cluster Size", score: breakdown.clusterSize.score, maxScore: 10, color: "#3b82f6", detail: `${breakdown.clusterSize.value} linked complaints` },
  ];

  const urgencyFactors = [
    { icon: TrendingUp, label: "Complaint Growth Rate", score: breakdown.growthRate.score, maxScore: 5, color: "#f59e0b", detail: `${breakdown.growthRate.value} new/day` },
    { icon: Timer, label: "Time Unresolved", score: breakdown.daysUnresolved.score, maxScore: 6, color: "#f97316", detail: `${breakdown.daysUnresolved.value} days` },
    { icon: ShieldAlert, label: "Deadline Breach", score: breakdown.slaBreach.score, maxScore: 4, color: "#ef4444", detail: Number(breakdown.slaBreach.value) > 1 ? `Overdue by ${Number(breakdown.slaBreach.value).toFixed(1)}x` : "On time" },
  ];

  const contextFactors = [
    ...(breakdown.essentialService.score > 0 ? [{ icon: Flame, label: "Essential Service", score: breakdown.essentialService.score, maxScore: 8, color: "#f59e0b", detail: "Electricity, Water, Healthcare, or Transport" }] : []),
    ...(breakdown.infrastructureProximity.score > 0 ? [{ icon: Hospital, label: "Near Critical Infrastructure", score: breakdown.infrastructureProximity.score, maxScore: 6, color: "#ec4899", detail: breakdown.infrastructureProximity.items.join(", ") }] : []),
    ...(breakdown.repeatPattern.score > 0 ? [{ icon: Repeat, label: "Repeat Occurrence", score: breakdown.repeatPattern.score, maxScore: 3, color: "#a855f7", detail: String(breakdown.repeatPattern.label) }] : []),
    ...(breakdown.deptRiskFactor.score > 0 ? [{ icon: Activity, label: "Department Risk", score: breakdown.deptRiskFactor.score, maxScore: 3, color: "#6366f1", detail: `Resolution rate: ${Math.round(Number(breakdown.deptRiskFactor.value) * 100)}%` }] : []),
  ];

  return (
    <div className="mt-4 rounded-lg border border-gov-border bg-gov-card-alt p-4">
      <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-gov-text-muted">
        Score Breakdown — Why This Ranks #{cluster.impactScore.total >= 80 ? "High" : cluster.impactScore.total >= 50 ? "Medium" : "Low"}
      </p>

      <div className="space-y-4">
        {/* Base Score */}
        <div>
          <div className="mb-2 flex items-center gap-1.5">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-[9px] font-semibold uppercase tracking-widest text-blue-600/60">Base Impact</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>
          <div className="space-y-2">
            {baseFactors.map((f, i) => (
              <FactorRow key={i} {...f} />
            ))}
          </div>
        </div>

        {/* Urgency */}
        <div>
          <div className="mb-2 flex items-center gap-1.5">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-[9px] font-semibold uppercase tracking-widest text-amber-600/60">Urgency Multiplier</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>
          <div className="space-y-2">
            {urgencyFactors.map((f, i) => (
              <FactorRow key={i} {...f} />
            ))}
          </div>
        </div>

        {/* Context */}
        {contextFactors.length > 0 && (
          <div>
            <div className="mb-2 flex items-center gap-1.5">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-[9px] font-semibold uppercase tracking-widest text-emerald-600/60">Context Signals</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>
            <div className="space-y-2">
              {contextFactors.map((f, i) => (
                <FactorRow key={i} {...f} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Infrastructure proximity tags */}
      {breakdown.infrastructureProximity.items.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {breakdown.infrastructureProximity.items.map((item, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-600"
            >
              {item.toLowerCase().includes("school") ? <School className="h-2.5 w-2.5" /> :
               item.toLowerCase().includes("hospital") || item.toLowerCase().includes("health") ? <Hospital className="h-2.5 w-2.5" /> :
               item.toLowerCase().includes("metro") || item.toLowerCase().includes("station") ? <TrainFront className="h-2.5 w-2.5" /> :
               <MapPin className="h-2.5 w-2.5" />}
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function RecommendationBox({ cluster }: { cluster: Cluster }) {
  const [aiRec, setAiRec] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  function fetchAiRecommendation() {
    setLoading(true);
    fetch("/api/ai/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: cluster.category, district: cluster.district }),
    })
      .then((r) => r.json())
      .then((d) => { if (d.recommendation) setAiRec(d.recommendation); })
      .catch(() => {})
      .finally(() => { setLoading(false); setFetched(true); });
  }

  if (!aiRec && !loading) {
    return (
      <button
        onClick={fetchAiRecommendation}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-gov-saffron/30 bg-gov-saffron-light px-3 py-2.5 text-xs font-medium text-gov-saffron transition-colors hover:bg-gov-saffron/10 sm:mt-4"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Get AI Recommendation
      </button>
    );
  }

  if (loading) {
    return (
      <div className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-gov-saffron/20 bg-gov-saffron-light px-3 py-3 sm:mt-4">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-gov-saffron" />
        <span className="text-xs text-gov-saffron">Generating recommendation...</span>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 sm:mt-4">
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-600">
        AI Recommended Action
      </p>
      <p className="text-xs leading-relaxed text-emerald-800 sm:text-[13px]">
        {aiRec}
      </p>
      <p className="mt-1.5 text-[10px] text-emerald-600/70 sm:text-[11px]">
        Est. {cluster.recommendation.estimatedResolutionDays}d ·{" "}
        {cluster.recommendation.resourceType}
      </p>
    </div>
  );
}

interface ClusterCardProps {
  cluster: Cluster;
  rank: number;
}

export function ClusterCard({ cluster, rank }: ClusterCardProps) {
  const [expanded, setExpanded] = useState(false);
  const config = CATEGORY_CONFIG[cluster.category];
  const CategoryIcon = iconMap[config.icon] || Zap;

  const severityColors: Record<string, string> = {
    critical: "bg-red-500/15 text-red-400 border-red-500/20",
    high: "bg-orange-500/15 text-orange-400 border-orange-500/20",
    medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
    low: "bg-green-500/15 text-green-400 border-green-500/20",
  };

  const daysOld = cluster.impactScore.breakdown.daysUnresolved.value as number;
  const isGrowing = cluster.timeline.currentRate > 3;
  const isSlaBreach = (cluster.impactScore.breakdown.slaBreach.value as number) > 1;
  const isRepeat = cluster.impactScore.breakdown.repeatPattern.value as boolean;

  return (
    <div
      className="group relative overflow-hidden rounded-xl border border-gov-border bg-gov-card shadow-sm transition-all duration-200 hover:border-gov-border hover:bg-gov-card-alt"
    >
      {rank <= 3 && (
        <div
          className="absolute left-0 top-0 h-full w-[3px]"
          style={{
            backgroundColor:
              rank === 1 ? "#ef4444" : rank === 2 ? "#f59e0b" : "#3b82f6",
          }}
        />
      )}

      <div className="p-4 sm:p-5">
        <div className="mb-3 flex items-start justify-between gap-2 sm:mb-4">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-gov-border bg-gov-card-alt sm:h-10 sm:w-10">
              <span className="text-xs font-bold text-gov-text-secondary sm:text-sm">#{rank}</span>
            </div>
            <div className="min-w-0">
              <Link href={`/clusters/${cluster.id}`} className="hover:underline">
                <h3 className="text-[14px] font-semibold leading-snug text-gov-text sm:text-[15px]">
                  {cluster.title}
                </h3>
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-medium sm:text-xs"
                  style={{ color: config.color }}
                >
                  <CategoryIcon className="h-3 w-3" />
                  {config.label}
                </span>
                <span className="text-gov-text-muted">·</span>
                <span className="flex items-center gap-1 text-[11px] text-gov-text-muted sm:text-xs">
                  <MapPin className="h-3 w-3" />
                  {cluster.district}
                </span>
              </div>
            </div>
          </div>

          <Badge
            variant="outline"
            className={`${severityColors[cluster.severity]} shrink-0 border text-[10px] font-semibold uppercase`}
          >
            {cluster.severity}
          </Badge>
        </div>

        <ScoreBar score={cluster.impactScore.total} />

        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-gov-text-secondary sm:mt-4 sm:gap-x-4 sm:gap-y-2 sm:text-xs">
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-gov-text-muted" />
            <span className="font-medium text-gov-text">
              {cluster.estimatedAffectedCitizens.toLocaleString()}
            </span>{" "}
            citizens
          </span>
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-gov-text-muted" />
            <span className="font-medium text-gov-text">
              {cluster.complaintCount}
            </span>{" "}
            complaints
          </span>
          {isGrowing && (
            <span className="flex items-center gap-1.5 text-amber-400">
              <TrendingUp className="h-3.5 w-3.5" />
              {cluster.timeline.currentRate}/day
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-gov-text-muted" />
            {daysOld}d old
          </span>
          {isRepeat && (
            <span className="flex items-center gap-1.5 text-purple-400">
              <RotateCcw className="h-3.5 w-3.5" />
              Repeat
            </span>
          )}
        </div>

        {isSlaBreach && (
          <div className="mt-3 flex items-center gap-1.5 rounded-md bg-red-50 px-2.5 py-1.5 text-[11px] text-red-400">
            <AlertTriangle className="h-3 w-3" />
            Overdue by{" "}
            {(cluster.impactScore.breakdown.slaBreach.value as number).toFixed(1)}x
          </div>
        )}

        {/* Score Breakdown — collapsible with preview */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex w-full items-center gap-3 rounded-lg border border-gov-border bg-gov-card-alt px-3 py-2 text-left transition-all hover:border-gov-border hover:bg-gray-100 sm:mt-4"
        >
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-500/10">
            <BarChart3 className="h-3 w-3 text-blue-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-gov-text-secondary">Score Breakdown</span>
              <span className="text-[10px] text-gov-text-muted">·</span>
              {!expanded && (
                <span className="flex items-center gap-1.5 text-[10px] text-gov-text-muted truncate">
                  {cluster.impactScore.breakdown.affectedCitizens.score > 0 && (
                    <span className="rounded bg-purple-50 px-1 py-0.5 text-purple-600">Citizens +{cluster.impactScore.breakdown.affectedCitizens.score.toFixed(0)}</span>
                  )}
                  {cluster.impactScore.breakdown.essentialService.score > 0 && (
                    <span className="rounded bg-amber-50 px-1 py-0.5 text-amber-600">Essential +{cluster.impactScore.breakdown.essentialService.score.toFixed(0)}</span>
                  )}
                  {cluster.impactScore.breakdown.slaBreach.score > 0 && (
                    <span className="rounded bg-red-50 px-1 py-0.5 text-red-600">Overdue +{cluster.impactScore.breakdown.slaBreach.score.toFixed(0)}</span>
                  )}
                </span>
              )}
            </div>
            {!expanded && (
              <p className="mt-0.5 text-[10px] text-gov-text-muted">
                {Object.values(cluster.impactScore.breakdown).filter((b) => typeof b === "object" && "score" in b && b.score > 0).length} factors contributing to this score
              </p>
            )}
          </div>
          <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-gov-text-muted transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
        </button>

        {expanded && <ScoreBreakdown cluster={cluster} />}

        <RecommendationBox cluster={cluster} />

        {cluster.resolution.progress > 0 && (
          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-gov-text-muted">Resolution Progress</span>
              <span className="font-medium text-gov-text-secondary">
                {cluster.resolution.resolvedCount}/{cluster.resolution.totalCount}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${cluster.resolution.progress}%` }}
              />
            </div>
          </div>
        )}

        <Link
          href={`/clusters/${cluster.id}`}
          className="mt-3 flex items-center justify-between rounded-lg border border-gov-border bg-gov-card-alt px-3 py-2 text-xs font-medium text-gov-text-secondary transition-colors hover:border-gray-300 hover:text-gov-text"
        >
          View all complaints in this cluster
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
