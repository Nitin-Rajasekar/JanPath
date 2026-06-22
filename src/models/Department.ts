import mongoose, { Schema, Document } from "mongoose";

export interface IDepartment extends Document {
  deptId: string;
  name: string;
  code: string;
  categories: string[];
  slaHours: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  contactEmail: string;
  contactPhone: string;
}

const DepartmentSchema = new Schema<IDepartment>(
  {
    deptId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    categories: [{ type: String }],
    slaHours: {
      low: { type: Number, default: 168 },
      medium: { type: Number, default: 72 },
      high: { type: Number, default: 24 },
      critical: { type: Number, default: 4 },
    },
    contactEmail: { type: String, default: "" },
    contactPhone: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Department || mongoose.model<IDepartment>("Department", DepartmentSchema);
