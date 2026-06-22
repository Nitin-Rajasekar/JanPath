import mongoose, { Schema, Document } from "mongoose";

export interface IResolution extends Document {
  resolutionId: string;
  complaintId: string;
  officerId: string;
  description: string;
  proofUrls: string[];
  citizenVerification: {
    status: "pending" | "verified" | "disputed" | "auto_verified";
    feedback: string | null;
    verifiedAt: Date | null;
  };
  resolutionConfidence: number;
  attemptNumber: number;
}

const ResolutionSchema = new Schema<IResolution>(
  {
    resolutionId: { type: String, required: true, unique: true },
    complaintId: { type: String, required: true },
    officerId: { type: String, required: true },
    description: { type: String, required: true },
    proofUrls: [{ type: String }],
    citizenVerification: {
      status: { type: String, enum: ["pending", "verified", "disputed", "auto_verified"], default: "pending" },
      feedback: { type: String, default: null },
      verifiedAt: { type: Date, default: null },
    },
    resolutionConfidence: { type: Number, default: 0 },
    attemptNumber: { type: Number, default: 1 },
  },
  { timestamps: true }
);

ResolutionSchema.index({ complaintId: 1 });

export default mongoose.models.Resolution || mongoose.model<IResolution>("Resolution", ResolutionSchema);
