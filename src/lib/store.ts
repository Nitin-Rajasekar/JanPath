import { ComplaintCategory, Severity, CATEGORY_CONFIG, Cluster } from "./mock-data";

export type UserRole = "citizen" | "officer" | "dept_admin" | "cm_office" | "cm";

export type ComplaintStatus =
  | "submitted"
  | "acknowledged"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "verification_pending"
  | "verified"
  | "reopened"
  | "closed";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  departmentId: string | null;
  district: string;
  avatar: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  categories: ComplaintCategory[];
  slaHours: Record<Severity, number>;
}

export interface Complaint {
  id: string;
  citizenId: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  severity: Severity;
  location: { lat: number; lng: number };
  district: string;
  ward: string;
  address: string;
  evidenceUrls: string[];
  status: ComplaintStatus;
  assignedDepartment: string | null;
  assignedOfficer: string | null;
  clusterId: string | null;
  slaDeadline: string;
  source: "portal" | "mcd311" | "manual";
  resolutionAttempts: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

export interface Resolution {
  id: string;
  complaintId: string;
  officerId: string;
  description: string;
  proofUrls: string[];
  citizenVerification: {
    status: "pending" | "verified" | "disputed" | "auto_verified";
    feedback: string | null;
    verifiedAt: string | null;
  };
  resolutionConfidence: number;
  attemptNumber: number;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  userId: string;
  userRole: string;
  userName: string;
  action: string;
  entityType: "complaint" | "cluster" | "resolution";
  entityId: string;
  details: string;
  timestamp: string;
}

// ---- Seed Data ----

const departments: Department[] = [
  { id: "dept-001", name: "Electricity (BSES/Tata Power)", code: "ELEC", categories: ["electricity"], slaHours: { low: 168, medium: 72, high: 24, critical: 4 } },
  { id: "dept-002", name: "Water Supply (DJB)", code: "WATER", categories: ["water"], slaHours: { low: 168, medium: 72, high: 24, critical: 4 } },
  { id: "dept-003", name: "Roads (PWD)", code: "ROADS", categories: ["roads"], slaHours: { low: 168, medium: 96, high: 72, critical: 24 } },
  { id: "dept-004", name: "Sanitation (MCD)", code: "SANIT", categories: ["sanitation"], slaHours: { low: 168, medium: 72, high: 48, critical: 12 } },
  { id: "dept-005", name: "Law Enforcement (Delhi Police)", code: "POLICE", categories: ["law_enforcement"], slaHours: { low: 168, medium: 72, high: 24, critical: 4 } },
  { id: "dept-006", name: "Public Transport (DTC)", code: "TRANS", categories: ["public_transport"], slaHours: { low: 168, medium: 72, high: 24, critical: 8 } },
  { id: "dept-007", name: "Healthcare (DGHS)", code: "HEALTH", categories: ["healthcare"], slaHours: { low: 168, medium: 72, high: 24, critical: 4 } },
  { id: "dept-008", name: "Building & Construction (MCD)", code: "BUILD", categories: ["building_construction"], slaHours: { low: 336, medium: 168, high: 72, critical: 24 } },
];

const users: User[] = [
  { id: "u-citizen-1", name: "Priya Sharma", email: "priya@example.com", phone: "9876543210", role: "citizen", departmentId: null, district: "Northwest", avatar: "PS" },
  { id: "u-citizen-2", name: "Amit Kumar", email: "amit@example.com", phone: "9876543211", role: "citizen", departmentId: null, district: "South", avatar: "AK" },
  { id: "u-citizen-3", name: "Fatima Begum", email: "fatima@example.com", phone: "9876543212", role: "citizen", departmentId: null, district: "East", avatar: "FB" },
  { id: "u-citizen-4", name: "Rajesh Verma", email: "rajesh@example.com", phone: "9876543213", role: "citizen", departmentId: null, district: "Central", avatar: "RV" },
  { id: "u-citizen-5", name: "Sunita Devi", email: "sunita@example.com", phone: "9876543214", role: "citizen", departmentId: null, district: "Southwest", avatar: "SD" },
  { id: "u-off-elec-1", name: "Vikram Singh", email: "vikram@gov.in", phone: "9800000001", role: "officer", departmentId: "dept-001", district: "Northwest", avatar: "VS" },
  { id: "u-off-elec-2", name: "Suresh Yadav", email: "suresh@gov.in", phone: "9800000002", role: "officer", departmentId: "dept-001", district: "East", avatar: "SY" },
  { id: "u-off-water-1", name: "Ravi Tiwari", email: "ravi@gov.in", phone: "9800000003", role: "officer", departmentId: "dept-002", district: "Southwest", avatar: "RT" },
  { id: "u-off-water-2", name: "Deepak Mehra", email: "deepak@gov.in", phone: "9800000004", role: "officer", departmentId: "dept-002", district: "Shahdara", avatar: "DM" },
  { id: "u-off-roads-1", name: "Anil Gupta", email: "anil@gov.in", phone: "9800000005", role: "officer", departmentId: "dept-003", district: "Central", avatar: "AG" },
  { id: "u-off-sanit-1", name: "Mohan Lal", email: "mohan@gov.in", phone: "9800000006", role: "officer", departmentId: "dept-004", district: "Southeast", avatar: "ML" },
  { id: "u-off-sanit-2", name: "Kishore Nath", email: "kishore@gov.in", phone: "9800000007", role: "officer", departmentId: "dept-004", district: "Central", avatar: "KN" },
  { id: "u-off-police-1", name: "Inspector Rajan", email: "rajan@police.in", phone: "9800000008", role: "officer", departmentId: "dept-005", district: "North", avatar: "IR" },
  { id: "u-off-trans-1", name: "Pankaj Dubey", email: "pankaj@gov.in", phone: "9800000009", role: "officer", departmentId: "dept-006", district: "South", avatar: "PD" },
  { id: "u-off-health-1", name: "Dr. Neha Kapoor", email: "neha@gov.in", phone: "9800000010", role: "officer", departmentId: "dept-007", district: "Southwest", avatar: "NK" },
  { id: "u-off-build-1", name: "Harish Chauhan", email: "harish@gov.in", phone: "9800000011", role: "officer", departmentId: "dept-008", district: "East", avatar: "HC" },
  { id: "u-admin-elec", name: "Sanjay Bhatt", email: "sanjay@bses.in", phone: "9700000001", role: "dept_admin", departmentId: "dept-001", district: "All", avatar: "SB" },
  { id: "u-admin-water", name: "Meena Kumari", email: "meena@djb.in", phone: "9700000002", role: "dept_admin", departmentId: "dept-002", district: "All", avatar: "MK" },
  { id: "u-admin-roads", name: "Raghav Pandey", email: "raghav@pwd.in", phone: "9700000003", role: "dept_admin", departmentId: "dept-003", district: "All", avatar: "RP" },
  { id: "u-admin-sanit", name: "Kavita Rao", email: "kavita@mcd.in", phone: "9700000004", role: "dept_admin", departmentId: "dept-004", district: "All", avatar: "KR" },
  { id: "u-admin-police", name: "ACP Verma", email: "verma@police.in", phone: "9700000005", role: "dept_admin", departmentId: "dept-005", district: "All", avatar: "AV" },
  { id: "u-admin-trans", name: "Sandeep Roy", email: "sandeep@dtc.in", phone: "9700000006", role: "dept_admin", departmentId: "dept-006", district: "All", avatar: "SR" },
  { id: "u-admin-health", name: "Dr. Anand Mishra", email: "anand@dghs.in", phone: "9700000007", role: "dept_admin", departmentId: "dept-007", district: "All", avatar: "AM" },
  { id: "u-admin-build", name: "Prakash Jha", email: "prakash@mcd.in", phone: "9700000008", role: "dept_admin", departmentId: "dept-008", district: "All", avatar: "PJ" },
  { id: "u-cmoffice", name: "Arun Jaitley Jr.", email: "arun@cm.delhi.in", phone: "9600000001", role: "cm_office", departmentId: null, district: "All", avatar: "AJ" },
  { id: "u-cm", name: "CM Office", email: "cm@delhi.gov.in", phone: "9500000001", role: "cm", departmentId: null, district: "All", avatar: "CM" },
];

function deptForCategory(cat: ComplaintCategory): string {
  const d = departments.find((dept) => dept.categories.includes(cat));
  return d ? d.id : "dept-001";
}

function slaDeadline(createdAt: string, cat: ComplaintCategory, sev: Severity): string {
  const dept = departments.find((d) => d.categories.includes(cat));
  const hours = dept ? dept.slaHours[sev] : 72;
  const d = new Date(createdAt);
  d.setHours(d.getHours() + hours);
  return d.toISOString();
}

const seedComplaints: Complaint[] = [
  // Cluster cl-001: Transformer Failures — Rohini Sector 7 (electricity, critical)
  { id: "cmp-001", citizenId: "u-citizen-1", title: "Complete power outage since morning", description: "No electricity in our entire block since 6 AM. Transformer near sector 7 park is visibly damaged and sparking.", category: "electricity", severity: "critical", location: { lat: 28.7162, lng: 77.1130 }, district: "Northwest", ward: "Rohini Zone", address: "B-4/12, Sector 7, Rohini", evidenceUrls: ["/evidence/transformer-spark.jpg"], status: "assigned", assignedDepartment: "dept-001", assignedOfficer: "u-off-elec-1", clusterId: "cl-001", slaDeadline: "2026-06-14T12:30:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-14T08:30:00Z", updatedAt: "2026-06-14T10:00:00Z", resolvedAt: null },
  { id: "cmp-002", citizenId: "u-citizen-4", title: "Transformer blast in Rohini Sector 7", description: "Heard a loud explosion from the transformer near the main road. Entire sector is without power. Children cannot study.", category: "electricity", severity: "critical", location: { lat: 28.7155, lng: 77.1138 }, district: "Northwest", ward: "Rohini Zone", address: "C-2/8, Sector 7, Rohini", evidenceUrls: ["/evidence/transformer-damage.jpg"], status: "assigned", assignedDepartment: "dept-001", assignedOfficer: "u-off-elec-1", clusterId: "cl-001", slaDeadline: "2026-06-14T16:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-14T12:00:00Z", updatedAt: "2026-06-14T14:00:00Z", resolvedAt: null },
  { id: "cmp-003", citizenId: "u-citizen-2", title: "No power for 3 days in Rohini", description: "We have been without electricity for 3 days now. Refrigerated food is spoiling. Elderly family members suffering in the heat.", category: "electricity", severity: "critical", location: { lat: 28.7160, lng: 77.1125 }, district: "Northwest", ward: "Rohini Zone", address: "A-1/3, Sector 7, Rohini", evidenceUrls: [], status: "in_progress", assignedDepartment: "dept-001", assignedOfficer: "u-off-elec-1", clusterId: "cl-001", slaDeadline: "2026-06-15T04:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-15T00:00:00Z", updatedAt: "2026-06-16T09:00:00Z", resolvedAt: null },
  { id: "cmp-004", citizenId: "u-citizen-3", title: "Electricity supply not restored", description: "Despite multiple calls to BSES, power has not been restored. The whole neighborhood is affected. Water pumps not working either.", category: "electricity", severity: "critical", location: { lat: 28.7150, lng: 77.1140 }, district: "Northwest", ward: "Rohini Zone", address: "D-7/1, Sector 7, Rohini", evidenceUrls: ["/evidence/dark-street.jpg"], status: "verification_pending", assignedDepartment: "dept-001", assignedOfficer: "u-off-elec-1", clusterId: "cl-001", slaDeadline: "2026-06-16T08:00:00Z", source: "portal", resolutionAttempts: 1, createdAt: "2026-06-16T04:00:00Z", updatedAt: "2026-06-19T10:00:00Z", resolvedAt: "2026-06-19T10:00:00Z" },
  { id: "cmp-005", citizenId: "u-citizen-5", title: "Power fluctuation damaging appliances", description: "Voltage keeps fluctuating wildly. My washing machine and AC compressor have been damaged. Need urgent stabilization.", category: "electricity", severity: "high", location: { lat: 28.7165, lng: 77.1128 }, district: "Northwest", ward: "Rohini Zone", address: "E-3/9, Sector 7, Rohini", evidenceUrls: [], status: "submitted", assignedDepartment: "dept-001", assignedOfficer: null, clusterId: "cl-001", slaDeadline: "2026-06-18T14:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-17T14:00:00Z", updatedAt: "2026-06-17T14:00:00Z", resolvedAt: null },

  // Cluster cl-002: Water Supply Disruption — Dwarka Sector 12 (water, critical)
  { id: "cmp-006", citizenId: "u-citizen-5", title: "No water supply for 2 days", description: "Complete water supply cut off in Dwarka Sector 12. We are buying tanker water at high cost. DJB not responding to calls.", category: "water", severity: "critical", location: { lat: 28.5925, lng: 77.0455 }, district: "Southwest", ward: "Dwarka Zone", address: "Pocket 3, Sector 12, Dwarka", evidenceUrls: ["/evidence/dry-tap.jpg"], status: "assigned", assignedDepartment: "dept-002", assignedOfficer: "u-off-water-1", clusterId: "cl-002", slaDeadline: "2026-06-16T09:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-16T05:00:00Z", updatedAt: "2026-06-16T12:00:00Z", resolvedAt: null },
  { id: "cmp-007", citizenId: "u-citizen-1", title: "Water pipeline leak near Dwarka metro", description: "Major pipeline leak flooding the road near Dwarka Sector 12 metro station. Water being wasted while homes are dry.", category: "water", severity: "critical", location: { lat: 28.5918, lng: 77.0465 }, district: "Southwest", ward: "Dwarka Zone", address: "Near Metro Station, Sector 12, Dwarka", evidenceUrls: ["/evidence/pipe-leak.jpg", "/evidence/flooded-road.jpg"], status: "in_progress", assignedDepartment: "dept-002", assignedOfficer: "u-off-water-1", clusterId: "cl-002", slaDeadline: "2026-06-17T04:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-17T00:00:00Z", updatedAt: "2026-06-18T08:00:00Z", resolvedAt: null },
  { id: "cmp-008", citizenId: "u-citizen-4", title: "Children falling sick due to no water", description: "My children are falling sick because we cannot get clean water. DJB tanker comes once a day, long queues. This is unacceptable in Delhi.", category: "water", severity: "critical", location: { lat: 28.5930, lng: 77.0458 }, district: "Southwest", ward: "Dwarka Zone", address: "Pocket 7, Sector 12, Dwarka", evidenceUrls: [], status: "submitted", assignedDepartment: "dept-002", assignedOfficer: null, clusterId: "cl-002", slaDeadline: "2026-06-18T12:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-18T08:00:00Z", updatedAt: "2026-06-18T08:00:00Z", resolvedAt: null },

  // Cluster cl-003: Sewage Overflow — Okhla Phase 2 (sanitation, high)
  { id: "cmp-009", citizenId: "u-citizen-2", title: "Sewage overflowing near school", description: "Open sewage overflowing onto the main road near Okhla Phase 2 primary school. Children have to walk through contaminated water. Health hazard.", category: "sanitation", severity: "high", location: { lat: 28.5310, lng: 77.2710 }, district: "Southeast", ward: "Okhla Zone", address: "Near Primary School, Okhla Phase 2", evidenceUrls: ["/evidence/sewage-overflow.jpg"], status: "assigned", assignedDepartment: "dept-004", assignedOfficer: "u-off-sanit-1", clusterId: "cl-003", slaDeadline: "2026-06-14T09:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-12T09:00:00Z", updatedAt: "2026-06-13T11:00:00Z", resolvedAt: null },
  { id: "cmp-010", citizenId: "u-citizen-3", title: "Drain blocked causing street flooding", description: "Main drain near market area is completely blocked. Sewage water entering ground floor shops and homes. Terrible smell.", category: "sanitation", severity: "high", location: { lat: 28.5305, lng: 77.2718 }, district: "Southeast", ward: "Okhla Zone", address: "Market Road, Okhla Phase 2", evidenceUrls: ["/evidence/blocked-drain.jpg"], status: "in_progress", assignedDepartment: "dept-004", assignedOfficer: "u-off-sanit-1", clusterId: "cl-003", slaDeadline: "2026-06-15T06:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-13T06:00:00Z", updatedAt: "2026-06-15T10:00:00Z", resolvedAt: null },
  { id: "cmp-011", citizenId: "u-citizen-1", title: "Mosquito breeding in stagnant sewage", description: "Stagnant sewage water has been accumulating for a week. Mosquitoes breeding. Multiple dengue cases in our colony already.", category: "sanitation", severity: "high", location: { lat: 28.5312, lng: 77.2708 }, district: "Southeast", ward: "Okhla Zone", address: "Lane 4, Okhla Phase 2", evidenceUrls: [], status: "verified", assignedDepartment: "dept-004", assignedOfficer: "u-off-sanit-1", clusterId: "cl-003", slaDeadline: "2026-06-16T18:00:00Z", source: "portal", resolutionAttempts: 1, createdAt: "2026-06-14T18:00:00Z", updatedAt: "2026-06-19T14:00:00Z", resolvedAt: "2026-06-18T10:00:00Z" },

  // Cluster cl-004: Road Crater — Karol Bagh (roads, high)
  { id: "cmp-012", citizenId: "u-citizen-4", title: "Massive pothole on main road", description: "Giant pothole near Karol Bagh metro station gate 2. Multiple accidents reported. Two-wheelers cannot pass safely.", category: "roads", severity: "high", location: { lat: 28.6520, lng: 77.1908 }, district: "Central", ward: "Karol Bagh Zone", address: "Ajmal Khan Road, Karol Bagh", evidenceUrls: ["/evidence/pothole-karolbagh.jpg"], status: "assigned", assignedDepartment: "dept-003", assignedOfficer: "u-off-roads-1", clusterId: "cl-004", slaDeadline: "2026-06-13T11:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-10T11:00:00Z", updatedAt: "2026-06-11T14:00:00Z", resolvedAt: null },
  { id: "cmp-013", citizenId: "u-citizen-2", title: "Road cave-in near market", description: "The road has caved in near the vegetable market. Vehicles are getting stuck. Traffic jam for 2 hours every morning.", category: "roads", severity: "high", location: { lat: 28.6515, lng: 77.1900 }, district: "Central", ward: "Karol Bagh Zone", address: "Gaffar Market Road, Karol Bagh", evidenceUrls: ["/evidence/cave-in.jpg"], status: "in_progress", assignedDepartment: "dept-003", assignedOfficer: "u-off-roads-1", clusterId: "cl-004", slaDeadline: "2026-06-14T08:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-11T08:00:00Z", updatedAt: "2026-06-15T09:00:00Z", resolvedAt: null },

  // Cluster cl-007: Bus Route Disruption — Nehru Place to AIIMS (public_transport, medium)
  { id: "cmp-014", citizenId: "u-citizen-2", title: "Bus 522 not running for 3 days", description: "Bus route 522 from Nehru Place to AIIMS has not been operational for 3 days. Hospital patients and staff stranded. No alternative DTC route.", category: "public_transport", severity: "medium", location: { lat: 28.5490, lng: 77.2535 }, district: "South", ward: "Nehru Place Zone", address: "Bus Stop, Nehru Place Terminal", evidenceUrls: [], status: "submitted", assignedDepartment: "dept-006", assignedOfficer: null, clusterId: "cl-007", slaDeadline: "2026-06-20T06:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-17T06:00:00Z", updatedAt: "2026-06-17T06:00:00Z", resolvedAt: null },
  { id: "cmp-015", citizenId: "u-citizen-3", title: "No bus to AIIMS from Nehru Place", description: "I take the 522 bus daily to AIIMS for my mother's dialysis. It has stopped running. Auto fare is Rs 300 one way. Please restore the route.", category: "public_transport", severity: "medium", location: { lat: 28.5498, lng: 77.2525 }, district: "South", ward: "Nehru Place Zone", address: "AIIMS Bus Stand", evidenceUrls: [], status: "assigned", assignedDepartment: "dept-006", assignedOfficer: "u-off-trans-1", clusterId: "cl-007", slaDeadline: "2026-06-20T12:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-17T12:00:00Z", updatedAt: "2026-06-18T09:00:00Z", resolvedAt: null },

  // Cluster cl-008: Garbage Accumulation — Chandni Chowk (sanitation, medium)
  { id: "cmp-016", citizenId: "u-citizen-4", title: "Garbage piling up for a week", description: "Garbage collection has stopped in Chandni Chowk market area for the past week. Piles of waste on every corner. Rats everywhere.", category: "sanitation", severity: "medium", location: { lat: 28.6510, lng: 77.2330 }, district: "Central", ward: "Chandni Chowk Zone", address: "Main Market, Chandni Chowk", evidenceUrls: ["/evidence/garbage-pile.jpg"], status: "verification_pending", assignedDepartment: "dept-004", assignedOfficer: "u-off-sanit-2", clusterId: "cl-008", slaDeadline: "2026-06-16T07:00:00Z", source: "portal", resolutionAttempts: 1, createdAt: "2026-06-13T07:00:00Z", updatedAt: "2026-06-19T16:00:00Z", resolvedAt: "2026-06-19T16:00:00Z" },
  { id: "cmp-017", citizenId: "u-citizen-1", title: "Stinking garbage near food stalls", description: "Rotting garbage right next to food stalls in the market. Health inspectors should be ashamed. Tourists are posting negative reviews.", category: "sanitation", severity: "medium", location: { lat: 28.6505, lng: 77.2338 }, district: "Central", ward: "Chandni Chowk Zone", address: "Paranthe Wali Gali, Chandni Chowk", evidenceUrls: ["/evidence/garbage-food-stalls.jpg"], status: "verified", assignedDepartment: "dept-004", assignedOfficer: "u-off-sanit-2", clusterId: "cl-008", slaDeadline: "2026-06-15T12:00:00Z", source: "portal", resolutionAttempts: 1, createdAt: "2026-06-12T12:00:00Z", updatedAt: "2026-06-18T11:00:00Z", resolvedAt: "2026-06-17T14:00:00Z" },

  // Cluster cl-009: Waterlogging — Minto Bridge (roads, high)
  { id: "cmp-018", citizenId: "u-citizen-3", title: "Minto Bridge underpass flooded", description: "Minto Bridge underpass completely flooded again during yesterday's rain. Cars stuck. Ambulance could not pass. This happens every monsoon.", category: "roads", severity: "high", location: { lat: 28.6255, lng: 77.2195 }, district: "New Delhi", ward: "Connaught Place Zone", address: "Minto Bridge Underpass, New Delhi", evidenceUrls: ["/evidence/minto-flood.jpg", "/evidence/stuck-cars.jpg"], status: "submitted", assignedDepartment: "dept-003", assignedOfficer: null, clusterId: "cl-009", slaDeadline: "2026-06-21T14:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-18T14:00:00Z", updatedAt: "2026-06-18T14:00:00Z", resolvedAt: null },

  // Cluster cl-010: Clinic Staff Shortage — Najafgarh (healthcare, high)
  { id: "cmp-019", citizenId: "u-citizen-5", title: "PHC has no doctors since Monday", description: "Najafgarh Primary Health Centre has had no doctor on duty since Monday. Patients being turned away. Nearest alternative is 8km away.", category: "healthcare", severity: "high", location: { lat: 28.6095, lng: 76.9800 }, district: "Southwest", ward: "Najafgarh Zone", address: "PHC Najafgarh, Main Road", evidenceUrls: [], status: "assigned", assignedDepartment: "dept-007", assignedOfficer: "u-off-health-1", clusterId: "cl-010", slaDeadline: "2026-06-16T09:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-15T09:00:00Z", updatedAt: "2026-06-16T10:00:00Z", resolvedAt: null },

  // Cluster cl-011: Eve-Teasing — Kashmere Gate (law_enforcement, high)
  { id: "cmp-020", citizenId: "u-citizen-1", title: "Eve-teasing at Kashmere Gate metro exit", description: "Group of men harassing women at Kashmere Gate metro exit gate 3 every evening. I have been followed twice. No police presence.", category: "law_enforcement", severity: "high", location: { lat: 28.6678, lng: 77.2283 }, district: "North", ward: "Civil Lines Zone", address: "Kashmere Gate Metro, Gate 3", evidenceUrls: [], status: "assigned", assignedDepartment: "dept-005", assignedOfficer: "u-off-police-1", clusterId: "cl-011", slaDeadline: "2026-06-17T19:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-16T19:00:00Z", updatedAt: "2026-06-17T08:00:00Z", resolvedAt: null },

  // Cluster cl-015: Water Contamination — Shahdara (water, critical)
  { id: "cmp-021", citizenId: "u-citizen-3", title: "Yellow water from taps", description: "Water coming from taps is yellow/brown in color. Strong chemical smell. Children are complaining of stomach ache after drinking.", category: "water", severity: "critical", location: { lat: 28.6818, lng: 77.2882 }, district: "Shahdara", ward: "Shahdara Zone", address: "Block B, Shahdara", evidenceUrls: ["/evidence/yellow-water.jpg"], status: "assigned", assignedDepartment: "dept-002", assignedOfficer: "u-off-water-2", clusterId: "cl-015", slaDeadline: "2026-06-19T10:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-19T06:00:00Z", updatedAt: "2026-06-19T11:00:00Z", resolvedAt: null },

  // Cluster cl-006: Illegal Construction — Laxmi Nagar (building_construction, high)
  { id: "cmp-022", citizenId: "u-citizen-4", title: "Illegal 5th floor being built", description: "Building on Lane 3 is illegally adding a 5th floor. No MCD permission. Cracks appearing in adjacent buildings. Dangerous for all residents.", category: "building_construction", severity: "high", location: { lat: 28.6315, lng: 77.2770 }, district: "East", ward: "Laxmi Nagar Zone", address: "Lane 3, Laxmi Nagar", evidenceUrls: ["/evidence/illegal-construction.jpg"], status: "assigned", assignedDepartment: "dept-008", assignedOfficer: "u-off-build-1", clusterId: "cl-006", slaDeadline: "2026-06-11T10:00:00Z", source: "portal", resolutionAttempts: 0, createdAt: "2026-06-08T10:00:00Z", updatedAt: "2026-06-09T14:00:00Z", resolvedAt: null },
];

const seedResolutions: Resolution[] = [
  {
    id: "res-001", complaintId: "cmp-004", officerId: "u-off-elec-1",
    description: "Replaced the damaged transformer coil and restored power supply to the affected block. Verified voltage readings are within normal range. Installed a new surge protector on the line.",
    proofUrls: ["/evidence/transformer-fixed.jpg", "/evidence/voltage-reading.jpg"],
    citizenVerification: { status: "pending", feedback: null, verifiedAt: null },
    resolutionConfidence: 65, attemptNumber: 1, createdAt: "2026-06-19T10:00:00Z",
  },
  {
    id: "res-002", complaintId: "cmp-011", officerId: "u-off-sanit-1",
    description: "Cleared the blocked drain and removed accumulated sludge. Applied anti-mosquito larvicide in all standing water areas. Scheduled follow-up inspection in 3 days.",
    proofUrls: ["/evidence/drain-cleared.jpg"],
    citizenVerification: { status: "verified", feedback: "Yes, the drain has been cleared. Much better now. Thank you.", verifiedAt: "2026-06-19T14:00:00Z" },
    resolutionConfidence: 85, attemptNumber: 1, createdAt: "2026-06-18T10:00:00Z",
  },
  {
    id: "res-003", complaintId: "cmp-016", officerId: "u-off-sanit-2",
    description: "Deployed garbage collection trucks. Cleared 3 tonnes of accumulated waste from the market area. Increased collection frequency to twice daily for this zone.",
    proofUrls: ["/evidence/garbage-cleared.jpg", "/evidence/clean-market.jpg"],
    citizenVerification: { status: "pending", feedback: null, verifiedAt: null },
    resolutionConfidence: 70, attemptNumber: 1, createdAt: "2026-06-19T16:00:00Z",
  },
  {
    id: "res-004", complaintId: "cmp-017", officerId: "u-off-sanit-2",
    description: "Complete cleanup done in Paranthe Wali Gali area. New covered dustbins installed at every 50 meters. Health department notified for inspection of food stalls.",
    proofUrls: ["/evidence/gali-cleaned.jpg"],
    citizenVerification: { status: "verified", feedback: "Area is much cleaner now. Hope it stays this way.", verifiedAt: "2026-06-18T11:00:00Z" },
    resolutionConfidence: 88, attemptNumber: 1, createdAt: "2026-06-17T14:00:00Z",
  },
];

const seedAudit: AuditEntry[] = [
  { id: "aud-001", userId: "u-citizen-1", userRole: "citizen", userName: "Priya Sharma", action: "Complaint Submitted", entityType: "complaint", entityId: "cmp-001", details: "Submitted: Complete power outage since morning", timestamp: "2026-06-14T08:30:00Z" },
  { id: "aud-002", userId: "u-admin-elec", userRole: "dept_admin", userName: "Sanjay Bhatt", action: "Complaint Assigned", entityType: "complaint", entityId: "cmp-001", details: "Assigned to Officer Vikram Singh", timestamp: "2026-06-14T10:00:00Z" },
  { id: "aud-003", userId: "u-off-elec-1", userRole: "officer", userName: "Vikram Singh", action: "Status Updated", entityType: "complaint", entityId: "cmp-003", details: "Status changed: assigned → in_progress", timestamp: "2026-06-16T09:00:00Z" },
  { id: "aud-004", userId: "u-off-elec-1", userRole: "officer", userName: "Vikram Singh", action: "Resolution Submitted", entityType: "complaint", entityId: "cmp-004", details: "Marked as resolved with proof. Attempt #1.", timestamp: "2026-06-19T10:00:00Z" },
  { id: "aud-005", userId: "u-citizen-1", userRole: "citizen", userName: "Priya Sharma", action: "Resolution Verified", entityType: "complaint", entityId: "cmp-011", details: "Citizen confirmed resolution", timestamp: "2026-06-19T14:00:00Z" },
  { id: "aud-006", userId: "u-off-sanit-2", userRole: "officer", userName: "Kishore Nath", action: "Resolution Submitted", entityType: "complaint", entityId: "cmp-016", details: "Marked as resolved with proof. Attempt #1.", timestamp: "2026-06-19T16:00:00Z" },
  { id: "aud-007", userId: "u-admin-water", userRole: "dept_admin", userName: "Meena Kumari", action: "Complaint Assigned", entityType: "complaint", entityId: "cmp-006", details: "Assigned to Officer Ravi Tiwari", timestamp: "2026-06-16T12:00:00Z" },
  { id: "aud-008", userId: "u-off-water-1", userRole: "officer", userName: "Ravi Tiwari", action: "Status Updated", entityType: "complaint", entityId: "cmp-007", details: "Status changed: assigned → in_progress", timestamp: "2026-06-18T08:00:00Z" },
];

// ---- Global Mutable Store ----
let _complaints = [...seedComplaints];
let _resolutions = [...seedResolutions];
let _audit = [...seedAudit];
let _nextComplaintId = 100;
let _nextResolutionId = 100;
let _nextAuditId = 100;
let _listeners: (() => void)[] = [];
let _synced = false;

function mapApiComplaint(c: Record<string, unknown>): Complaint {
  return {
    id: (c.complaintId || c._id || c.id) as string,
    citizenId: c.citizenId as string,
    title: c.title as string,
    description: c.description as string,
    category: c.category as ComplaintCategory,
    severity: c.severity as Severity,
    location: c.location as { lat: number; lng: number },
    district: c.district as string,
    ward: (c.ward || "") as string,
    address: (c.address || "") as string,
    evidenceUrls: (c.evidenceUrls || []) as string[],
    status: c.status as ComplaintStatus,
    assignedDepartment: (c.assignedDepartment || null) as string | null,
    assignedOfficer: (c.assignedOfficer || null) as string | null,
    clusterId: (c.clusterId || null) as string | null,
    slaDeadline: (c.slaDeadline || "") as string,
    source: (c.source || "portal") as "portal" | "mcd311" | "manual",
    resolutionAttempts: (c.resolutionAttempts || 0) as number,
    createdAt: (c.createdAt || "") as string,
    updatedAt: (c.updatedAt || "") as string,
    resolvedAt: (c.resolvedAt || null) as string | null,
  };
}

function mapApiResolution(r: Record<string, unknown>): Resolution {
  const cv = (r.citizenVerification || {}) as Record<string, unknown>;
  return {
    id: (r.resolutionId || r._id || r.id) as string,
    complaintId: r.complaintId as string,
    officerId: r.officerId as string,
    description: r.description as string,
    proofUrls: (r.proofUrls || []) as string[],
    citizenVerification: {
      status: (cv.status || "pending") as "pending" | "verified" | "disputed" | "auto_verified",
      feedback: (cv.feedback || null) as string | null,
      verifiedAt: (cv.verifiedAt || null) as string | null,
    },
    resolutionConfidence: (r.resolutionConfidence || 0) as number,
    attemptNumber: (r.attemptNumber || 1) as number,
    createdAt: (r.createdAt || "") as string,
  };
}

function mapApiAudit(a: Record<string, unknown>): AuditEntry {
  return {
    id: (a._id || a.id) as string,
    userId: a.userId as string,
    userRole: a.userRole as string,
    userName: a.userName as string,
    action: a.action as string,
    entityType: a.entityType as "complaint" | "cluster" | "resolution",
    entityId: a.entityId as string,
    details: a.details as string,
    timestamp: (a.createdAt || a.timestamp || "") as string,
  };
}

export function syncFromDB() {
  if (typeof window === "undefined") return;
  Promise.all([
    fetch("/api/complaints").then((r) => r.ok ? r.json() : null),
    fetch("/api/resolutions").then((r) => r.ok ? r.json() : null),
    fetch("/api/audit").then((r) => r.ok ? r.json() : null),
  ]).then(([complaints, resolutions, audit]) => {
    if (complaints && Array.isArray(complaints) && complaints.length > 0) {
      _complaints = (complaints as Record<string, unknown>[]).map(mapApiComplaint);
    }
    if (resolutions && Array.isArray(resolutions) && resolutions.length > 0) {
      _resolutions = (resolutions as Record<string, unknown>[]).map(mapApiResolution);
    }
    if (audit && Array.isArray(audit) && audit.length > 0) {
      _audit = (audit as Record<string, unknown>[]).map(mapApiAudit);
    }
    _synced = true;
    notify();
  }).catch(() => {});
}

if (typeof window !== "undefined" && !_synced) {
  syncFromDB();
}

function notify() {
  _listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void) {
  _listeners.push(fn);
  return () => { _listeners = _listeners.filter((l) => l !== fn); };
}

export function getUsers() { return users; }
export function getUserById(id: string) { return users.find((u) => u.id === id); }
export function getUsersByRole(role: UserRole) { return users.filter((u) => u.role === role); }
export function getDepartments() { return departments; }
export function getDepartmentById(id: string) { return departments.find((d) => d.id === id); }

export function getComplaints() { return _complaints; }
export function getComplaintById(id: string) { return _complaints.find((c) => c.id === id); }
export function getComplaintsByCitizen(citizenId: string) { return _complaints.filter((c) => c.citizenId === citizenId); }
export function getComplaintsByDepartment(deptId: string) { return _complaints.filter((c) => c.assignedDepartment === deptId); }
export function getComplaintsByOfficer(officerId: string) { return _complaints.filter((c) => c.assignedOfficer === officerId); }
export function getComplaintsByCluster(clusterId: string) { return _complaints.filter((c) => c.clusterId === clusterId); }

export function getResolutions() { return _resolutions; }
export function getResolutionByComplaint(complaintId: string) { return _resolutions.filter((r) => r.complaintId === complaintId); }

export function getAuditLog() { return [..._audit].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); }
export function getAuditForEntity(entityId: string) { return _audit.filter((a) => a.entityId === entityId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); }

function addAudit(userId: string, action: string, entityType: AuditEntry["entityType"], entityId: string, details: string) {
  const user = getUserById(userId);
  _audit.push({
    id: `aud-${++_nextAuditId}`,
    userId,
    userRole: user?.role || "citizen",
    userName: user?.name || "Unknown",
    action, entityType, entityId, details,
    timestamp: new Date().toISOString(),
  });
}

function apiCall(url: string, options?: RequestInit) {
  return fetch(url, options).then((r) => r.ok ? r.json() : null).then((data) => {
    setTimeout(syncFromDB, 500);
    return data;
  }).catch(() => null);
}

export function submitComplaint(data: {
  citizenId: string; title: string; description: string;
  category: ComplaintCategory; severity: Severity;
  location: { lat: number; lng: number }; district: string; ward: string;
  address: string; evidenceUrls: string[];
}): Complaint {
  const id = `cmp-new-${++_nextComplaintId}`;
  const now = new Date().toISOString();
  const deptId = deptForCategory(data.category);
  const complaint: Complaint = {
    id, ...data,
    status: "submitted",
    assignedDepartment: deptId,
    assignedOfficer: null,
    clusterId: null,
    slaDeadline: slaDeadline(now, data.category, data.severity),
    source: "portal",
    resolutionAttempts: 0,
    createdAt: now,
    updatedAt: now,
    resolvedAt: null,
  };
  _complaints.push(complaint);
  addAudit(data.citizenId, "Complaint Submitted", "complaint", id, `Submitted: ${data.title}`);
  notify();
  apiCall("/api/complaints", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return complaint;
}

export function assignComplaint(complaintId: string, officerId: string, adminId: string) {
  const c = _complaints.find((x) => x.id === complaintId);
  if (!c) return;
  const officer = getUserById(officerId);
  c.assignedOfficer = officerId;
  c.status = "assigned";
  c.updatedAt = new Date().toISOString();
  addAudit(adminId, "Complaint Assigned", "complaint", complaintId, `Assigned to ${officer?.name || officerId}`);
  notify();
  apiCall(`/api/complaints/${complaintId}/assign`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ officerId, adminId }),
  });
}

export function updateComplaintStatus(complaintId: string, status: ComplaintStatus, userId: string) {
  const c = _complaints.find((x) => x.id === complaintId);
  if (!c) return;
  const old = c.status;
  c.status = status;
  c.updatedAt = new Date().toISOString();
  if (status === "resolved" || status === "verification_pending") c.resolvedAt = new Date().toISOString();
  addAudit(userId, "Status Updated", "complaint", complaintId, `Status changed: ${old} → ${status}`);
  notify();
  apiCall(`/api/complaints/${complaintId}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, userId }),
  });
}

export function resolveComplaint(complaintId: string, officerId: string, description: string, proofUrls: string[]) {
  const c = _complaints.find((x) => x.id === complaintId);
  if (!c) return;
  c.status = "verification_pending";
  c.resolutionAttempts += 1;
  c.resolvedAt = new Date().toISOString();
  c.updatedAt = new Date().toISOString();

  const confidence = calculateConfidence(proofUrls.length > 0, description.length, c.resolutionAttempts, true);
  const res: Resolution = {
    id: `res-${++_nextResolutionId}`,
    complaintId, officerId, description, proofUrls,
    citizenVerification: { status: "pending", feedback: null, verifiedAt: null },
    resolutionConfidence: confidence,
    attemptNumber: c.resolutionAttempts,
    createdAt: new Date().toISOString(),
  };
  _resolutions.push(res);
  addAudit(officerId, "Resolution Submitted", "complaint", complaintId, `Marked as resolved with proof. Attempt #${c.resolutionAttempts}.`);
  notify();
  apiCall(`/api/complaints/${complaintId}/resolve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ officerId, description, proofUrls }),
  });
}

export function verifyCitizenResolution(complaintId: string, citizenId: string, verified: boolean, feedback: string) {
  const resolutions = _resolutions.filter((r) => r.complaintId === complaintId);
  const latest = resolutions[resolutions.length - 1];
  if (!latest) return;

  const c = _complaints.find((x) => x.id === complaintId);
  if (!c) return;

  if (verified) {
    latest.citizenVerification = { status: "verified", feedback, verifiedAt: new Date().toISOString() };
    latest.resolutionConfidence = calculateConfidence(latest.proofUrls.length > 0, latest.description.length, latest.attemptNumber, false, true);
    c.status = "verified";
    c.updatedAt = new Date().toISOString();
    addAudit(citizenId, "Resolution Verified", "complaint", complaintId, "Citizen confirmed resolution");
  } else {
    latest.citizenVerification = { status: "disputed", feedback, verifiedAt: new Date().toISOString() };
    latest.resolutionConfidence = 0;
    c.status = "reopened";
    c.updatedAt = new Date().toISOString();
    addAudit(citizenId, "Resolution Disputed", "complaint", complaintId, `Citizen disputed: ${feedback}`);
  }
  notify();
  apiCall(`/api/complaints/${complaintId}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ citizenId, verified, feedback }),
  });
}

function calculateConfidence(hasProof: boolean, descLen: number, attempt: number, isPending: boolean, isVerified = false): number {
  let score = 0;
  if (isVerified) score += 30;
  else if (isPending) score += 15;
  if (hasProof) score += 25;
  if (descLen > 100) score += 15;
  else if (descLen > 50) score += 8;
  score += 15; // assume within SLA for simplicity
  if (attempt === 1) score += 15;
  else if (attempt === 2) score += 5;
  else score -= 5;
  return Math.max(0, Math.min(100, score));
}

export function getResolutionConfidenceLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "High", color: "#22c55e" };
  if (score >= 50) return { label: "Medium", color: "#f59e0b" };
  return { label: "Low", color: "#ef4444" };
}

export const STATUS_CONFIG: Record<ComplaintStatus, { label: string; color: string; bg: string }> = {
  submitted: { label: "Submitted", color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
  acknowledged: { label: "Acknowledged", color: "#60a5fa", bg: "rgba(96,165,250,0.1)" },
  assigned: { label: "Assigned", color: "#818cf8", bg: "rgba(129,140,248,0.1)" },
  in_progress: { label: "In Progress", color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
  resolved: { label: "Resolved", color: "#22c55e", bg: "rgba(34,197,94,0.1)" },
  verification_pending: { label: "Verification Pending", color: "#a78bfa", bg: "rgba(167,139,250,0.1)" },
  verified: { label: "Verified", color: "#10b981", bg: "rgba(16,185,129,0.1)" },
  reopened: { label: "Reopened", color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
  closed: { label: "Closed", color: "#6b7280", bg: "rgba(107,114,128,0.1)" },
};

export const DISTRICT_OPTIONS = [
  "Northwest", "Southwest", "South", "Southeast", "East", "West",
  "Central", "North", "Northeast", "New Delhi", "Shahdara",
];

export const SEVERITY_OPTIONS: Severity[] = ["low", "medium", "high", "critical"];
