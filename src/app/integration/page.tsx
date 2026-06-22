"use client";

import { useState } from "react";
import {
  Shield,
  Wifi,
  WifiOff,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Server,
  Database,
  ArrowRight,
  AlertTriangle,
  Globe,
  Clock,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type IntegrationMode = "api" | "manual";

interface ApiEndpoint {
  name: string;
  path: string;
  status: "connected" | "mocked" | "offline";
  latency: string;
  lastSync: string;
}

const endpoints: ApiEndpoint[] = [
  { name: "MCD311 Complaints Feed", path: "/api/v1/mcd311/complaints", status: "mocked", latency: "45ms", lastSync: "2 min ago" },
  { name: "Department Registry", path: "/api/v1/mcd311/departments", status: "mocked", latency: "12ms", lastSync: "5 min ago" },
  { name: "Complaint Status Sync", path: "/api/v1/mcd311/status", status: "mocked", latency: "28ms", lastSync: "2 min ago" },
  { name: "Officer Directory", path: "/api/v1/mcd311/officers", status: "mocked", latency: "15ms", lastSync: "10 min ago" },
  { name: "Ward Boundary Data", path: "/api/v1/mcd311/wards", status: "mocked", latency: "120ms", lastSync: "1 hr ago" },
  { name: "Deadline Configuration", path: "/api/v1/mcd311/sla-config", status: "offline", latency: "—", lastSync: "Never" },
];

const mockResponses = [
  {
    endpoint: "GET /api/v1/mcd311/complaints?district=Northwest&limit=5",
    response: `{
  "status": "success",
  "source": "mock_adapter",
  "data": [
    {
      "mcd_id": "MCD-2026-NW-14523",
      "category": "electricity",
      "severity": "critical",
      "description": "Transformer failure in Sector 7",
      "location": { "lat": 28.7158, "lng": 77.1134 },
      "district": "Northwest",
      "filed_at": "2026-06-14T08:30:00Z",
      "status": "pending"
    }
  ],
  "meta": { "total": 73, "page": 1 }
}`,
  },
  {
    endpoint: "GET /api/v1/mcd311/departments",
    response: `{
  "status": "success",
  "source": "mock_adapter",
  "departments": [
    { "code": "ELEC", "name": "BSES/Tata Power", "active": true },
    { "code": "WATER", "name": "Delhi Jal Board", "active": true },
    { "code": "ROADS", "name": "PWD Delhi", "active": true },
    { "code": "SANIT", "name": "MCD Sanitation", "active": true }
  ]
}`,
  },
];

export default function IntegrationPage() {
  const [mode, setMode] = useState<IntegrationMode>("api");
  const [syncing, setSyncing] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState(0);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 1500);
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
              <p className="text-[10px] font-medium uppercase tracking-widest text-gov-saffron">MCD311 Integration</p>
            </div>
          </div>
          <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
            <Server className="mr-1 h-3 w-3" />
            Mock Mode Active
          </Badge>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold tracking-tight text-gov-text">Government API Integration</h2>
          <p className="mt-1 text-sm text-gov-text-muted">MCD311 and department system connectivity</p>
        </div>

        {/* Mode Toggle */}
        <div className="mb-6 rounded-xl border border-gov-border bg-gov-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gov-text">Integration Mode</h3>
            <div className="flex rounded-lg border border-gov-border bg-gov-card-alt p-0.5">
              <button
                onClick={() => setMode("api")}
                className={`rounded-md px-4 py-1.5 text-xs font-medium transition-all ${
                  mode === "api"
                    ? "bg-gov-navy/10 text-gov-navy"
                    : "text-gov-text-muted hover:text-gov-text"
                }`}
              >
                <Wifi className="mr-1.5 inline h-3 w-3" />
                API Mode
              </button>
              <button
                onClick={() => setMode("manual")}
                className={`rounded-md px-4 py-1.5 text-xs font-medium transition-all ${
                  mode === "manual"
                    ? "bg-amber-50 text-amber-700"
                    : "text-gov-text-muted hover:text-gov-text"
                }`}
              >
                <WifiOff className="mr-1.5 inline h-3 w-3" />
                Manual Fallback
              </button>
            </div>
          </div>

          {mode === "api" ? (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Globe className="mt-0.5 h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-800">API Mode — Mock Adapter Active</p>
                  <p className="mt-1 text-xs text-blue-600/80">
                    JanPath is using the Mock MCD311 Adapter. All API endpoints return realistic simulated data.
                    When real government APIs become available, swap the adapter implementation — zero code changes to the rest of the system.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-600" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Manual Fallback Mode</p>
                  <p className="mt-1 text-xs text-amber-600/80">
                    Government APIs are unavailable. Officers use the JanPath employee dashboard directly to manage complaints.
                    All features work without external API dependency. Complaints are entered and tracked within JanPath.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* API Endpoints Status */}
          <div className="rounded-xl border border-gov-border bg-gov-card p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gov-text">API Endpoints</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSync}
                disabled={syncing}
                className="h-7 text-xs"
              >
                <RefreshCw className={`mr-1.5 h-3 w-3 ${syncing ? "animate-spin" : ""}`} />
                {syncing ? "Syncing..." : "Sync Now"}
              </Button>
            </div>
            <div className="space-y-2">
              {endpoints.map((ep, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-gov-border bg-gov-card-alt p-3 transition-colors hover:border-gray-300"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        ep.status === "connected"
                          ? "bg-emerald-500"
                          : ep.status === "mocked"
                            ? "bg-amber-500"
                            : "bg-red-500"
                      }`}
                    />
                    <div>
                      <p className="text-xs font-medium text-gov-text">{ep.name}</p>
                      <p className="font-mono text-[10px] text-gov-text-muted">{ep.path}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-[11px]">
                    <span className="text-gov-text-muted">
                      <Clock className="mr-1 inline h-3 w-3" />
                      {ep.latency}
                    </span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        ep.status === "connected"
                          ? "border-emerald-200 text-emerald-700"
                          : ep.status === "mocked"
                            ? "border-amber-200 text-amber-700"
                            : "border-red-200 text-red-700"
                      }`}
                    >
                      {ep.status === "connected" && <CheckCircle2 className="mr-1 h-2.5 w-2.5" />}
                      {ep.status === "mocked" && <Database className="mr-1 h-2.5 w-2.5" />}
                      {ep.status === "offline" && <XCircle className="mr-1 h-2.5 w-2.5" />}
                      {ep.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mock API Response Preview */}
          <div className="rounded-xl border border-gov-border bg-gov-card p-5 shadow-sm">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gov-text">API Response Preview</h3>
              <p className="text-[11px] text-gov-text-muted">Mock adapter responses for testing</p>
            </div>
            <div className="mb-3 flex gap-2">
              {mockResponses.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedEndpoint(i)}
                  className={`rounded-md px-3 py-1 text-[11px] font-medium transition-all ${
                    selectedEndpoint === i
                      ? "bg-gov-navy/10 text-gov-navy"
                      : "text-gov-text-muted hover:text-gov-text"
                  }`}
                >
                  Endpoint {i + 1}
                </button>
              ))}
            </div>
            <div className="rounded-lg bg-gray-900 p-4">
              <p className="mb-2 font-mono text-[11px] text-emerald-400">
                {mockResponses[selectedEndpoint].endpoint}
              </p>
              <pre className="max-h-[340px] overflow-auto text-[11px] leading-relaxed text-gray-300">
                {mockResponses[selectedEndpoint].response}
              </pre>
            </div>
          </div>
        </div>

        {/* Architecture Diagram */}
        <div className="mt-6 rounded-xl border border-gov-border bg-gov-card p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-gov-text">Adapter Pattern Architecture</h3>
          <div className="flex flex-wrap items-center justify-center gap-4 py-6">
            <div className="rounded-lg border border-gov-border bg-gov-card-alt px-4 py-3 text-center shadow-sm">
              <p className="text-xs font-semibold text-gov-text">JanPath Core</p>
              <p className="text-[10px] text-gov-text-muted">Complaint Service</p>
            </div>
            <ArrowRight className="h-4 w-4 text-gov-text-muted" />
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-center">
              <p className="text-xs font-semibold text-blue-800">Integration Service</p>
              <p className="text-[10px] text-blue-600/70">Adapter Interface</p>
            </div>
            <ArrowRight className="h-4 w-4 text-gov-text-muted" />
            <div className="flex flex-col gap-2">
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-center">
                <p className="text-[11px] font-semibold text-amber-800">Mock Adapter</p>
                <p className="text-[10px] text-amber-600/70">Current</p>
              </div>
              <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-center opacity-50">
                <p className="text-[11px] font-semibold text-gov-text-secondary">Real MCD311 Adapter</p>
                <p className="text-[10px] text-gov-text-muted">Future</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-gov-text-muted" />
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-center opacity-50">
              <p className="text-xs font-semibold text-gov-text-secondary">MCD311 API</p>
              <p className="text-[10px] text-gov-text-muted">Government</p>
            </div>
          </div>
          <div className="mt-2 rounded-lg border border-gov-border bg-gov-card-alt p-3">
            <p className="text-xs text-gov-text-secondary">
              <strong className="text-gov-text">How it works:</strong> JanPath uses an adapter pattern for all government integrations.
              The Mock Adapter returns realistic data during development. When government APIs become available,
              only the adapter implementation changes — the rest of the codebase remains untouched.
              If APIs go down, the system automatically falls back to manual mode with zero downtime.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
