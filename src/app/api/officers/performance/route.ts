import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Complaint from "@/models/Complaint";
import Resolution from "@/models/Resolution";

export async function GET() {
  await connectDB();

  const officers = await User.find({ role: "officer" }).select("-password").lean();
  const complaints = await Complaint.find().lean();
  const resolutions = await Resolution.find().lean();

  const performance = officers.map((officer) => {
    const assigned = complaints.filter((c) => c.assignedOfficer === officer.userId);
    const resolved = assigned.filter((c) => ["verified", "closed"].includes(c.status as string));
    const disputed = resolutions.filter(
      (r) => r.officerId === officer.userId && r.citizenVerification?.status === "disputed"
    );
    const verified = resolutions.filter(
      (r) => r.officerId === officer.userId && r.citizenVerification?.status === "verified"
    );
    const totalResolutions = resolutions.filter((r) => r.officerId === officer.userId);
    const multiAttempt = totalResolutions.filter((r) => r.attemptNumber > 1);

    const total = assigned.length;
    const successRate = total > 0 ? Math.round((resolved.length / total) * 100) : 0;
    const verificationRate = totalResolutions.length > 0
      ? Math.round((verified.length / totalResolutions.length) * 100) : 0;
    const disputeRate = totalResolutions.length > 0
      ? Math.round((disputed.length / totalResolutions.length) * 100) : 0;

    // Officer score: weighted combination
    const score = total > 0
      ? Math.min(100, Math.round(successRate * 0.4 + verificationRate * 0.4 + (100 - disputeRate) * 0.2))
      : 0;

    return {
      id: officer.userId,
      name: officer.name,
      avatar: officer.avatar,
      departmentId: officer.departmentId,
      district: officer.district,
      score,
      totalAssigned: total,
      resolved: resolved.length,
      verified: verified.length,
      disputed: disputed.length,
      successRate,
      verificationRate,
      disputeRate,
      multiAttemptCount: multiAttempt.length,
      inProgress: assigned.filter((c) => c.status === "in_progress").length,
      pending: assigned.filter((c) => ["assigned", "acknowledged"].includes(c.status as string)).length,
    };
  });

  performance.sort((a, b) => b.score - a.score);

  return NextResponse.json(performance);
}
