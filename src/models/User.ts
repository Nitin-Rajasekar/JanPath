import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  userId: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "citizen" | "officer" | "dept_admin" | "cm_office" | "cm";
  departmentId: string | null;
  district: string;
  avatar: string;
  isActive: boolean;
}

const UserSchema = new Schema<IUser>(
  {
    userId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, required: true, enum: ["citizen", "officer", "dept_admin", "cm_office", "cm"] },
    departmentId: { type: String, default: null },
    district: { type: String, required: true },
    avatar: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
