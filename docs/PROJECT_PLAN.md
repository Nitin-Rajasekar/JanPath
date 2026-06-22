# JanPath — Project Plan

## Product Vision

JanPath is a Chief Minister Governance Intelligence Platform.

It converts thousands of fragmented citizen complaints into a ranked list of actions ordered by citizen impact. The CM sees "Top Actions To Take" — not "Top Complaints."

**One-Line Pitch:** JanPath doesn't show the CM what's broken. It shows her what to fix next.

### Core Flow

```
Citizen files complaint
    → System classifies and geo-tags
    → Complaint joins a cluster (or seeds a new one)
    → Cluster's Citizen Impact Score recalculates
    → CM dashboard re-ranks all clusters
    → CM sees ranked action cards with recommendations
    → Officer resolves → uploads proof → citizen verifies
    → Cluster score drops → falls off the priority list
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14+ (App Router), Tailwind CSS, Leaflet (maps) |
| Backend | Node.js + Express, REST API |
| Database | MongoDB (with 2dsphere geospatial indexes) |
| Cache | Redis (dashboard aggregations, score cache) |
| Auth | JWT + bcrypt, role-based access control |
| File Storage | Local `/uploads` directory (abstracted via StorageService for future S3 swap) |

**Architecture:** Monolith with service-layer separation. Services are organized as separate modules (`/services/complaint.js`, `/services/clustering.js`, etc.) for future extraction into microservices if needed.

---

## User Roles

### Citizen
- Submit complaints (category, location via map pin, description, photo)
- View own complaints and their status
- Verify or dispute resolutions when notified

### Officer
- View assigned complaints within a cluster
- Update status: Acknowledged → In Progress → Resolved
- Upload resolution proof (photo + description)

### Department Admin
- View department's complaint queue
- Assign complaints to officers
- Monitor department performance (resolution rate, avg time, SLA compliance)

### CM Office
- Monitor escalations
- Review low-confidence resolutions
- Generate reports

### Chief Minister
- Governance intelligence dashboard
- Ranked cluster action cards
- District geo-map with hotspots
- Department health overview
- Drill-down into cluster details

---

## Primary Hero Feature: Civic Intelligence Engine

### Pipeline

```
New Complaint Arrives
    ↓
STEP 1: Classify — Category + Severity (rule-based lookup)
    ↓
STEP 2: Geo-Tag — District + Ward (from coordinates)
    ↓
STEP 3: Match Cluster — Find existing cluster OR create new one
    ↓
STEP 4: Score Cluster — Recalculate impact for affected cluster
    ↓
STEP 5: Rank — Re-sort all active clusters by impact score
    ↓
STEP 6: Recommend — Generate action text for top clusters
```

### Cluster Matching Rules

A new complaint joins an existing cluster if ALL three conditions are met:

1. **Same category** (e.g., both are "electricity")
2. **Within 500m radius** of the cluster center (geo distance)
3. **Within 7-day window** of the cluster's most recent complaint

If no match, a new cluster is created with this complaint as the seed.

When a complaint joins a cluster, the cluster center recalculates as the centroid of all complaint locations.

**Edge cases:**
- Complaint within range of two clusters of same category → join the closer one
- Cluster with no new complaints in 14 days and all resolved → mark as `resolved`
- Minimum cluster size to appear on CM dashboard: 3 complaints (below 3 = seedling, not shown to CM)

### Cluster Lifecycle

```
1st complaint → SEEDLING (1-2 complaints, not shown to CM)
                    ↓ 3rd complaint arrives
                ACTIVE (3+ complaints, visible on CM dashboard)
                    ↓ all complaints resolved
                MONITORING (resolved, watching for recurrence, 14-day window)
                    ↓ no new complaints in 14 days
                CLOSED (archived, used for repeat pattern detection)

If new complaint matches during MONITORING → back to ACTIVE
```

### Action Recommendation Templates

Template-based, deterministic, no AI hallucination risk.

| Category | Action Template |
|---|---|
| Electricity | Deploy electrical repair team to [location] |
| Water Supply | Dispatch water supply restoration unit to [location] |
| Roads | Schedule road repair crew for [location] |
| Sanitation | Assign sanitation and cleanup team to [location] |
| Law Enforcement | Coordinate with local police station in [location] |
| Public Transport | Escalate to transport authority for [location] |
| Healthcare | Alert district health officer for [location] |
| Building/Construction | Dispatch building inspection team to [location] |

---

## Citizen Impact Score

### Design Principles

1. Explainable — every point traces to a human-readable reason
2. Deterministic — same inputs = same score
3. Time-sensitive — score grows as issues age
4. Manipulation-resistant — based on citizen and system data, not officer-reported data
5. Configurable — weights adjustable by CM office without code changes

### Formula

#### Phase 1: Base Score (0-40 points)

| Component | Max Points | Calculation |
|---|---|---|
| Cluster Size | 10 | `min(10, complaints * 2)` — caps at 5+ complaints |
| Affected Citizens Estimate | 15 | `min(15, estimated_citizens / 500)` — caps at 7500+ |
| Severity | 15 | critical=15, high=10, medium=5, low=2 |

**Affected Citizens Estimate:**

```
estimated_citizens = complaint_count * category_multiplier * density_factor
```

Category multipliers:
- Electricity: 80 (one transformer affects many)
- Water: 60 (one pipeline affects a zone)
- Roads: 40 (one road used by many)
- Sanitation: 30 (localized impact)
- Healthcare: 50 (health facility affects surrounding area)
- Law Enforcement: 10 (usually individual)
- Public Transport: 70 (route affects many commuters)
- Building/Construction: 20 (localized)

Density factor: derived from ward population density (seeded data). Range: 0.5 (low) to 2.0 (high).

#### Phase 2: Urgency Multiplier (1.0x - 2.5x)

```
urgency = 1.0 + time_factor + growth_factor + sla_breach_factor
```

| Factor | Range | Calculation |
|---|---|---|
| time_factor | 0.0 - 0.6 | `min(0.6, days_unresolved / (sla_days * 2))` |
| growth_factor | 0.0 - 0.5 | `min(0.5, new_complaints_last_48h / 10)` |
| sla_breach_factor | 0.0 - 0.4 | 0.0 if within SLA, 0.2 if breached <50%, 0.4 if breached >50% |

#### Phase 3: Context Bonus (0-20 points)

| Component | Points | Condition |
|---|---|---|
| Essential service | 8 | electricity, water, healthcare, public transport |
| Critical infrastructure proximity | 6 | Within 500m of: hospital (+3), school (+2), metro (+1) |
| Repeat pattern | 3 | Same location had a resolved cluster in last 90 days |
| Department risk | 3 | Department's historical resolution rate < 50% |

#### Final Calculation

```
raw_score = (base_score * urgency_multiplier) + context_bonus
final_score = min(100, round(raw_score))
```

### Explainability Output Example

```
Impact Score: 95/100

WHY THIS SCORE:
├─ 73 complaints affecting ~4,200 citizens     [Base: 35/40]
├─ Growing at 12/day                           [Urgency: x2.1]
├─ 6 days unresolved (SLA: 24h, breached 6x)  [Urgency: x2.1]
├─ Essential service (Electricity)             [+8]
├─ 340m from Rohini Public School              [+2]
└─ Repeat issue (last occurred 45 days ago)    [+3]
```

---

## Secondary Hero Feature: Resolution Assurance Layer

### Resolution Flow

```
Officer clicks "Mark Resolved"
    ↓
MANDATORY: Upload proof (at least 1 photo + description, min 50 chars)
    ↓
Complaint status → "Verification Pending"
    ↓
Citizen receives in-app notification
    ↓
    ├─ Citizen verifies → Resolution Confidence = HIGH
    ├─ Citizen disputes → Complaint REOPENED
    └─ No response in 72h → Auto-verify with REDUCED confidence
    ↓
Resolution Confidence calculated
    ↓
Cluster score recalculated
```

### Resolution Confidence Score (0-100)

| Component | Points | Condition |
|---|---|---|
| Citizen verified | +30 | Citizen explicitly confirmed resolution |
| Auto-verified | +15 | No citizen response in 72 hours |
| Proof uploaded | +25 | At least one photo uploaded |
| Substantive description | +15 | Resolution description > 100 characters |
| Resolved within SLA | +15 | Completed before SLA deadline |
| Resolved within 2x SLA | +5 | Completed before double the SLA |
| First attempt | +15 | No prior resolution attempts |
| Second attempt | +5 | One prior failed attempt |
| Third+ attempt | -5 | Two or more prior attempts (suspicious) |

| Confidence Range | Label | Action |
|---|---|---|
| 80-100 | High | Auto-close after 48 hours |
| 50-79 | Medium | Flag for department admin review |
| 0-49 | Low | Flag for CM office review |

### Anti-Manipulation Defenses

| Attack Vector | Defense |
|---|---|
| Premature closure | Mandatory proof upload. Citizen verification. Low confidence without proof = flagged. |
| Resolution cycling | Audit trail logs all attempts. Confidence drops with repeated attempts. 3+ attempts → auto-escalate. |
| Reassignment ping-pong | Audit trail tracks all assignments with timestamps. Admin dashboard shows reassignment count. |
| SLA timer gaming | SLA clock starts at submission and never resets. Reassignment doesn't reset it. |
| False proof | Citizen verification is the primary defense for MVP. |

---

## Dashboard Hierarchy

### CM Dashboard Layout

```
┌──────────────────────────────────────────────────────────┐
│  JANPATH — CM Governance Intelligence                    │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  LAYER 0: Pulse Bar                                      │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Active Clusters: 23 │ Critical: 4 │ Resolved: 7   │   │
│  └────────────────────────────────────────────────────┘   │
│                                                          │
│  LAYER 1: Top Actions (60% of screen)                    │
│  ┌────────────────────────────────────────────────────┐   │
│  │ #1 Transformer Failures — Rohini Sector 7          │   │
│  │    Impact Score: 95  ████████████████████░░         │   │
│  │    4,200 citizens · Electricity · 73 complaints    │   │
│  │    Growing 12/day · Near school · 6 days old       │   │
│  │    ACTION: Deploy electrical repair team.           │   │
│  │    [View Details]  [Assign]  [Escalate]            │   │
│  ├────────────────────────────────────────────────────┤   │
│  │ #2 Water Supply Disruption — Dwarka Sector 12      │   │
│  │    Impact Score: 88  ██████████████████░░░          │   │
│  │    ...                                             │   │
│  └────────────────────────────────────────────────────┘   │
│                                                          │
│  LAYER 2: District Map (20% of screen)                   │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Delhi map with cluster hotspots                   │   │
│  │  Circle size = impact score                        │   │
│  │  Color = category                                  │   │
│  │  Click circle → jump to cluster card               │   │
│  └────────────────────────────────────────────────────┘   │
│                                                          │
│  LAYER 3: Department Health (20% of screen)              │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Electricity 72% │ Water 51% │ Roads 68%          │   │
│  └────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

### Drill-Down Hierarchy

```
LAYER 1: Cluster Cards (CM's primary view)
    ↓ click "View Details"
LAYER 2: Cluster Detail
    - Impact score breakdown with explainability
    - List of individual complaints in the cluster
    - Resolution progress bar
    - Assigned officers
    - Timeline of cluster growth
    ↓ click individual complaint
LAYER 3: Complaint Detail
    - Citizen info, description, evidence
    - Assignment history
    - Resolution proof (if resolved)
    - Citizen verification status
    - Full audit trail
```

**The rule:** The CM lives in Layer 1. Officers and admins work in Layer 3. The CM drills into Layer 2 only when she needs to understand an issue deeper.

### Other Role Dashboards

**Officer Dashboard:**
- My Assignments (list of individual complaints)
- Each shows: parent cluster, priority, SLA countdown
- Actions: Update status, upload proof

**Department Admin Dashboard:**
- Department overview
- Open complaints by priority
- Officer assignment table (assigned count per officer)
- SLA compliance rate
- Actions: Assign complaints to officers

**Citizen Portal:**
- Submit complaint (simple form with map pin)
- My Complaints (status tracker)
- Verify Resolution (when prompted)

---

## Database Architecture

### Users Collection

```
{
  _id, name, email, phone, passwordHash,
  role: enum [citizen, officer, dept_admin, cm_office, cm],
  department: ObjectId (ref),     // null for citizens and CM
  district: String,               // assigned district
  isActive: Boolean,
  createdAt, updatedAt
}
Indexes: { email: 1 (unique) }, { role: 1, department: 1 }
```

### Departments Collection

```
{
  _id, name, code,
  categories: [String],           // complaint types this dept handles
  districts: [String],
  slaHours: {                     // per severity
    low: 168,
    medium: 72,
    high: 24,
    critical: 4
  },
  contactEmail, contactPhone,
  createdAt
}
Index: { code: 1 (unique) }
```

### Complaints Collection

```
{
  _id, citizenId: ObjectId (ref),
  title, description,
  category: enum [water, electricity, roads, sanitation,
                  law_enforcement, public_transport,
                  healthcare, building_construction, other],
  subcategory: String,
  severity: enum [low, medium, high, critical],
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  district, ward, address,
  evidenceUrls: [String],
  status: enum [submitted, acknowledged, assigned, in_progress,
                resolved, verification_pending, verified,
                reopened, closed],
  assignedDepartment: ObjectId (ref),
  assignedOfficer: ObjectId (ref),
  clusterId: ObjectId (ref),       // parent cluster
  slaDeadline: Date,
  source: enum [portal, mcd311, manual],
  resolutionAttempts: Number,
  resolvedAt, closedAt,
  createdAt, updatedAt
}
Indexes:
  { location: "2dsphere" }
  { status: 1, district: 1 }
  { category: 1, createdAt: -1 }
  { clusterId: 1 }
  { assignedOfficer: 1, status: 1 }
  { citizenId: 1 }
```

### Clusters Collection

```
{
  _id,
  title: String,                    // auto: "[Category] — [Location]"
  category, district, ward,
  center: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  radius: Number,                    // actual spread in meters
  complaintIds: [ObjectId (ref)],
  complaintCount: Number,
  status: enum [seedling, active, monitoring, closed],
  impactScore: {
    total: Number,                   // 0-100
    breakdown: {
      affectedCitizens: { value: Number, score: Number },
      severity: { value: String, score: Number },
      clusterSize: { value: Number, score: Number },
      essentialService: { value: Boolean, score: Number },
      growthRate: { value: Number, score: Number },
      daysUnresolved: { value: Number, score: Number },
      infrastructureProximity: { items: [String], score: Number },
      repeatPattern: { value: Boolean, score: Number },
      slaBreach: { value: Number, score: Number },
      deptRiskFactor: { value: Number, score: Number }
    },
    lastCalculatedAt: Date
  },
  recommendation: {
    action: String,                  // template-generated
    resourceType: String,
    estimatedResolutionDays: Number
  },
  estimatedAffectedCitizens: Number,
  timeline: {
    firstComplaintAt: Date,
    lastComplaintAt: Date,
    peakRate: Number,                // max complaints per day
    currentRate: Number              // complaints in last 48h
  },
  resolution: {
    resolvedCount: Number,
    totalCount: Number,
    progress: Number,                // percentage
    avgConfidence: Number
  },
  createdAt, updatedAt
}
Indexes:
  { "impactScore.total": -1 }
  { center: "2dsphere" }
  { category: 1, district: 1, status: 1 }
  { status: 1 }
```

### Resolutions Collection

```
{
  _id,
  complaintId: ObjectId (ref),
  officerId: ObjectId (ref),
  description: String,
  proofUrls: [String],
  citizenVerification: {
    status: enum [pending, verified, disputed, auto_verified],
    feedback: String,
    verifiedAt: Date
  },
  resolutionConfidence: Number,      // 0-100
  attemptNumber: Number,
  createdAt
}
Index: { complaintId: 1 }
```

### AuditLog Collection

```
{
  _id,
  userId: ObjectId (ref),
  userRole: String,
  action: enum [created, acknowledged, assigned, status_changed,
                escalated, resolved, verified, disputed,
                reopened, closed, score_recalculated],
  entityType: enum [complaint, cluster, resolution, user],
  entityId: ObjectId (ref),
  details: Object,                   // e.g., { from: "assigned", to: "in_progress" }
  ipAddress: String,
  timestamp: Date
}
Indexes:
  { entityType: 1, entityId: 1 }
  { userId: 1, timestamp: -1 }
  { timestamp: -1 }
```

### Escalations Collection

```
{
  _id,
  entityType: enum [complaint, cluster],
  entityId: ObjectId (ref),
  fromRole: String,
  toRole: String,
  reason: enum [sla_breach, citizen_disputed, manual, critical_severity],
  status: enum [pending, acknowledged, resolved],
  escalatedBy: ObjectId (ref),       // userId or null for system
  notes: String,
  createdAt, resolvedAt
}
Index: { status: 1, createdAt: -1 }
```

---

## MCD311 Integration Strategy

### Adapter Pattern

```
IntegrationService
├── getMCD311Complaints()    → returns complaints from MCD311 API
├── syncDepartments()        → syncs department data
└── getComplaintStatus()     → checks external status

MockMCD311Adapter (MVP)
├── Returns realistic mock data
└── Simulates API responses

RealMCD311Adapter (post-MVP)
├── Calls actual MCD311 API
└── Maps response to JanPath schema
```

The system must function fully without MCD311 APIs. The adapter returns mock data in MVP. Swapping to real APIs requires only changing the adapter implementation.

### Manual Fallback

If government APIs are unavailable, officers use the JanPath employee dashboard directly:
- See assigned complaints
- Update status manually
- No dependency on external systems

---

## SLA Framework

Default resolution times by severity:

| Severity | SLA Hours | Example |
|---|---|---|
| Critical | 4 | Gas leak, building collapse, electrocution risk |
| High | 24 | Water supply cut, transformer failure |
| Medium | 72 | Pothole, garbage accumulation |
| Low | 168 (7 days) | Streetlight out, park maintenance |

SLA is configurable per department. SLA clock starts at complaint submission and never resets on reassignment.

---

## Seed Data Strategy

The demo lives or dies on seed data. The Intelligence Engine must have enough data to show meaningful clusters and rankings.

### Seed data targets:
- 200+ complaints across 8-10 Delhi districts
- 15-20 active clusters with varied impact scores
- 5+ departments with varying health scores
- Mix of statuses: submitted, in progress, resolved, verified, disputed
- 3-4 high-impact clusters that clearly demonstrate the ranking system
- At least 1 cluster showing repeat pattern detection
- At least 1 cluster with low resolution confidence (flagged)

### Realistic Delhi data:
- Use real Delhi district names (Northwest, South, Central, East, etc.)
- Use real ward names and approximate coordinates
- Use realistic complaint descriptions for each category
- Complaints should span 2-4 weeks of simulated time
