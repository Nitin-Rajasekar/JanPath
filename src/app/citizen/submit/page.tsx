"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  submitComplaint,
  DISTRICT_OPTIONS,
  SEVERITY_OPTIONS,
} from "@/lib/store";
import { CATEGORY_CONFIG } from "@/lib/mock-data";
import type { ComplaintCategory, Severity } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";
import {
  Shield,
  ArrowLeft,
  Plus,
  X,
  Send,
  MapPin,
  CheckCircle2,
  Upload,
  ImageIcon,
  FileText,
} from "lucide-react";
import { JanPathLogo } from "@/components/janpath-logo";
import { GovHeader } from "@/components/gov-emblem";

const CATEGORIES = Object.entries(CATEGORY_CONFIG) as [
  ComplaintCategory,
  { label: string; color: string; icon: string }
][];

export default function SubmitComplaintPage() {
  const router = useRouter();
  const { currentUser } = useRole();
  const [submitted, setSubmitted] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ComplaintCategory | "">("");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState(28.6139);
  const [lng, setLng] = useState(77.209);
  const [evidenceUrls, setEvidenceUrls] = useState<string[]>([]);
  const [evidencePreviews, setEvidencePreviews] = useState<{ name: string; url: string; size: string }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [aiReason, setAiReason] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const aiDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleDescriptionChange(val: string) {
    setDescription(val);
    if (val.length > 20) {
      if (aiDebounceRef.current) clearTimeout(aiDebounceRef.current);
      aiDebounceRef.current = setTimeout(async () => {
        setAiSuggesting(true);
        try {
          const res = await fetch("/api/ai/categorize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ description: val }),
          });
          const data = await res.json();
          if (data.category && !category) setCategory(data.category as ComplaintCategory);
          if (data.severity && !severity) setSeverity(data.severity as Severity);
          if (data.reason) setAiReason(data.reason);
        } catch {}
        setAiSuggesting(false);
      }, 1500);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(async (file) => {
      const localUrl = URL.createObjectURL(file);
      const size = file.size < 1024 * 1024
        ? `${(file.size / 1024).toFixed(0)} KB`
        : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
      setEvidencePreviews((prev) => [...prev, { name: file.name, url: localUrl, size }]);

      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (data.url) {
          setEvidenceUrls((prev) => [...prev, data.url]);
        }
      } catch {
        setEvidenceUrls((prev) => [...prev, `/uploads/${file.name}`]);
      }
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeEvidence(index: number) {
    setEvidenceUrls((prev) => prev.filter((_, i) => i !== index));
    setEvidencePreviews((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.url);
      return prev.filter((_, i) => i !== index);
    });
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "Title is required";
    if (!description.trim()) e.description = "Description is required";
    if (!category) e.category = "Category is required";
    if (!severity) e.severity = "Severity is required";
    if (!district) e.district = "District is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    submitComplaint({
      citizenId: currentUser?.id ?? "u-citizen-1",
      title: title.trim(),
      description: description.trim(),
      category: category as ComplaintCategory,
      severity: severity as Severity,
      location: { lat, lng },
      district,
      ward: ward.trim(),
      address: address.trim(),
      evidenceUrls,
    });

    setSubmitted(true);
    setTimeout(() => {
      router.push("/citizen");
    }, 2000);
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gov-bg">
      <GovHeader compact />
        <Header />
        <main className="mx-auto max-w-[700px] px-6 py-20">
          <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-500/20 bg-gov-card shadow-sm p-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-gov-text">
              Complaint Submitted Successfully
            </h2>
            <p className="mt-2 text-center text-sm text-gov-text-secondary">
              Your complaint has been registered and assigned to the relevant
              department. You will be able to track its progress from your
              dashboard.
            </p>
            <p className="mt-4 text-xs text-gov-text-muted">
              Redirecting to dashboard...
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gov-bg">
      <GovHeader compact />
      <Header />

      <main className="mx-auto max-w-[700px] px-6 py-6">
        {/* Back + Title */}
        <div className="mb-6">
          <Link
            href="/citizen"
            className="mb-3 inline-flex items-center gap-1.5 text-sm text-gov-text-muted transition-colors hover:text-gov-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <h2 className="text-xl font-semibold tracking-tight text-gov-text">
            Submit a Complaint
          </h2>
          <p className="mt-0.5 text-sm text-gov-text-muted">
            Report a civic issue in your area. Your complaint will be routed to
            the appropriate department.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Title */}
            <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
              <h3 className="mb-4 text-sm font-semibold text-gov-text">
                Complaint Details
              </h3>

              <div className="space-y-4">
                <FieldGroup label="Title" error={errors.title} required>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Brief title for your complaint"
                    className="w-full rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text placeholder-gray-400 outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                  />
                </FieldGroup>

                <FieldGroup
                  label="Description"
                  error={errors.description}
                  required
                >
                  <textarea
                    value={description}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    placeholder="Describe the issue in detail. Include any relevant context, timing, and impact on your daily life."
                    rows={4}
                    className="w-full resize-none rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text placeholder-gray-400 outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                  />
                  {aiSuggesting && (
                    <p className="mt-1.5 text-[11px] text-gov-saffron animate-pulse">AI is analyzing your complaint...</p>
                  )}
                  {aiReason && !aiSuggesting && (
                    <div className="mt-1.5 flex items-start gap-1.5 rounded-md border border-gov-saffron/20 bg-gov-saffron-light px-2.5 py-1.5">
                      <span className="text-[11px] text-gov-saffron font-medium">AI suggestion:</span>
                      <span className="text-[11px] text-gov-text-secondary">{aiReason}</span>
                    </div>
                  )}
                </FieldGroup>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldGroup
                    label="Category"
                    error={errors.category}
                    required
                  >
                    <div className="relative">
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as ComplaintCategory)
                        }
                        className="w-full appearance-none rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                      >
                        <option value="" className="bg-white">
                          Select category
                        </option>
                        {CATEGORIES.map(([key, config]) => (
                          <option
                            key={key}
                            value={key}
                            className="bg-white"
                          >
                            {config.label}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                        <svg
                          className="h-4 w-4 text-gov-text-muted"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    </div>
                    {category && (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              CATEGORY_CONFIG[category as ComplaintCategory]
                                ?.color,
                          }}
                        />
                        <span
                          className="text-xs"
                          style={{
                            color:
                              CATEGORY_CONFIG[category as ComplaintCategory]
                                ?.color,
                          }}
                        >
                          {
                            CATEGORY_CONFIG[category as ComplaintCategory]
                              ?.label
                          }
                        </span>
                      </div>
                    )}
                  </FieldGroup>

                  <FieldGroup
                    label="Severity"
                    error={errors.severity}
                    required
                  >
                    <div className="relative">
                      <select
                        value={severity}
                        onChange={(e) =>
                          setSeverity(e.target.value as Severity)
                        }
                        className="w-full appearance-none rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                      >
                        <option value="" className="bg-white">
                          Select severity
                        </option>
                        {SEVERITY_OPTIONS.map((sev) => (
                          <option
                            key={sev}
                            value={sev}
                            className="bg-white"
                          >
                            {sev.charAt(0).toUpperCase() + sev.slice(1)}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                        <svg
                          className="h-4 w-4 text-gov-text-muted"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    </div>
                  </FieldGroup>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gov-text">
                <MapPin className="h-4 w-4 text-gov-text-secondary" />
                Location Details
              </h3>

              <div className="space-y-4">
                <FieldGroup
                  label="District"
                  error={errors.district}
                  required
                >
                  <div className="relative">
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full appearance-none rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                    >
                      <option value="" className="bg-white">
                        Select district
                      </option>
                      {DISTRICT_OPTIONS.map((d) => (
                        <option key={d} value={d} className="bg-white">
                          {d}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                      <svg
                        className="h-4 w-4 text-gov-text-muted"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </FieldGroup>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldGroup label="Ward">
                    <input
                      type="text"
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      placeholder="e.g., Rohini Zone"
                      className="w-full rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text placeholder-gray-400 outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                    />
                  </FieldGroup>

                  <FieldGroup label="Address">
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street address or landmark"
                      className="w-full rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text placeholder-gray-400 outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                    />
                  </FieldGroup>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup label="Latitude">
                    <input
                      type="number"
                      step="0.0001"
                      value={lat}
                      onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text placeholder-gray-400 outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                    />
                  </FieldGroup>
                  <FieldGroup label="Longitude">
                    <input
                      type="number"
                      step="0.0001"
                      value={lng}
                      onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-lg border border-gov-border bg-white px-3.5 py-2.5 text-sm text-gov-text placeholder-gray-400 outline-none transition-colors focus:border-gov-navy/40 focus:bg-white"
                    />
                  </FieldGroup>
                </div>
              </div>
            </div>

            {/* Evidence */}
            <div className="rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
              <h3 className="mb-4 text-sm font-semibold text-gov-text">
                Evidence
              </h3>

              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*,.pdf,.doc,.docx"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-gov-card-alt px-4 py-6 transition-colors hover:border-gov-navy/30 hover:bg-gov-navy/[0.02]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gov-navy/10">
                    <Upload className="h-5 w-5 text-gov-navy" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gov-text">
                      Upload photos or documents
                    </p>
                    <p className="mt-0.5 text-[11px] text-gov-text-muted">
                      Click to browse · JPG, PNG, PDF, Video
                    </p>
                  </div>
                </button>

                {evidencePreviews.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {evidencePreviews.map((file, i) => {
                      const isImage = file.name.match(/\.(jpg|jpeg|png|gif|webp)$/i);
                      return (
                        <div
                          key={i}
                          className="group relative overflow-hidden rounded-lg border border-gov-border bg-gov-card-alt"
                        >
                          {isImage ? (
                            <img
                              src={file.url}
                              alt={file.name}
                              className="h-24 w-full object-cover sm:h-28"
                            />
                          ) : (
                            <div className="flex h-24 items-center justify-center sm:h-28">
                              <FileText className="h-8 w-8 text-gov-text-muted" />
                            </div>
                          )}
                          <div className="px-2 py-1.5">
                            <p className="truncate text-[10px] font-medium text-gov-text">
                              {file.name}
                            </p>
                            <p className="text-[9px] text-gov-text-muted">{file.size}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeEvidence(i)}
                            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <p className="text-[11px] text-gov-text-muted">
                  Add photos or documents to support your complaint. This helps
                  speed up resolution.
                </p>
              </div>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-gov-border bg-gov-card shadow-sm p-5">
              <p className="text-xs text-gov-text-muted">
                Your complaint will be sent to the right department and you can
                track its progress until it's resolved.
              </p>
              <Button type="submit" size="lg" className="shrink-0 gap-2">
                <Send className="h-4 w-4" />
                Submit
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-gov-border bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[700px] items-center justify-between px-6 py-3">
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

function FieldGroup({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-gov-text-secondary">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
