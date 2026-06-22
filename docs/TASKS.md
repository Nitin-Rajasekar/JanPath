# JanPath — Implementation Tasks

## Phase 1: Project Setup

- [ ] Initialize Next.js 14 project with App Router
- [ ] Install dependencies: mongoose, express, bcryptjs, jsonwebtoken, multer, cors, dotenv
- [ ] Install dev dependencies: tailwindcss, leaflet, react-leaflet, recharts
- [ ] Configure Tailwind CSS
- [ ] Set up project folder structure:
  ```
  janpath/
  ├── src/
  │   ├── app/              # Next.js App Router pages
  │   │   ├── (citizen)/    # Citizen portal routes
  │   │   ├── (officer)/    # Officer dashboard routes
  │   │   ├── (admin)/      # Department admin routes
  │   │   ├── (cm)/         # CM dashboard routes
  │   │   └── api/          # API routes
  │   ├── components/       # Shared React components
  │   ├── lib/              # Utility functions, DB connection
  │   ├── models/           # Mongoose models
  │   ├── services/         # Business logic services
  │   └── middleware/       # Auth, RBAC, audit middleware
  ├── public/               # Static assets
  ├── scripts/              # Seed data scripts
  └── docs/                 # Documentation
  ```
- [ ] Set up MongoDB connection utility (`src/lib/db.js`)
- [ ] Set up environment variables (.env.local):
  - MONGODB_URI
  - JWT_SECRET
  - NEXT_PUBLIC_APP_URL
- [ ] Create .env.example with placeholder values
- [ ] Add .gitignore (node_modules, .env.local, uploads/)
- [ ] Verify dev server starts cleanly

---

## Phase 2: Database Models

- [ ] Create User model (`src/models/User.js`)
  - Fields: name, email, phone, passwordHash, role (enum), department (ref), district, isActive
  - Indexes: email (unique), role + department compound
- [ ] Create Department model (`src/models/Department.js`)
  - Fields: name, code, categories[], districts[], slaHours (per severity), contact info
  - Index: code (unique)
- [ ] Create Complaint model (`src/models/Complaint.js`)
  - Fields: citizenId, title, description, category (enum), subcategory, severity (enum), location (GeoJSON Point), district, ward, address, evidenceUrls[], status (enum with full state machine), assignedDepartment, assignedOfficer, clusterId, slaDeadline, source, resolutionAttempts
  - Indexes: location (2dsphere), status + district, category + createdAt, clusterId, assignedOfficer + status, citizenId
- [ ] Create Cluster model (`src/models/Cluster.js`)
  - Fields: title, category, district, ward, center (GeoJSON Point), radius, complaintIds[], complaintCount, status (seedling/active/monitoring/closed), impactScore (total + breakdown object), recommendation (action + resourceType + estimatedDays), estimatedAffectedCitizens, timeline (first/last/peakRate/currentRate), resolution (counts + progress + avgConfidence)
  - Indexes: impactScore.total (descending), center (2dsphere), category + district + status, status
- [ ] Create Resolution model (`src/models/Resolution.js`)
  - Fields: complaintId, officerId, description, proofUrls[], citizenVerification (status enum + feedback + verifiedAt), resolutionConfidence, attemptNumber
  - Index: complaintId
- [ ] Create AuditLog model (`src/models/AuditLog.js`)
  - Fields: userId, userRole, action (enum), entityType (enum), entityId, details (object), ipAddress, timestamp
  - Indexes: entityType + entityId, userId + timestamp, timestamp
- [ ] Create Escalation model (`src/models/Escalation.js`)
  - Fields: entityType, entityId, fromRole, toRole, reason (enum), status, escalatedBy, notes
  - Index: status + createdAt
- [ ] Validate all models load without errors

---

## Phase 3: Authentication & Roles

- [ ] Create auth utility functions (`src/lib/auth.js`)
  - hashPassword, comparePassword (bcrypt)
  - generateToken, verifyToken (JWT)
- [ ] Create auth middleware (`src/middleware/auth.js`)
  - Extract and verify JWT from Authorization header
  - Attach user to request
- [ ] Create RBAC middleware (`src/middleware/rbac.js`)
  - Role-based route protection
  - Supported roles: citizen, officer, dept_admin, cm_office, cm
- [ ] Create audit middleware (`src/middleware/audit.js`)
  - Auto-log actions to AuditLog collection
  - Capture userId, action, entity, details, timestamp
- [ ] Build API: POST `/api/auth/register`
  - Fields: name, email, phone, password, role
  - Hash password, create user, return JWT
- [ ] Build API: POST `/api/auth/login`
  - Validate credentials, return JWT + user role
- [ ] Build API: GET `/api/auth/me`
  - Return current user profile from token
- [ ] Create login page (`src/app/login/page.js`)
- [ ] Create registration page (`src/app/register/page.js`)
- [ ] Implement client-side auth context/provider
- [ ] Add role-based route protection on frontend (redirect unauthorized users)
- [ ] Test: register user for each role, login, verify access restrictions

---

## Phase 4: Complaint Management

### Complaint Submission (Citizen)

- [ ] Build API: POST `/api/complaints`
  - Accept: title, description, category, severity, location (lat/lng), address, evidence (file upload)
  - Auto-assign district and ward from coordinates
  - Calculate SLA deadline based on category + severity + department SLA config
  - Set status to "submitted"
  - Log to audit trail
  - Trigger cluster matching (call clustering service)
- [ ] Build API: GET `/api/complaints/my`
  - Return complaints for the authenticated citizen
  - Include status, cluster info, resolution info
- [ ] Build file upload endpoint: POST `/api/upload`
  - Accept image files (jpg, png, webp)
  - Store in /uploads directory
  - Return file URL
- [ ] Create citizen complaint form page
  - Category dropdown
  - Description text area
  - Map pin location selector (Leaflet)
  - Photo upload
  - Severity selector
- [ ] Create citizen "My Complaints" page
  - List of own complaints with status badges
  - Click to view detail

### Complaint Assignment (Department Admin)

- [ ] Build API: GET `/api/complaints/department`
  - Return complaints assigned to the admin's department
  - Filter by status, severity, district
  - Sort by SLA deadline (most urgent first)
- [ ] Build API: PATCH `/api/complaints/:id/assign`
  - Assign complaint to an officer
  - Update status to "assigned"
  - Log to audit trail
- [ ] Build API: GET `/api/officers/department`
  - Return officers in the admin's department
  - Include assigned complaint count per officer
- [ ] Create department admin dashboard page
  - Complaint queue with filters
  - Officer list with assignment counts
  - Assign complaint to officer action

### Complaint Handling (Officer)

- [ ] Build API: GET `/api/complaints/assigned`
  - Return complaints assigned to the authenticated officer
  - Include parent cluster info
- [ ] Build API: PATCH `/api/complaints/:id/status`
  - Update status: acknowledged, in_progress
  - Log to audit trail
- [ ] Create officer dashboard page
  - List of assigned complaints
  - Status update actions
  - SLA countdown display

### Complaint State Machine

- [ ] Implement state transition validation
  - submitted → acknowledged (officer)
  - acknowledged → assigned (dept_admin)
  - assigned → in_progress (officer)
  - in_progress → resolved (officer, triggers Resolution flow)
  - resolved → verification_pending (system, automatic)
  - verification_pending → verified (citizen)
  - verification_pending → reopened (citizen disputes)
  - verified → closed (system, after 48h if high confidence)
  - reopened → assigned (returns to queue)
- [ ] Reject invalid transitions with clear error messages

---

## Phase 5: Civic Intelligence Engine

### Clustering Service

- [ ] Create clustering service (`src/services/clusteringService.js`)
- [ ] Implement `matchOrCreateCluster(complaint)`:
  - Query existing clusters: same category, within 500m (geo query), last complaint within 7 days
  - If match found: add complaint to closest matching cluster, recalculate center as centroid
  - If no match: create new seedling cluster with this complaint
  - Update cluster complaint count and timeline
- [ ] Implement `updateClusterStatus(cluster)`:
  - If complaintCount >= 3 and status is seedling → set to active
  - If all complaints resolved and status is active → set to monitoring
  - If monitoring for 14 days with no new complaints → set to closed
  - If new complaint during monitoring → set back to active
- [ ] Implement `recalculateClusterCenter(cluster)`:
  - Compute centroid of all complaint coordinates
  - Update radius as max distance from center to any complaint

### Impact Scoring Service

- [ ] Create impact scoring service (`src/services/impactScoringService.js`)
- [ ] Implement `calculateBaseScore(cluster)`:
  - Cluster size score: min(10, complaints * 2)
  - Affected citizens score: calculate estimated_citizens, then min(15, estimated / 500)
  - Severity score: critical=15, high=10, medium=5, low=2
- [ ] Implement `calculateUrgencyMultiplier(cluster)`:
  - time_factor: min(0.6, days_unresolved / (sla_days * 2))
  - growth_factor: min(0.5, new_complaints_last_48h / 10)
  - sla_breach_factor: based on breach percentage
  - Total: 1.0 + sum of factors (capped at 2.5)
- [ ] Implement `calculateContextBonus(cluster)`:
  - Essential service check (+8)
  - Critical infrastructure proximity (+6 max): query nearby schools, hospitals, metro
  - Repeat pattern (+3): check for resolved clusters at same location in last 90 days
  - Department risk (+3): check department's historical resolution rate
- [ ] Implement `calculateImpactScore(cluster)`:
  - Combine: (base * urgency) + context
  - Normalize to 0-100
  - Return total + full breakdown object for explainability
- [ ] Implement `generateScoreExplanation(breakdown)`:
  - Convert breakdown object into human-readable explanation array
- [ ] Implement `estimateAffectedCitizens(cluster)`:
  - complaint_count * category_multiplier * density_factor
- [ ] Store category multipliers and density factors as config constants

### Recommendation Service

- [ ] Create recommendation service (`src/services/recommendationService.js`)
- [ ] Implement `generateRecommendation(cluster)`:
  - Select template based on category
  - Fill in location details
  - Estimate resolution time based on severity and category averages
  - Return: { action, resourceType, estimatedResolutionDays }
- [ ] Define recommendation templates as config (easy to add new categories)

### Scoring API

- [ ] Build API: GET `/api/clusters`
  - Return active clusters sorted by impact score (descending)
  - Include full breakdown and recommendation
  - Support filters: district, category, min score
- [ ] Build API: GET `/api/clusters/:id`
  - Return cluster detail with all complaints, timeline, score breakdown
- [ ] Build API: POST `/api/clusters/:id/recalculate`
  - Force recalculation of a cluster's impact score
  - Admin/CM only
- [ ] Create a recalculation trigger:
  - On new complaint added to cluster
  - On complaint status change
  - On complaint resolution

### Critical Infrastructure Data

- [ ] Create infrastructure config (`src/lib/infrastructure.js`)
  - List of Delhi schools with coordinates (seeded, 20-30 entries)
  - List of Delhi hospitals with coordinates (seeded, 15-20 entries)
  - List of Delhi metro stations with coordinates (seeded, 20-30 entries)
- [ ] Implement `findNearbyInfrastructure(location, radiusMeters)`:
  - Return list of infrastructure within radius
  - Used by context bonus calculation

---

## Phase 6: CM Dashboard

### Main Dashboard Page

- [ ] Create CM dashboard page (`src/app/(cm)/dashboard/page.js`)
- [ ] Build Pulse Bar component:
  - Active clusters count
  - Critical clusters count
  - Resolved today count
  - Total open complaints count
- [ ] Build Cluster Card component:
  - Rank number
  - Title (auto-generated from category + location)
  - Impact score with visual bar (colored by severity: red >80, orange >50, yellow >30, green <30)
  - Key stats: affected citizens, complaint count, growth rate, age
  - Tags: essential service, near school/hospital, SLA breached, repeat issue
  - Recommended action text
  - Action buttons: View Details, Assign, Escalate
- [ ] Build cluster cards list (scrollable, sorted by impact score descending)
- [ ] Build API: GET `/api/dashboard/cm`
  - Return aggregated dashboard data:
    - Top clusters (active, sorted by score)
    - Pulse stats
    - Department health scores
- [ ] Ensure dashboard is mobile-responsive (cards stack vertically on mobile)

### District Map

- [ ] Build Delhi district map component using Leaflet
  - Delhi boundary outline
  - Cluster hotspots as circles
  - Circle size proportional to impact score
  - Circle color by category (electricity=yellow, water=blue, roads=gray, sanitation=green, etc.)
  - Click circle → scroll to corresponding cluster card
  - Hover → show cluster title and score tooltip
- [ ] Load cluster geo data from API

### Department Health Section

- [ ] Build API: GET `/api/dashboard/department-health`
  - For each department calculate:
    - Resolution rate (resolved / total in last 30 days)
    - Average resolution time
    - SLA compliance percentage
    - Open complaint count
  - Return as health score (0-100)
- [ ] Build department health cards component
  - Department name
  - Health score with progress bar
  - Key metric: resolution rate percentage

### Cluster Detail Page

- [ ] Create cluster detail page (`src/app/(cm)/clusters/[id]/page.js`)
- [ ] Impact Score Breakdown component:
  - Visual breakdown of each scoring component
  - Show the "WHY THIS SCORE" explanation
- [ ] Complaints list within cluster:
  - Each complaint: title, status, severity, SLA status, assigned officer
  - Click to view complaint detail
- [ ] Resolution progress bar:
  - resolved / total complaints percentage
- [ ] Cluster timeline:
  - Growth chart (complaints over time)
  - Key events (created, escalated, etc.)
- [ ] Assigned officers list

### Complaint Detail Page

- [ ] Create complaint detail page (`src/app/(cm)/complaints/[id]/page.js`)
  - Citizen info (name, contact)
  - Description and evidence images
  - Location on mini-map
  - Status timeline
  - Assignment history
  - Resolution proof (if resolved)
  - Citizen verification status
  - Full audit trail

---

## Phase 7: Resolution Assurance Layer

### Resolution Submission (Officer)

- [ ] Build API: POST `/api/complaints/:id/resolve`
  - Require: at least 1 proof image URL, description (min 50 chars)
  - Create Resolution document
  - Set complaint status to "verification_pending"
  - Increment complaint resolutionAttempts
  - Log to audit trail
  - Notify citizen (in-app notification for MVP)
- [ ] Add resolution form to officer dashboard
  - Photo upload
  - Description text area (with character count, min 50)
  - Submit button

### Citizen Verification

- [ ] Build API: POST `/api/complaints/:id/verify`
  - Citizen can verify or dispute
  - If verified: set verification status, keep complaint as "verified"
  - If disputed: set verification status, reopen complaint, log reason
  - Log to audit trail
- [ ] Create citizen verification page/modal
  - Show resolution proof (photos + description)
  - "Confirm Fixed" button
  - "Not Fixed" button with reason text field

### Resolution Confidence Calculation

- [ ] Create resolution confidence service (`src/services/resolutionService.js`)
- [ ] Implement `calculateConfidence(resolution, complaint)`:
  - Citizen verified: +30, Auto-verified: +15
  - Proof uploaded: +25
  - Description > 100 chars: +15
  - Within SLA: +15, Within 2x SLA: +5
  - First attempt: +15, Second: +5, Third+: -5
  - Return score 0-100
- [ ] Implement auto-verification logic:
  - If citizen hasn't responded in 72 hours → auto-verify with reduced confidence
  - Create a check mechanism (can be run via API call or cron-like endpoint)
- [ ] Implement confidence-based actions:
  - High (80-100): mark for auto-close after 48h
  - Medium (50-79): flag for department admin review
  - Low (0-49): flag for CM office review
- [ ] Update cluster scores when resolution status changes

### Escalation

- [ ] Build API: POST `/api/complaints/:id/escalate`
  - Create escalation record
  - Change complaint visibility to CM office
  - Log to audit trail
- [ ] Build API: POST `/api/clusters/:id/escalate`
  - Escalate entire cluster to CM office
- [ ] Add escalation button to CM dashboard cluster cards
- [ ] Add escalation indicators on department admin view

---

## Phase 8: Polish & Demo Data

### Seed Data Generator

- [ ] Create seed script (`scripts/seed.js`)
- [ ] Seed departments:
  - Electricity (BSES/Tata Power), Water (DJB), Roads (PWD), Sanitation (MCD), Law Enforcement (Delhi Police), Public Transport (DTC), Healthcare (Directorate of Health Services), Building/Construction (MCD)
- [ ] Seed users:
  - 5 citizens with varied districts
  - 2-3 officers per department
  - 1 admin per department
  - 1 CM office user
  - 1 CM user
- [ ] Seed complaints (200+ entries):
  - Spread across 8-10 Delhi districts
  - Use real district names: Northwest, South, Central, East, West, Northeast, Southeast, Southwest, New Delhi, Shahdara, North
  - Realistic descriptions per category
  - Mix of statuses across the state machine
  - Spread over 2-4 weeks of simulated time
  - Geo-coordinates within actual Delhi boundaries
- [ ] Seed clusters (15-20):
  - Auto-generated by running complaints through clustering service
  - Ensure variety: 3-4 high score (>80), 5-6 medium (40-80), rest low
  - At least 1 critical electricity cluster near a school (demonstrates hero feature)
  - At least 1 water supply cluster showing rapid growth
  - At least 1 cluster in monitoring status (recently resolved)
  - At least 1 cluster with low resolution confidence (flagged)
  - At least 1 repeat pattern cluster
- [ ] Seed resolutions for resolved complaints:
  - Mix of verified, disputed, and pending
  - Include proof URLs (placeholder images)
- [ ] Seed audit log entries for realistic activity trail
- [ ] Create npm script: `npm run seed`
- [ ] Create npm script: `npm run seed:reset` (drop and re-seed)

### MCD311 Mock Adapter

- [ ] Create mock adapter (`src/services/mcd311Adapter.js`)
  - getMCD311Complaints(): return realistic mock complaints
  - syncDepartments(): return department mapping
  - getComplaintStatus(): return mock status
- [ ] Ensure app works fully without adapter (manual fallback mode)

### UI Polish

- [ ] Consistent color scheme across all dashboards
  - Primary: Government blue (#1e3a5f)
  - Accent: Saffron (#ff9933)
  - Critical: Red (#dc2626)
  - Success: Green (#16a34a)
- [ ] Loading states for all data-fetching pages
- [ ] Empty states for dashboards with no data
- [ ] Error handling and user-friendly error messages
- [ ] Mobile responsiveness:
  - CM dashboard: cards stack vertically, map goes full-width
  - Citizen portal: fully mobile-friendly
  - Officer dashboard: usable on tablet
- [ ] Add JanPath logo and branding to all pages

### Final Testing

- [ ] Run full seed data
- [ ] Walk through citizen flow: submit complaint → see status
- [ ] Walk through officer flow: see assignment → update status → resolve with proof
- [ ] Walk through admin flow: see queue → assign to officer → monitor
- [ ] Walk through CM flow: see ranked clusters → drill into detail → view breakdown
- [ ] Walk through resolution flow: officer resolves → citizen verifies/disputes
- [ ] Verify impact scores are calculating correctly
- [ ] Verify cluster ranking updates when new complaints arrive
- [ ] Verify mobile responsiveness on CM dashboard
- [ ] Test with empty database (graceful empty states)
- [ ] Test with only 1-2 complaints (seedling clusters handled properly)
