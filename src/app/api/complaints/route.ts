import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Complaint from "@/models/Complaint";
import Department from "@/models/Department";
import AuditLog from "@/models/AuditLog";
import User from "@/models/User";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const citizenId = searchParams.get("citizenId");
  const departmentId = searchParams.get("departmentId");
  const officerId = searchParams.get("officerId");
  const clusterId = searchParams.get("clusterId");

  const filter: Record<string, string> = {};
  if (citizenId) filter.citizenId = citizenId;
  if (departmentId) filter.assignedDepartment = departmentId;
  if (officerId) filter.assignedOfficer = officerId;
  if (clusterId) filter.clusterId = clusterId;

  const complaints = await Complaint.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json(complaints);
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  const dept = await Department.findOne({ categories: body.category }).lean();
  const deptId = dept?.deptId || null;
  const slaHours = dept?.slaHours?.[body.severity as keyof typeof dept.slaHours] || 72;
  const slaDeadline = new Date(Date.now() + slaHours * 3600000);

  const count = await Complaint.countDocuments();
  const complaintId = `cmp-${Date.now()}-${count + 1}`;

  const complaint = await Complaint.create({
    complaintId,
    citizenId: body.citizenId,
    title: body.title,
    description: body.description,
    category: body.category,
    severity: body.severity,
    location: body.location,
    district: body.district,
    ward: body.ward || "",
    address: body.address || "",
    evidenceUrls: body.evidenceUrls || [],
    status: "submitted",
    assignedDepartment: deptId,
    assignedOfficer: null,
    clusterId: null,
    slaDeadline,
    source: "portal",
    resolutionAttempts: 0,
    resolvedAt: null,
  });

  const user = await User.findOne({ userId: body.citizenId }).lean();
  await AuditLog.create({
    userId: body.citizenId,
    userRole: "citizen",
    userName: user?.name || "Unknown",
    action: "Complaint Submitted",
    entityType: "complaint",
    entityId: complaintId,
    details: `Submitted: ${body.title}`,
  });

  return NextResponse.json(complaint, { status: 201 });
}
