import mongoose, { Schema, Document } from "mongoose";

export interface IAuditLog extends Document {
  userId: string;
  userRole: string;
  userName: string;
  action: string;
  entityType: "complaint" | "cluster" | "resolution";
  entityId: string;
  details: string;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    userId: { type: String, required: true },
    userRole: { type: String, required: true },
    userName: { type: String, required: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true, enum: ["complaint", "cluster", "resolution"] },
    entityId: { type: String, required: true },
    details: { type: String, required: true },
  },
  { timestamps: true }
);

AuditLogSchema.index({ entityType: 1, entityId: 1 });
AuditLogSchema.index({ createdAt: -1 });

export default mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
