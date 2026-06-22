import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Complaint from "@/models/Complaint";
import Resolution from "@/models/Resolution";
import Department from "@/models/Department";

export async function GET() {
  await connectDB();

  const complaints = await Complaint.find().lean();
  const resolutions = await Resolution.find().lean();
  const departments = await Department.find().lean();

  const now = Date.now();
  const oneDayAgo = now - 24 * 3600000;

  // --- Pulse Stats ---
  const openComplaints = complaints.filter((c) => !["verified", "closed"].includes(c.status as string));
  const resolvedToday = complaints.filter((c) =>
    c.resolvedAt && new Date(c.resolvedAt as Date).getTime() > oneDayAgo
  ).length;

  // Count clusters (group by category + district)
  const clusterKeys = new Set(complaints.map((c) => `${c.category}::${c.district}`));
  const criticalComplaints = complaints.filter((c) =>
    c.severity === "critical" && !["verified", "closed"].includes(c.status as string)
  );
  const criticalClusterKeys = new Set(criticalComplaints.map((c) => `${c.category}::${c.district}`));

  const CATEGORY_MULTIPLIER: Record<string, number> = {
    electricity: 80, water: 60, roads: 40, sanitation: 30,
    law_enforcement: 10, public_transport: 70, healthcare: 50, building_construction: 20,
  };
  const citizensImpacted = complaints.reduce((sum, c) => {
    if (["verified", "closed"].includes(c.status as string)) return sum;
    return sum + (CATEGORY_MULTIPLIER[c.category as string] || 30);
  }, 0);

  const resolvedComplaints = complaints.filter((c) => ["verified", "closed"].includes(c.status as string));
  const avgHours = resolvedComplaints.length > 0
    ? Math.round(resolvedComplaints.reduce((sum, c) => {
        const created = new Date(c.createdAt as Date).getTime();
        const resolved = c.resolvedAt ? new Date(c.resolvedAt as Date).getTime() : now;
        return sum + (resolved - created) / 3600000;
      }, 0) / resolvedComplaints.length)
    : 0;

  const pulse = {
    activeClusters: clusterKeys.size,
    criticalClusters: criticalClusterKeys.size,
    resolvedToday,
    totalOpenComplaints: openComplaints.length,
    citizensImpacted,
    avgResolutionTime: avgHours > 0 ? `${avgHours}h` : "—",
  };

  // --- Department Health ---
  const departmentHealth = departments.map((dept) => {
    const deptComplaints = complaints.filter((c) => c.assignedDepartment === dept.deptId);
    const total = deptComplaints.length;
    const resolved = deptComplaints.filter((c) => ["verified", "closed"].includes(c.status as string));
    const open = deptComplaints.filter((c) => !["verified", "closed"].includes(c.status as string));
    const breached = open.filter((c) => new Date(c.slaDeadline as Date).getTime() < now);

    const resolutionRate = total > 0 ? Math.round((resolved.length / total) * 100) : 0;
    const slaCompliance = total > 0 ? Math.round(((total - breached.length) / total) * 100) : 100;

    const resolvedWithTime = resolved.filter((c) => c.resolvedAt);
    const avgResHours = resolvedWithTime.length > 0
      ? Math.round(resolvedWithTime.reduce((sum, c) => {
          return sum + (new Date(c.resolvedAt as Date).getTime() - new Date(c.createdAt as Date).getTime()) / 3600000;
        }, 0) / resolvedWithTime.length)
      : 0;

    const healthScore = Math.round(resolutionRate * 0.4 + slaCompliance * 0.4 + Math.min(100, 100 - open.length) * 0.2);

    return {
      id: dept.deptId,
      name: dept.name,
      code: dept.code,
      healthScore,
      resolutionRate,
      avgResolutionHours: avgResHours,
      slaCompliance,
      openComplaints: open.length,
      totalComplaints: total,
      trend: resolutionRate >= 60 ? "up" : resolutionRate >= 40 ? "stable" : "down",
    };
  });

  departmentHealth.sort((a, b) => a.healthScore - b.healthScore);

  return NextResponse.json({ pulse, departmentHealth });
}
