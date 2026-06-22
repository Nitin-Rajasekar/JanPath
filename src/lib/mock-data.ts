export type ClusterStatus = "seedling" | "active" | "monitoring" | "closed";
export type Severity = "low" | "medium" | "high" | "critical";
export type ComplaintCategory =
  | "electricity"
  | "water"
  | "roads"
  | "sanitation"
  | "law_enforcement"
  | "public_transport"
  | "healthcare"
  | "building_construction";

export interface ScoreComponent {
  value: number | string | boolean;
  score: number;
  label: string;
}

export interface ImpactScore {
  total: number;
  breakdown: {
    affectedCitizens: ScoreComponent;
    severity: ScoreComponent;
    clusterSize: ScoreComponent;
    essentialService: ScoreComponent;
    growthRate: ScoreComponent;
    daysUnresolved: ScoreComponent;
    infrastructureProximity: ScoreComponent & { items: string[] };
    slaBreach: ScoreComponent;
    repeatPattern: ScoreComponent;
    deptRiskFactor: ScoreComponent;
  };
}

export interface Cluster {
  id: string;
  title: string;
  category: ComplaintCategory;
  district: string;
  ward: string;
  center: { lat: number; lng: number };
  complaintCount: number;
  status: ClusterStatus;
  impactScore: ImpactScore;
  recommendation: {
    action: string;
    resourceType: string;
    estimatedResolutionDays: number;
  };
  estimatedAffectedCitizens: number;
  severity: Severity;
  timeline: {
    firstComplaintAt: string;
    lastComplaintAt: string;
    peakRate: number;
    currentRate: number;
  };
  resolution: {
    resolvedCount: number;
    totalCount: number;
    progress: number;
    avgConfidence: number;
  };
}

export interface DepartmentHealth {
  id: string;
  name: string;
  code: string;
  healthScore: number;
  resolutionRate: number;
  avgResolutionHours: number;
  slaCompliance: number;
  openComplaints: number;
  totalComplaints: number;
  trend: "up" | "down" | "stable";
}

export interface PulseStats {
  activeClusters: number;
  criticalClusters: number;
  resolvedToday: number;
  totalOpenComplaints: number;
  citizensImpacted: number;
  avgResolutionTime: string;
}

const clusters: Cluster[] = [
  {
    id: "cl-001",
    title: "Transformer Failures — Rohini Sector 7",
    category: "electricity",
    district: "Northwest",
    ward: "Rohini Zone",
    center: { lat: 28.7158, lng: 77.1134 },
    complaintCount: 73,
    status: "active",
    severity: "critical",
    impactScore: {
      total: 95,
      breakdown: {
        affectedCitizens: { value: 4200, score: 15, label: "4,200 citizens affected" },
        severity: { value: "critical", score: 15, label: "Critical severity" },
        clusterSize: { value: 73, score: 10, label: "73 linked complaints" },
        essentialService: { value: true, score: 8, label: "Essential service (Electricity)" },
        growthRate: { value: 12, score: 5, label: "Growing at 12/day" },
        daysUnresolved: { value: 6, score: 5, label: "Unresolved for 6 days" },
        infrastructureProximity: { value: 2, score: 4, label: "Near critical infrastructure", items: ["Rohini Public School (340m)", "District Hospital (480m)"] },
        slaBreach: { value: 36, score: 4, label: "Overdue by 36x" },
        repeatPattern: { value: true, score: 3, label: "Repeat issue — last occurred 45 days ago" },
        deptRiskFactor: { value: 0.58, score: 2, label: "Department resolution rate: 58%" },
      },
    },
    recommendation: {
      action: "Deploy electrical repair team to Rohini Sector 7, District Northwest. Prioritize transformer replacement — 4,200 citizens without power. Coordinate with BSES Rajdhani.",
      resourceType: "Electrical Repair Team",
      estimatedResolutionDays: 2,
    },
    estimatedAffectedCitizens: 4200,
    timeline: {
      firstComplaintAt: "2026-06-14T08:30:00Z",
      lastComplaintAt: "2026-06-20T06:15:00Z",
      peakRate: 18,
      currentRate: 12,
    },
    resolution: { resolvedCount: 5, totalCount: 73, progress: 6.8, avgConfidence: 42 },
  },
  {
    id: "cl-002",
    title: "Water Supply Disruption — Dwarka Sector 12",
    category: "water",
    district: "Southwest",
    ward: "Dwarka Zone",
    center: { lat: 28.5921, lng: 77.0460 },
    complaintCount: 58,
    status: "active",
    severity: "critical",
    impactScore: {
      total: 88,
      breakdown: {
        affectedCitizens: { value: 3480, score: 15, label: "3,480 citizens affected" },
        severity: { value: "critical", score: 15, label: "Critical severity" },
        clusterSize: { value: 58, score: 10, label: "58 linked complaints" },
        essentialService: { value: true, score: 8, label: "Essential service (Water)" },
        growthRate: { value: 8, score: 4, label: "Growing at 8/day" },
        daysUnresolved: { value: 4, score: 3, label: "Unresolved for 4 days" },
        infrastructureProximity: { value: 1, score: 3, label: "Near critical infrastructure", items: ["Dwarka Sector 12 Metro Station (200m)"] },
        slaBreach: { value: 4, score: 2, label: "Overdue by 4x" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.51, score: 3, label: "Department resolution rate: 51%" },
      },
    },
    recommendation: {
      action: "Dispatch water supply restoration unit to Dwarka Sector 12. Main pipeline suspected — coordinate with Delhi Jal Board for emergency repair.",
      resourceType: "Water Supply Restoration Unit",
      estimatedResolutionDays: 3,
    },
    estimatedAffectedCitizens: 3480,
    timeline: {
      firstComplaintAt: "2026-06-16T05:00:00Z",
      lastComplaintAt: "2026-06-20T07:30:00Z",
      peakRate: 14,
      currentRate: 8,
    },
    resolution: { resolvedCount: 3, totalCount: 58, progress: 5.2, avgConfidence: 35 },
  },
  {
    id: "cl-003",
    title: "Sewage Overflow — Okhla Phase 2",
    category: "sanitation",
    district: "Southeast",
    ward: "Okhla Zone",
    center: { lat: 28.5308, lng: 77.2713 },
    complaintCount: 41,
    status: "active",
    severity: "high",
    impactScore: {
      total: 79,
      breakdown: {
        affectedCitizens: { value: 1230, score: 12, label: "1,230 citizens affected" },
        severity: { value: "high", score: 10, label: "High severity" },
        clusterSize: { value: 41, score: 10, label: "41 linked complaints" },
        essentialService: { value: false, score: 0, label: "Non-essential service" },
        growthRate: { value: 6, score: 3, label: "Growing at 6/day" },
        daysUnresolved: { value: 8, score: 5, label: "Unresolved for 8 days" },
        infrastructureProximity: { value: 2, score: 5, label: "Near critical infrastructure", items: ["Okhla Primary School (150m)", "Community Health Centre (320m)"] },
        slaBreach: { value: 2.7, score: 2, label: "Overdue by 2.7x" },
        repeatPattern: { value: true, score: 3, label: "Repeat issue — last occurred 30 days ago" },
        deptRiskFactor: { value: 0.45, score: 3, label: "Department resolution rate: 45%" },
      },
    },
    recommendation: {
      action: "Assign sanitation and cleanup team to Okhla Phase 2. Sewage overflow near school — health hazard. Coordinate with MCD South Zone.",
      resourceType: "Sanitation & Cleanup Team",
      estimatedResolutionDays: 2,
    },
    estimatedAffectedCitizens: 1230,
    timeline: {
      firstComplaintAt: "2026-06-12T09:00:00Z",
      lastComplaintAt: "2026-06-20T04:45:00Z",
      peakRate: 9,
      currentRate: 6,
    },
    resolution: { resolvedCount: 8, totalCount: 41, progress: 19.5, avgConfidence: 55 },
  },
  {
    id: "cl-004",
    title: "Road Crater Cluster — Karol Bagh",
    category: "roads",
    district: "Central",
    ward: "Karol Bagh Zone",
    center: { lat: 28.6519, lng: 77.1905 },
    complaintCount: 34,
    status: "active",
    severity: "high",
    impactScore: {
      total: 72,
      breakdown: {
        affectedCitizens: { value: 1360, score: 12, label: "1,360 citizens affected" },
        severity: { value: "high", score: 10, label: "High severity" },
        clusterSize: { value: 34, score: 10, label: "34 linked complaints" },
        essentialService: { value: false, score: 0, label: "Non-essential service" },
        growthRate: { value: 4, score: 2, label: "Growing at 4/day" },
        daysUnresolved: { value: 10, score: 6, label: "Unresolved for 10 days" },
        infrastructureProximity: { value: 1, score: 2, label: "Near critical infrastructure", items: ["Karol Bagh Metro Station (280m)"] },
        slaBreach: { value: 3.3, score: 2, label: "Overdue by 3.3x" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.62, score: 2, label: "Department resolution rate: 62%" },
      },
    },
    recommendation: {
      action: "Schedule road repair crew for Karol Bagh main roads. Multiple craters reported post-monsoon — high traffic zone near metro station.",
      resourceType: "Road Repair Crew",
      estimatedResolutionDays: 4,
    },
    estimatedAffectedCitizens: 1360,
    timeline: {
      firstComplaintAt: "2026-06-10T11:00:00Z",
      lastComplaintAt: "2026-06-19T16:30:00Z",
      peakRate: 7,
      currentRate: 4,
    },
    resolution: { resolvedCount: 6, totalCount: 34, progress: 17.6, avgConfidence: 61 },
  },
  {
    id: "cl-005",
    title: "Streetlight Outage — Saket District Park Area",
    category: "electricity",
    district: "South",
    ward: "Saket Zone",
    center: { lat: 28.5244, lng: 77.2065 },
    complaintCount: 27,
    status: "active",
    severity: "medium",
    impactScore: {
      total: 64,
      breakdown: {
        affectedCitizens: { value: 2160, score: 15, label: "2,160 citizens affected" },
        severity: { value: "medium", score: 5, label: "Medium severity" },
        clusterSize: { value: 27, score: 10, label: "27 linked complaints" },
        essentialService: { value: true, score: 8, label: "Essential service (Electricity)" },
        growthRate: { value: 3, score: 1.5, label: "Growing at 3/day" },
        daysUnresolved: { value: 5, score: 3, label: "Unresolved for 5 days" },
        infrastructureProximity: { value: 1, score: 1, label: "Near critical infrastructure", items: ["Saket District Park (50m)"] },
        slaBreach: { value: 1.7, score: 1, label: "Overdue by 1.7x" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.58, score: 2, label: "Department resolution rate: 58%" },
      },
    },
    recommendation: {
      action: "Deploy streetlight maintenance team to Saket District Park perimeter. Safety concern — park area dark after 7 PM.",
      resourceType: "Streetlight Maintenance Team",
      estimatedResolutionDays: 1,
    },
    estimatedAffectedCitizens: 2160,
    timeline: {
      firstComplaintAt: "2026-06-15T18:00:00Z",
      lastComplaintAt: "2026-06-19T21:00:00Z",
      peakRate: 6,
      currentRate: 3,
    },
    resolution: { resolvedCount: 4, totalCount: 27, progress: 14.8, avgConfidence: 70 },
  },
  {
    id: "cl-006",
    title: "Illegal Construction Complaints — Laxmi Nagar",
    category: "building_construction",
    district: "East",
    ward: "Laxmi Nagar Zone",
    center: { lat: 28.6312, lng: 77.2773 },
    complaintCount: 19,
    status: "active",
    severity: "high",
    impactScore: {
      total: 58,
      breakdown: {
        affectedCitizens: { value: 380, score: 8, label: "380 citizens affected" },
        severity: { value: "high", score: 10, label: "High severity" },
        clusterSize: { value: 19, score: 10, label: "19 linked complaints" },
        essentialService: { value: false, score: 0, label: "Non-essential service" },
        growthRate: { value: 2, score: 1, label: "Growing at 2/day" },
        daysUnresolved: { value: 12, score: 6, label: "Unresolved for 12 days" },
        infrastructureProximity: { value: 0, score: 0, label: "No nearby critical infrastructure", items: [] },
        slaBreach: { value: 1.7, score: 1, label: "Overdue by 1.7x" },
        repeatPattern: { value: true, score: 3, label: "Repeat issue — last occurred 60 days ago" },
        deptRiskFactor: { value: 0.40, score: 3, label: "Department resolution rate: 40%" },
      },
    },
    recommendation: {
      action: "Dispatch building inspection team to Laxmi Nagar. Multiple unauthorized construction reports — coordinate with MCD East for enforcement.",
      resourceType: "Building Inspection Team",
      estimatedResolutionDays: 5,
    },
    estimatedAffectedCitizens: 380,
    timeline: {
      firstComplaintAt: "2026-06-08T10:00:00Z",
      lastComplaintAt: "2026-06-19T14:00:00Z",
      peakRate: 4,
      currentRate: 2,
    },
    resolution: { resolvedCount: 2, totalCount: 19, progress: 10.5, avgConfidence: 38 },
  },
  {
    id: "cl-007",
    title: "Bus Route Disruption — Nehru Place to AIIMS",
    category: "public_transport",
    district: "South",
    ward: "Nehru Place Zone",
    center: { lat: 28.5494, lng: 77.2530 },
    complaintCount: 22,
    status: "active",
    severity: "medium",
    impactScore: {
      total: 55,
      breakdown: {
        affectedCitizens: { value: 1540, score: 14, label: "1,540 citizens affected" },
        severity: { value: "medium", score: 5, label: "Medium severity" },
        clusterSize: { value: 22, score: 10, label: "22 linked complaints" },
        essentialService: { value: true, score: 8, label: "Essential service (Public Transport)" },
        growthRate: { value: 3, score: 1.5, label: "Growing at 3/day" },
        daysUnresolved: { value: 3, score: 2, label: "Unresolved for 3 days" },
        infrastructureProximity: { value: 1, score: 3, label: "Near critical infrastructure", items: ["AIIMS Hospital (400m)"] },
        slaBreach: { value: 1, score: 0, label: "On time" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.55, score: 2, label: "Department resolution rate: 55%" },
      },
    },
    recommendation: {
      action: "Escalate to DTC transport authority — Nehru Place to AIIMS route disruption affecting hospital access. Deploy temporary shuttle service.",
      resourceType: "Transport Authority",
      estimatedResolutionDays: 2,
    },
    estimatedAffectedCitizens: 1540,
    timeline: {
      firstComplaintAt: "2026-06-17T06:00:00Z",
      lastComplaintAt: "2026-06-20T08:00:00Z",
      peakRate: 8,
      currentRate: 3,
    },
    resolution: { resolvedCount: 0, totalCount: 22, progress: 0, avgConfidence: 0 },
  },
  {
    id: "cl-008",
    title: "Garbage Accumulation — Chandni Chowk",
    category: "sanitation",
    district: "Central",
    ward: "Chandni Chowk Zone",
    center: { lat: 28.6507, lng: 77.2334 },
    complaintCount: 31,
    status: "active",
    severity: "medium",
    impactScore: {
      total: 52,
      breakdown: {
        affectedCitizens: { value: 930, score: 10, label: "930 citizens affected" },
        severity: { value: "medium", score: 5, label: "Medium severity" },
        clusterSize: { value: 31, score: 10, label: "31 linked complaints" },
        essentialService: { value: false, score: 0, label: "Non-essential service" },
        growthRate: { value: 5, score: 2.5, label: "Growing at 5/day" },
        daysUnresolved: { value: 7, score: 4, label: "Unresolved for 7 days" },
        infrastructureProximity: { value: 0, score: 0, label: "No nearby critical infrastructure", items: [] },
        slaBreach: { value: 2.3, score: 2, label: "Overdue by 2.3x" },
        repeatPattern: { value: true, score: 3, label: "Repeat issue — last occurred 21 days ago" },
        deptRiskFactor: { value: 0.45, score: 3, label: "Department resolution rate: 45%" },
      },
    },
    recommendation: {
      action: "Assign sanitation and cleanup team to Chandni Chowk market area. Recurring accumulation in commercial zone — increase collection frequency.",
      resourceType: "Sanitation & Cleanup Team",
      estimatedResolutionDays: 1,
    },
    estimatedAffectedCitizens: 930,
    timeline: {
      firstComplaintAt: "2026-06-13T07:00:00Z",
      lastComplaintAt: "2026-06-20T05:30:00Z",
      peakRate: 7,
      currentRate: 5,
    },
    resolution: { resolvedCount: 10, totalCount: 31, progress: 32.3, avgConfidence: 65 },
  },
  {
    id: "cl-009",
    title: "Waterlogging — Minto Bridge Underpass",
    category: "roads",
    district: "New Delhi",
    ward: "Connaught Place Zone",
    center: { lat: 28.6257, lng: 77.2193 },
    complaintCount: 15,
    status: "active",
    severity: "high",
    impactScore: {
      total: 48,
      breakdown: {
        affectedCitizens: { value: 600, score: 9, label: "600 citizens affected" },
        severity: { value: "high", score: 10, label: "High severity" },
        clusterSize: { value: 15, score: 10, label: "15 linked complaints" },
        essentialService: { value: false, score: 0, label: "Non-essential service" },
        growthRate: { value: 5, score: 2.5, label: "Growing at 5/day (monsoon)" },
        daysUnresolved: { value: 2, score: 1, label: "Unresolved for 2 days" },
        infrastructureProximity: { value: 1, score: 2, label: "Near critical infrastructure", items: ["New Delhi Railway Station (600m)"] },
        slaBreach: { value: 0, score: 0, label: "On time" },
        repeatPattern: { value: true, score: 3, label: "Seasonal repeat — occurs every monsoon" },
        deptRiskFactor: { value: 0.62, score: 2, label: "Department resolution rate: 62%" },
      },
    },
    recommendation: {
      action: "Schedule road repair crew and drainage team for Minto Bridge Underpass. Seasonal waterlogging — install temporary pumps and clear drainage.",
      resourceType: "Road & Drainage Crew",
      estimatedResolutionDays: 3,
    },
    estimatedAffectedCitizens: 600,
    timeline: {
      firstComplaintAt: "2026-06-18T14:00:00Z",
      lastComplaintAt: "2026-06-20T09:00:00Z",
      peakRate: 8,
      currentRate: 5,
    },
    resolution: { resolvedCount: 0, totalCount: 15, progress: 0, avgConfidence: 0 },
  },
  {
    id: "cl-010",
    title: "Clinic Staff Shortage — Najafgarh",
    category: "healthcare",
    district: "Southwest",
    ward: "Najafgarh Zone",
    center: { lat: 28.6092, lng: 76.9798 },
    complaintCount: 12,
    status: "active",
    severity: "high",
    impactScore: {
      total: 45,
      breakdown: {
        affectedCitizens: { value: 600, score: 9, label: "600 citizens affected" },
        severity: { value: "high", score: 10, label: "High severity" },
        clusterSize: { value: 12, score: 10, label: "12 linked complaints" },
        essentialService: { value: true, score: 8, label: "Essential service (Healthcare)" },
        growthRate: { value: 1, score: 0.5, label: "Growing at 1/day" },
        daysUnresolved: { value: 5, score: 3, label: "Unresolved for 5 days" },
        infrastructureProximity: { value: 0, score: 0, label: "No nearby critical infrastructure", items: [] },
        slaBreach: { value: 5, score: 2, label: "Overdue by 5x" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.48, score: 3, label: "Department resolution rate: 48%" },
      },
    },
    recommendation: {
      action: "Alert district health officer for Najafgarh. Primary health clinic understaffed — deploy temporary medical personnel from district pool.",
      resourceType: "District Health Officer",
      estimatedResolutionDays: 7,
    },
    estimatedAffectedCitizens: 600,
    timeline: {
      firstComplaintAt: "2026-06-15T09:00:00Z",
      lastComplaintAt: "2026-06-20T10:00:00Z",
      peakRate: 3,
      currentRate: 1,
    },
    resolution: { resolvedCount: 0, totalCount: 12, progress: 0, avgConfidence: 0 },
  },
  {
    id: "cl-011",
    title: "Eve-Teasing Reports — Kashmere Gate Metro",
    category: "law_enforcement",
    district: "North",
    ward: "Civil Lines Zone",
    center: { lat: 28.6675, lng: 77.2285 },
    complaintCount: 9,
    status: "active",
    severity: "high",
    impactScore: {
      total: 41,
      breakdown: {
        affectedCitizens: { value: 90, score: 5, label: "90 citizens affected" },
        severity: { value: "high", score: 10, label: "High severity" },
        clusterSize: { value: 9, score: 10, label: "9 linked complaints" },
        essentialService: { value: false, score: 0, label: "Non-essential service" },
        growthRate: { value: 2, score: 1, label: "Growing at 2/day" },
        daysUnresolved: { value: 4, score: 2, label: "Unresolved for 4 days" },
        infrastructureProximity: { value: 1, score: 2, label: "Near critical infrastructure", items: ["Kashmere Gate Metro Station (50m)"] },
        slaBreach: { value: 4, score: 2, label: "Overdue by 4x" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.35, score: 3, label: "Department resolution rate: 35%" },
      },
    },
    recommendation: {
      action: "Coordinate with local police station — increase patrol at Kashmere Gate Metro exit points during evening hours (6-10 PM).",
      resourceType: "Police Patrol Unit",
      estimatedResolutionDays: 1,
    },
    estimatedAffectedCitizens: 90,
    timeline: {
      firstComplaintAt: "2026-06-16T19:00:00Z",
      lastComplaintAt: "2026-06-19T20:30:00Z",
      peakRate: 3,
      currentRate: 2,
    },
    resolution: { resolvedCount: 1, totalCount: 9, progress: 11.1, avgConfidence: 30 },
  },
  {
    id: "cl-012",
    title: "Power Fluctuation — Mayur Vihar Phase 1",
    category: "electricity",
    district: "East",
    ward: "Mayur Vihar Zone",
    center: { lat: 28.5937, lng: 77.2957 },
    complaintCount: 16,
    status: "active",
    severity: "medium",
    impactScore: {
      total: 38,
      breakdown: {
        affectedCitizens: { value: 1280, score: 12, label: "1,280 citizens affected" },
        severity: { value: "medium", score: 5, label: "Medium severity" },
        clusterSize: { value: 16, score: 10, label: "16 linked complaints" },
        essentialService: { value: true, score: 8, label: "Essential service (Electricity)" },
        growthRate: { value: 1, score: 0.5, label: "Growing at 1/day" },
        daysUnresolved: { value: 3, score: 2, label: "Unresolved for 3 days" },
        infrastructureProximity: { value: 0, score: 0, label: "No nearby critical infrastructure", items: [] },
        slaBreach: { value: 1, score: 0, label: "On time" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.58, score: 2, label: "Department resolution rate: 58%" },
      },
    },
    recommendation: {
      action: "Deploy electrical maintenance team to Mayur Vihar Phase 1. Voltage fluctuation affecting appliances — inspect local substation.",
      resourceType: "Electrical Maintenance Team",
      estimatedResolutionDays: 2,
    },
    estimatedAffectedCitizens: 1280,
    timeline: {
      firstComplaintAt: "2026-06-17T11:00:00Z",
      lastComplaintAt: "2026-06-20T07:00:00Z",
      peakRate: 4,
      currentRate: 1,
    },
    resolution: { resolvedCount: 3, totalCount: 16, progress: 18.8, avgConfidence: 72 },
  },
  {
    id: "cl-013",
    title: "Pothole Cluster — Janakpuri C Block",
    category: "roads",
    district: "West",
    ward: "Janakpuri Zone",
    center: { lat: 28.6219, lng: 77.0815 },
    complaintCount: 8,
    status: "active",
    severity: "medium",
    impactScore: {
      total: 33,
      breakdown: {
        affectedCitizens: { value: 320, score: 7, label: "320 citizens affected" },
        severity: { value: "medium", score: 5, label: "Medium severity" },
        clusterSize: { value: 8, score: 10, label: "8 linked complaints" },
        essentialService: { value: false, score: 0, label: "Non-essential service" },
        growthRate: { value: 1, score: 0.5, label: "Growing at 1/day" },
        daysUnresolved: { value: 6, score: 4, label: "Unresolved for 6 days" },
        infrastructureProximity: { value: 1, score: 1, label: "Near critical infrastructure", items: ["Janakpuri West Metro Station (350m)"] },
        slaBreach: { value: 2, score: 1, label: "Overdue by 2x" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.62, score: 2, label: "Department resolution rate: 62%" },
      },
    },
    recommendation: {
      action: "Schedule road repair crew for Janakpuri C Block internal roads. Potholes forming after monsoon rains.",
      resourceType: "Road Repair Crew",
      estimatedResolutionDays: 3,
    },
    estimatedAffectedCitizens: 320,
    timeline: {
      firstComplaintAt: "2026-06-14T09:00:00Z",
      lastComplaintAt: "2026-06-19T15:00:00Z",
      peakRate: 2,
      currentRate: 1,
    },
    resolution: { resolvedCount: 1, totalCount: 8, progress: 12.5, avgConfidence: 80 },
  },
  {
    id: "cl-014",
    title: "Stray Dog Menace — Vasant Kunj",
    category: "law_enforcement",
    district: "South",
    ward: "Vasant Kunj Zone",
    center: { lat: 28.5195, lng: 77.1547 },
    complaintCount: 7,
    status: "active",
    severity: "medium",
    impactScore: {
      total: 28,
      breakdown: {
        affectedCitizens: { value: 70, score: 4, label: "70 citizens affected" },
        severity: { value: "medium", score: 5, label: "Medium severity" },
        clusterSize: { value: 7, score: 10, label: "7 linked complaints" },
        essentialService: { value: false, score: 0, label: "Non-essential service" },
        growthRate: { value: 1, score: 0.5, label: "Growing at 1/day" },
        daysUnresolved: { value: 9, score: 5, label: "Unresolved for 9 days" },
        infrastructureProximity: { value: 1, score: 2, label: "Near critical infrastructure", items: ["Vasant Kunj DPS School (200m)"] },
        slaBreach: { value: 1.3, score: 0, label: "On time" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.35, score: 3, label: "Department resolution rate: 35%" },
      },
    },
    recommendation: {
      action: "Coordinate with MCD animal control — stray dog sterilization and relocation drive in Vasant Kunj sector B-C blocks.",
      resourceType: "Animal Control Unit",
      estimatedResolutionDays: 5,
    },
    estimatedAffectedCitizens: 70,
    timeline: {
      firstComplaintAt: "2026-06-11T08:00:00Z",
      lastComplaintAt: "2026-06-19T17:00:00Z",
      peakRate: 2,
      currentRate: 1,
    },
    resolution: { resolvedCount: 0, totalCount: 7, progress: 0, avgConfidence: 0 },
  },
  {
    id: "cl-015",
    title: "Water Contamination — Shahdara",
    category: "water",
    district: "Shahdara",
    ward: "Shahdara Zone",
    center: { lat: 28.6814, lng: 77.2886 },
    complaintCount: 5,
    status: "active",
    severity: "critical",
    impactScore: {
      total: 44,
      breakdown: {
        affectedCitizens: { value: 300, score: 7, label: "300 citizens affected" },
        severity: { value: "critical", score: 15, label: "Critical severity" },
        clusterSize: { value: 5, score: 10, label: "5 linked complaints" },
        essentialService: { value: true, score: 8, label: "Essential service (Water)" },
        growthRate: { value: 3, score: 1.5, label: "Growing at 3/day" },
        daysUnresolved: { value: 1, score: 0.5, label: "Unresolved for 1 day" },
        infrastructureProximity: { value: 0, score: 0, label: "No nearby critical infrastructure", items: [] },
        slaBreach: { value: 0, score: 0, label: "On time" },
        repeatPattern: { value: false, score: 0, label: "No prior occurrence" },
        deptRiskFactor: { value: 0.51, score: 3, label: "Department resolution rate: 51%" },
      },
    },
    recommendation: {
      action: "Dispatch water quality testing unit to Shahdara. Residents reporting discolored water — possible contamination. Urgent DJB investigation required.",
      resourceType: "Water Quality Testing Unit",
      estimatedResolutionDays: 2,
    },
    estimatedAffectedCitizens: 300,
    timeline: {
      firstComplaintAt: "2026-06-19T06:00:00Z",
      lastComplaintAt: "2026-06-20T08:30:00Z",
      peakRate: 3,
      currentRate: 3,
    },
    resolution: { resolvedCount: 0, totalCount: 5, progress: 0, avgConfidence: 0 },
  },
];

const departmentHealth: DepartmentHealth[] = [
  {
    id: "dept-001", name: "Electricity (BSES/Tata Power)", code: "ELEC",
    healthScore: 58, resolutionRate: 58, avgResolutionHours: 48,
    slaCompliance: 52, openComplaints: 116, totalComplaints: 289, trend: "down",
  },
  {
    id: "dept-002", name: "Water Supply (DJB)", code: "WATER",
    healthScore: 51, resolutionRate: 51, avgResolutionHours: 62,
    slaCompliance: 44, openComplaints: 63, totalComplaints: 198, trend: "down",
  },
  {
    id: "dept-003", name: "Roads (PWD)", code: "ROADS",
    healthScore: 68, resolutionRate: 62, avgResolutionHours: 96,
    slaCompliance: 71, openComplaints: 57, totalComplaints: 156, trend: "stable",
  },
  {
    id: "dept-004", name: "Sanitation (MCD)", code: "SANIT",
    healthScore: 45, resolutionRate: 45, avgResolutionHours: 84,
    slaCompliance: 38, openComplaints: 72, totalComplaints: 210, trend: "down",
  },
  {
    id: "dept-005", name: "Law Enforcement (Delhi Police)", code: "POLICE",
    healthScore: 35, resolutionRate: 35, avgResolutionHours: 72,
    slaCompliance: 30, openComplaints: 16, totalComplaints: 67, trend: "down",
  },
  {
    id: "dept-006", name: "Public Transport (DTC)", code: "TRANS",
    healthScore: 55, resolutionRate: 55, avgResolutionHours: 36,
    slaCompliance: 60, openComplaints: 22, totalComplaints: 85, trend: "up",
  },
  {
    id: "dept-007", name: "Healthcare (DGHS)", code: "HEALTH",
    healthScore: 48, resolutionRate: 48, avgResolutionHours: 120,
    slaCompliance: 42, openComplaints: 12, totalComplaints: 43, trend: "stable",
  },
  {
    id: "dept-008", name: "Building & Construction (MCD)", code: "BUILD",
    healthScore: 40, resolutionRate: 40, avgResolutionHours: 168,
    slaCompliance: 35, openComplaints: 19, totalComplaints: 52, trend: "down",
  },
];

const pulseStats: PulseStats = {
  activeClusters: clusters.filter((c) => c.status === "active").length,
  criticalClusters: clusters.filter((c) => c.severity === "critical").length,
  resolvedToday: 7,
  totalOpenComplaints: 377,
  citizensImpacted: clusters.reduce((sum, c) => sum + c.estimatedAffectedCitizens, 0),
  avgResolutionTime: "52h",
};

export function getClusters(): Cluster[] {
  return [...clusters].sort((a, b) => b.impactScore.total - a.impactScore.total);
}

export function getClusterById(id: string): Cluster | undefined {
  return clusters.find((c) => c.id === id);
}

export function getDepartmentHealth(): DepartmentHealth[] {
  return [...departmentHealth].sort((a, b) => a.healthScore - b.healthScore);
}

export function getPulseStats(): PulseStats {
  return pulseStats;
}

export const CATEGORY_CONFIG: Record<ComplaintCategory, { label: string; color: string; icon: string }> = {
  electricity: { label: "Electricity", color: "#f59e0b", icon: "Zap" },
  water: { label: "Water Supply", color: "#3b82f6", icon: "Droplets" },
  roads: { label: "Roads", color: "#6b7280", icon: "Construction" },
  sanitation: { label: "Sanitation", color: "#22c55e", icon: "Trash2" },
  law_enforcement: { label: "Law Enforcement", color: "#ef4444", icon: "Shield" },
  public_transport: { label: "Public Transport", color: "#8b5cf6", icon: "Bus" },
  healthcare: { label: "Healthcare", color: "#ec4899", icon: "Heart" },
  building_construction: { label: "Building", color: "#f97316", icon: "Building2" },
};
