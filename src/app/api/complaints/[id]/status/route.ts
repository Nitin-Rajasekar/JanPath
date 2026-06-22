import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Complaint from "@/models/Complaint";
import AuditLog from "@/models/AuditLog";
import User from "@/models/User";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const { status, userId } = await req.json();

  const complaint = await Complaint.findOne({ complaintId: id });
  if (!complaint) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const oldStatus = complaint.status;
  complaint.status = status;
  if (status === "resolved" || status === "verification_pending") {
    complaint.resolvedAt = new Date();
  }
  await complaint.save();

  const user = await User.findOne({ userId }).lean();
  await AuditLog.create({
    userId,
    userRole: user?.role || "officer",
    userName: user?.name || "Unknown",
    action: "Status Updated",
    entityType: "complaint",
    entityId: id,
    details: `Status changed: ${oldStatus} → ${status}`,
  });

  return NextResponse.json(complaint);
}
