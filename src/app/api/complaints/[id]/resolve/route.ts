import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Complaint from "@/models/Complaint";
import Resolution from "@/models/Resolution";
import AuditLog from "@/models/AuditLog";
import User from "@/models/User";

function calculateConfidence(hasProof: boolean, descLen: number, attempt: number): number {
  let score = 15; // pending verification base
  if (hasProof) score += 25;
  if (descLen > 100) score += 15;
  else if (descLen > 50) score += 8;
  score += 15; // assume within deadline
  if (attempt === 1) score += 15;
  else if (attempt === 2) score += 5;
  else score -= 5;
  return Math.max(0, Math.min(100, score));
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const { officerId, description, proofUrls } = await req.json();

  const complaint = await Complaint.findOne({ complaintId: id });
  if (!complaint) return NextResponse.json({ error: "Not found" }, { status: 404 });

  complaint.status = "verification_pending";
  complaint.resolutionAttempts += 1;
  complaint.resolvedAt = new Date();
  await complaint.save();

  const confidence = calculateConfidence(proofUrls.length > 0, description.length, complaint.resolutionAttempts);

  const resolution = await Resolution.create({
    resolutionId: `res-${Date.now()}`,
    complaintId: id,
    officerId,
    description,
    proofUrls,
    citizenVerification: { status: "pending", feedback: null, verifiedAt: null },
    resolutionConfidence: confidence,
    attemptNumber: complaint.resolutionAttempts,
  });

  const user = await User.findOne({ userId: officerId }).lean();
  await AuditLog.create({
    userId: officerId,
    userRole: "officer",
    userName: user?.name || "Officer",
    action: "Resolution Submitted",
    entityType: "complaint",
    entityId: id,
    details: `Marked as resolved with proof. Attempt #${complaint.resolutionAttempts}.`,
  });

  return NextResponse.json(resolution, { status: 201 });
}
