import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Complaint from "@/models/Complaint";
import AuditLog from "@/models/AuditLog";
import User from "@/models/User";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const { officerId, adminId } = await req.json();

  const complaint = await Complaint.findOneAndUpdate(
    { complaintId: id },
    { assignedOfficer: officerId, status: "assigned", updatedAt: new Date() },
    { new: true }
  );

  if (!complaint) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const officer = await User.findOne({ userId: officerId }).lean();
  const admin = await User.findOne({ userId: adminId }).lean();
  await AuditLog.create({
    userId: adminId,
    userRole: "dept_admin",
    userName: admin?.name || "Admin",
    action: "Complaint Assigned",
    entityType: "complaint",
    entityId: id,
    details: `Assigned to ${officer?.name || officerId}`,
  });

  return NextResponse.json(complaint);
}
