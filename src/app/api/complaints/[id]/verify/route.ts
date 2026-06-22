import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Complaint from "@/models/Complaint";
import Resolution from "@/models/Resolution";
import AuditLog from "@/models/AuditLog";
import User from "@/models/User";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const { citizenId, verified, feedback } = await req.json();

  const complaint = await Complaint.findOne({ complaintId: id });
  if (!complaint) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const resolution = await Resolution.findOne({ complaintId: id }).sort({ createdAt: -1 });
  if (!resolution) return NextResponse.json({ error: "No resolution found" }, { status: 404 });

  if (verified) {
    resolution.citizenVerification = { status: "verified", feedback, verifiedAt: new Date() };
    let conf = 30 + (resolution.proofUrls.length > 0 ? 25 : 0) + (resolution.description.length > 100 ? 15 : 8) + 15;
    if (resolution.attemptNumber === 1) conf += 15;
    else if (resolution.attemptNumber === 2) conf += 5;
    else conf -= 5;
    resolution.resolutionConfidence = Math.min(100, Math.max(0, conf));
    complaint.status = "verified";
  } else {
    resolution.citizenVerification = { status: "disputed", feedback, verifiedAt: new Date() };
    resolution.resolutionConfidence = 0;
    complaint.status = "reopened";
  }

  await resolution.save();
  await complaint.save();

  const user = await User.findOne({ userId: citizenId }).lean();
  await AuditLog.create({
    userId: citizenId,
    userRole: "citizen",
    userName: user?.name || "Citizen",
    action: verified ? "Resolution Verified" : "Resolution Disputed",
    entityType: "complaint",
    entityId: id,
    details: verified ? "Citizen confirmed resolution" : `Citizen disputed: ${feedback}`,
  });

  return NextResponse.json({ complaint, resolution });
}
