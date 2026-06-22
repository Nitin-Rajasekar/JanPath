import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Complaint from "@/models/Complaint";
import Resolution from "@/models/Resolution";
import Department from "@/models/Department";

const CATEGORY_MULTIPLIER: Record<string, number> = {
  electricity: 80, water: 60, roads: 40, sanitation: 30,
  law_enforcement: 10, public_transport: 70, healthcare: 50, building_construction: 20,
};

const ESSENTIAL_SERVICES = ["electricity", "water", "healthcare", "public_transport"];

const RECOMMENDATION_TEMPLATES: Record<string, { action: string; resource: string; days: number }> = {
  electricity: { action: "Deploy electrical repair team to", resource: "Electrical Repair Team", days: 2 },
  water: { action: "Dispatch water supply restoration unit to", resource: "Water Supply Unit", days: 3 },
  roads: { action: "Schedule road repair crew for", resource: "Road Repair Crew", days: 4 },
  sanitation: { action: "Assign sanitation and cleanup team to", resource: "Sanitation Team", days: 2 },
  law_enforcement: { action: "Coordinate with local police station in", resource: "Police Patrol Unit", days: 1 },
  public_transport: { action: "Escalate to transport authority for", resource: "Transport Authority", days: 2 },
  healthcare: { action: "Alert district health officer for", resource: "District Health Officer", days: 7 },
  building_construction: { action: "Dispatch building inspection team to", resource: "Building Inspection Team", days: 5 },
};

const INFRASTRUCTURE: { name: string; lat: number; lng: number; type: string }[] = [
  { name: "Rohini Public School", lat: 28.7170, lng: 77.1120, type: "school" },
  { name: "District Hospital Rohini", lat: 28.7140, lng: 77.1150, type: "hospital" },
  { name: "Dwarka Sector 12 Metro", lat: 28.5920, lng: 77.0450, type: "metro" },
  { name: "Okhla Primary School", lat: 28.5315, lng: 77.2705, type: "school" },
  { name: "Community Health Centre Okhla", lat: 28.5300, lng: 77.2720, type: "hospital" },
  { name: "Karol Bagh Metro Station", lat: 28.6525, lng: 77.1910, type: "metro" },
  { name: "Saket District Park", lat: 28.5250, lng: 77.2060, type: "school" },
  { name: "AIIMS Hospital", lat: 28.5670, lng: 77.2100, type: "hospital" },
  { name: "Kashmere Gate Metro", lat: 28.6680, lng: 77.2280, type: "metro" },
  { name: "Janakpuri West Metro", lat: 28.6220, lng: 77.0820, type: "metro" },
  { name: "Vasant Kunj DPS School", lat: 28.5200, lng: 77.1550, type: "school" },
  { name: "New Delhi Railway Station", lat: 28.6420, lng: 77.2195, type: "metro" },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearbyInfra(lat: number, lng: number, radiusKm = 0.5) {
  return INFRASTRUCTURE.filter((i) => haversineKm(lat, lng, i.lat, i.lng) <= radiusKm)
    .map((i) => ({ name: i.name, distance: Math.round(haversineKm(lat, lng, i.lat, i.lng) * 1000) }));
}

interface RawComplaint {
  complaintId: string;
  category: string;
  severity: string;
  district: string;
  ward: string;
  location: { lat: number; lng: number };
  status: string;
  slaDeadline: Date;
  createdAt: Date;
  resolutionAttempts: number;
}

export async function GET() {
  await connectDB();

  const complaints = await Complaint.find().lean() as unknown as RawComplaint[];
  if (complaints.length === 0) {
    return NextResponse.json([]);
  }

  // Group by category + district
  const groups = new Map<string, RawComplaint[]>();
  for (const c of complaints) {
    const key = `${c.category}::${c.district}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(c);
  }

  const depts = await Department.find().lean();
  const resolutions = await Resolution.find().lean();

  const clusters = [];

  for (const [key, groupComplaints] of groups) {
    if (groupComplaints.length < 1) continue;

    const [category, district] = key.split("::");
    const ward = groupComplaints[0].ward || district;

    // Center = average of all complaint locations
    const centerLat = groupComplaints.reduce((s, c) => s + c.location.lat, 0) / groupComplaints.length;
    const centerLng = groupComplaints.reduce((s, c) => s + c.location.lng, 0) / groupComplaints.length;

    // Severity = worst severity in the group
    const sevOrder: Record<string, number> = { critical: 3, high: 2, medium: 1, low: 0 };
    const worstSev = groupComplaints.reduce((worst, c) => (sevOrder[c.severity] || 0) > (sevOrder[worst] || 0) ? c.severity : worst, "low");

    // Timeline
    const dates = groupComplaints.map((c) => new Date(c.createdAt).getTime());
    const firstComplaint = new Date(Math.min(...dates));
    const lastComplaint = new Date(Math.max(...dates));
    const daysOld = Math.max(1, Math.floor((Date.now() - firstComplaint.getTime()) / 86400000));

    // Growth rate: complaints in last 48h
    const last48h = groupComplaints.filter((c) => Date.now() - new Date(c.createdAt).getTime() < 48 * 3600000).length;

    // Resolution stats
    const resolved = groupComplaints.filter((c) => ["verified", "closed"].includes(c.status));
    const resolutionIds = groupComplaints.map((c) => c.complaintId);
    const relatedResolutions = resolutions.filter((r) => resolutionIds.includes(r.complaintId));
    const avgConfidence = relatedResolutions.length > 0
      ? Math.round(relatedResolutions.reduce((s, r) => s + r.resolutionConfidence, 0) / relatedResolutions.length)
      : 0;

    // SLA breach
    const breached = groupComplaints.filter((c) =>
      !["verified", "closed"].includes(c.status) && new Date(c.slaDeadline).getTime() < Date.now()
    );
    const dept = depts.find((d) => d.categories?.includes(category));
    const deptSlaHours = dept?.slaHours?.[worstSev as keyof typeof dept.slaHours] || 72;
    const breachMultiplier = breached.length > 0
      ? Math.round((daysOld * 24 / deptSlaHours) * 10) / 10
      : 0;

    // --- IMPACT SCORE ---
    const multiplier = CATEGORY_MULTIPLIER[category] || 30;
    const estimatedCitizens = groupComplaints.length * multiplier;

    // Base score (0-40)
    const clusterSizeScore = Math.min(10, groupComplaints.length * 2);
    const citizensScore = Math.min(15, estimatedCitizens / 500);
    const sevScore = worstSev === "critical" ? 15 : worstSev === "high" ? 10 : worstSev === "medium" ? 5 : 2;
    const baseScore = clusterSizeScore + citizensScore + sevScore;

    // Urgency multiplier (1.0-2.5)
    const timeFactor = Math.min(0.6, daysOld / (deptSlaHours / 24 * 2));
    const growthFactor = Math.min(0.5, last48h / 10);
    const breachFactor = breachMultiplier > 1 ? (breachMultiplier > 2 ? 0.4 : 0.2) : 0;
    const urgency = 1.0 + timeFactor + growthFactor + breachFactor;

    // Context bonus (0-20)
    const isEssential = ESSENTIAL_SERVICES.includes(category);
    const essentialScore = isEssential ? 8 : 0;
    const nearbyInfra = findNearbyInfra(centerLat, centerLng);
    const infraScore = Math.min(6, nearbyInfra.length * 2);
    const repeatScore = 0; // would need historical data
    const deptRiskScore = 2; // default

    const contextBonus = essentialScore + infraScore + repeatScore + deptRiskScore;
    const rawScore = baseScore * urgency + contextBonus;
    const totalScore = Math.min(100, Math.round(rawScore));

    // Recommendation
    const template = RECOMMENDATION_TEMPLATES[category] || RECOMMENDATION_TEMPLATES.sanitation;

    const clusterId = `cl-${category}-${district.toLowerCase().replace(/\s+/g, "-")}`;

    clusters.push({
      id: clusterId,
      title: `${getCategoryTitle(category)} — ${ward.replace(" Zone", "")}`,
      category,
      district,
      ward,
      center: { lat: centerLat, lng: centerLng },
      complaintCount: groupComplaints.length,
      status: groupComplaints.length >= 3 ? "active" : "seedling",
      severity: worstSev,
      estimatedAffectedCitizens: estimatedCitizens,
      impactScore: {
        total: totalScore,
        breakdown: {
          affectedCitizens: { value: estimatedCitizens, score: Math.round(citizensScore * 10) / 10, label: `${estimatedCitizens.toLocaleString()} citizens affected` },
          severity: { value: worstSev, score: sevScore, label: `${worstSev.charAt(0).toUpperCase() + worstSev.slice(1)} severity` },
          clusterSize: { value: groupComplaints.length, score: clusterSizeScore, label: `${groupComplaints.length} linked complaints` },
          essentialService: { value: isEssential, score: essentialScore, label: isEssential ? `Essential service (${getCategoryLabel(category)})` : "Non-essential service" },
          growthRate: { value: last48h, score: Math.round(growthFactor * 10) / 10, label: `Growing at ${last48h}/2days` },
          daysUnresolved: { value: daysOld, score: Math.round(timeFactor * 10) / 10, label: `Unresolved for ${daysOld} days` },
          infrastructureProximity: { value: nearbyInfra.length, score: infraScore, label: nearbyInfra.length > 0 ? "Near critical infrastructure" : "No nearby critical infrastructure", items: nearbyInfra.map((i) => `${i.name} (${i.distance}m)`) },
          slaBreach: { value: breachMultiplier, score: Math.round(breachFactor * 10) / 10, label: breachMultiplier > 1 ? `Overdue by ${breachMultiplier}x` : "On time" },
          repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
          deptRiskFactor: { value: 0.5, score: deptRiskScore, label: "Department resolution rate: 50%" },
        },
      },
      recommendation: {
        action: `${template.action} ${ward.replace(" Zone", "")}, District ${district}. ${estimatedCitizens.toLocaleString()} citizens affected.`,
        resourceType: template.resource,
        estimatedResolutionDays: template.days,
      },
      timeline: {
        firstComplaintAt: firstComplaint.toISOString(),
        lastComplaintAt: lastComplaint.toISOString(),
        peakRate: last48h,
        currentRate: last48h,
      },
      resolution: {
        resolvedCount: resolved.length,
        totalCount: groupComplaints.length,
        progress: groupComplaints.length > 0 ? Math.round((resolved.length / groupComplaints.length) * 1000) / 10 : 0,
        avgConfidence,
      },
    });
  }

  clusters.sort((a, b) => b.impactScore.total - a.impactScore.total);

  return NextResponse.json(clusters);
}

function getCategoryTitle(cat: string): string {
  const titles: Record<string, string> = {
    electricity: "Electrical Issues",
    water: "Water Supply Issues",
    roads: "Road Damage",
    sanitation: "Sanitation Issues",
    law_enforcement: "Law & Order",
    public_transport: "Transport Disruption",
    healthcare: "Healthcare Issues",
    building_construction: "Construction Issues",
  };
  return titles[cat] || cat;
}

function getCategoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    electricity: "Electricity", water: "Water Supply", roads: "Roads", sanitation: "Sanitation",
    law_enforcement: "Law Enforcement", public_transport: "Public Transport", healthcare: "Healthcare",
    building_construction: "Building",
  };
  return labels[cat] || cat;
}
