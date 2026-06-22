import mongoose, { Schema, Document } from "mongoose";

export interface IComplaint extends Document {
  complaintId: string;
  citizenId: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  location: { lat: number; lng: number };
  district: string;
  ward: string;
  address: string;
  evidenceUrls: string[];
  status: string;
  assignedDepartment: string | null;
  assignedOfficer: string | null;
  clusterId: string | null;
  slaDeadline: Date;
  source: string;
  resolutionAttempts: number;
  resolvedAt: Date | null;
}

const ComplaintSchema = new Schema<IComplaint>(
  {
    complaintId: { type: String, required: true, unique: true },
    citizenId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    severity: { type: String, required: true, enum: ["low", "medium", "high", "critical"] },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    district: { type: String, required: true },
    ward: { type: String, default: "" },
    address: { type: String, default: "" },
    evidenceUrls: [{ type: String }],
    status: {
      type: String,
      required: true,
      enum: ["submitted", "acknowledged", "assigned", "in_progress", "resolved", "verification_pending", "verified", "reopened", "closed"],
      default: "submitted",
    },
    assignedDepartment: { type: String, default: null },
    assignedOfficer: { type: String, default: null },
    clusterId: { type: String, default: null },
    slaDeadline: { type: Date, required: true },
    source: { type: String, default: "portal" },
    resolutionAttempts: { type: Number, default: 0 },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ComplaintSchema.index({ district: 1, status: 1 });
ComplaintSchema.index({ citizenId: 1 });
ComplaintSchema.index({ assignedOfficer: 1, status: 1 });
ComplaintSchema.index({ assignedDepartment: 1 });
ComplaintSchema.index({ clusterId: 1 });

export default mongoose.models.Complaint || mongoose.model<IComplaint>("Complaint", ComplaintSchema);
