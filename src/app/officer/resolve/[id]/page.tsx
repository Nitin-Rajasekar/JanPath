"use client";

import { useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  getComplaintById,
  getUserById,
  resolveComplaint,
  STATUS_CONFIG,
} from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";
import {
  Shield,
  ArrowLeft,
  Plus,
  X,
  FileText,
  Link2,
  AlertCircle,
  CheckCircle2,
  Upload,
  MapPin,
  User,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";

const SEVERITY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  low: { label: "Low", color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
  medium: { label: "Medium", color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
  high: { label: "High", color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
  critical: { label: "Critical", color: "#dc2626", bg: "rgba(220,38,38,0.15)" },
};

export default function ResolvePage() {
  const router = useRouter();
  const params = useParams();
  const { currentUser } = useRole();
  const officerId = currentUser?.id ?? "u-off-elec-1";
  const complaintId = params.id as string;

  const complaint = getComplaintById(complaintId);
  const citizen = complaint ? getUserById(complaint.citizenId) : null;
  const officer = getUserById(officerId);

  const [description, setDescription] = useState("");
  const [proofUrls, setProofUrls] = useState<string[]>([]);
  const [proofPreviews, setProofPreviews] = useState<{ name: string; url: string }[]>([]);
  const [errors, setErrors] = useState<{ description?: string; proofUrls?: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const localUrl = URL.createObjectURL(file);
      setProofPreviews((prev) => [...prev, { name: file.name, url: localUrl }]);
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (data.url) setProofUrls((prev) => [...prev, data.url]);
      } catch {
        setProofUrls((prev) => [...prev, `/uploads/${file.name}`]);
      }
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeProof(index: number) {
    setProofUrls((prev) => prev.filter((_, i) => i !== index));
    setProofPreviews((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.url);
      return prev.filter((_, i) => i !== index);
    });
  }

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

  function validate(): boolean {
    const newErrors: { description?: string; proofUrls?: string } = {};

    if (description.trim().length < 50) {
      newErrors.description = `Description must be at least 50 characters (currently ${description.trim().length})`;
    }

    if (proofUrls.length === 0) {
      newErrors.proofUrls = "At least one proof photo is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    resolveComplaint(complaintId, officerId, description.trim(), proofUrls);
    setSubmitted(true);

    setTimeout(() => {
      router.push("/officer");
    }, 1500);
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gov-bg">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <h2 className="text-lg font-semibold text-gov-text">Resolution Submitted</h2>
          <p className="mt-1 text-sm text-gov-text-secondary">
            The complaint has been sent for citizen verification.
          </p>
          <p className="mt-3 text-xs text-gov-text-muted">Redirecting to dashboard...</p>
        </div>
      </div>
    );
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

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        {/* Back Button */}
        <Link
          href="/officer"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-gov-text-muted transition-colors hover:text-gov-text"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {/* Page Title */}
        <h2 className="mb-6 text-xl font-semibold tracking-tight text-gov-text">
          Submit Resolution
        </h2>

        {/* Complaint Summary */}
        <div className="mb-6 rounded-xl border border-gov-border bg-gov-card shadow-sm p-4">
          <div className="mb-3 flex items-start justify-between">
            <h3 className="text-sm font-semibold text-gov-text">{complaint.title}</h3>
            <span
              className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ backgroundColor: status.bg, color: status.color }}
            >
              {status.label}
            </span>
          </div>

          <p className="mb-3 text-[13px] leading-relaxed text-gov-text-secondary">
            {complaint.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-gov-text-muted">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium"
              style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
            >
              {cat.label}
            </span>
            <span
              className="inline-flex items-center rounded-full px-2 py-0.5 font-medium"
              style={{ backgroundColor: sev.bg, color: sev.color }}
            >
              {sev.label}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {complaint.district} &middot; {complaint.address}
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="h-3 w-3" />
              {citizen?.name || "Unknown"}
            </span>
          </div>
        </div>

        {/* Resolution Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            {/* Description */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gov-text">
                <FileText className="h-4 w-4 text-gov-text-muted" />
                Resolution Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the resolution work completed, actions taken, and results verified..."
                rows={6}
                className="w-full resize-none rounded-xl border border-gov-border bg-white px-4 py-3 text-sm text-gov-text placeholder-gray-400 outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
              />
              <div className="mt-1.5 flex items-center justify-between">
                {errors.description ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-red-600">
                    <AlertCircle className="h-3 w-3" />
                    {errors.description}
                  </span>
                ) : (
                  <span className="text-[11px] text-gov-text-muted">
                    Minimum 50 characters required
                  </span>
                )}
                <span
                  className={`text-[11px] font-medium ${
                    description.trim().length >= 50 ? "text-emerald-600" : "text-gov-text-muted"
                  }`}
                >
                  {description.trim().length} / 50
                </span>
              </div>
            </div>

            {/* Proof Upload */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gov-text">
                <Upload className="h-4 w-4 text-gov-text-muted" />
                Resolution Proof
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*,.pdf"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-gov-card-alt px-4 py-5 transition-colors hover:border-gov-navy/30 hover:bg-gov-navy/[0.02]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gov-navy/10">
                  <Upload className="h-4 w-4 text-gov-navy" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gov-text-secondary">
                    {uploading ? "Uploading..." : "Upload proof photos"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gov-text-muted">
                    Photos of completed work, before/after, readings
                  </p>
                </div>
              </button>

              {proofPreviews.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {proofPreviews.map((file, i) => {
                    const isImage = file.name.match(/\.(jpg|jpeg|png|gif|webp)$/i);
                    return (
                      <div key={i} className="group relative overflow-hidden rounded-lg border border-gov-border">
                        {isImage ? (
                          <img src={file.url} alt={file.name} className="h-24 w-full object-cover" />
                        ) : (
                          <div className="flex h-24 items-center justify-center bg-gov-card-alt">
                            <FileText className="h-6 w-6 text-gov-text-muted" />
                          </div>
                        )}
                        <div className="px-2 py-1">
                          <p className="truncate text-[10px] text-gov-text-muted">{file.name}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeProof(i)}
                          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/80 text-red-500 opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {errors.proofUrls && (
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-red-600">
                  <AlertCircle className="h-3 w-3" />
                  {errors.proofUrls}
                </span>
              )}
            </div>

            {/* Submit */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-emerald-200 px-6"
              >
                <CheckCircle2 className="h-4 w-4" />
                Submit Resolution
              </Button>
              <Link href="/officer">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-gov-text-muted hover:text-gov-text"
                >
                  Cancel
                </Button>
              </Link>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
