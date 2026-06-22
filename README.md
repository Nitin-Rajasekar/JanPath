# JanPath — CM Governance Intelligence Platform

> **"JanPath doesn't show the CM what's broken. It shows her what to fix next."**

JanPath is a Civic Intelligence Platform built for the Delhi Chief Minister's Office. It converts thousands of fragmented citizen grievances into ranked, actionable clusters — prioritized by citizen impact, not complaint volume.

Built for the **Delhi 2.0 India Innovate 2026** challenge by **Team Hamaraneta**.

---

## Hero Features

### 1. Civic Intelligence Engine
Instead of showing 500 individual complaints, JanPath groups them into **issue clusters** and ranks them by a **Citizen Impact Score (0-100)**.

The score is calculated from 10 factors across 3 phases:
- **Base Impact** — citizens affected, severity, cluster size
- **Urgency Multiplier** — complaint growth rate, time unresolved, deadline breach
- **Context Signals** — essential service bonus, proximity to schools/hospitals/metro, department risk

Every point is explainable — the CM can see exactly why a cluster ranked where it did.

### 2. Resolution Assurance Layer
Officers can't just close complaints. They must:
1. Upload proof (photos of completed work)
2. The citizen verifies or disputes the resolution
3. If disputed, the complaint reopens automatically

This prevents false closures and improves accountability.

### 3. AI-Powered Features (Claude Haiku 4.5)
- **Smart Categorization** — AI auto-suggests category and severity as citizens type their complaint
- **Cluster Summarization** — AI reads all complaints in a cluster and generates a briefing for the CM
- **AI Recommendations** — AI generates specific, actionable recommendations based on actual complaint data

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui |
| Backend | Next.js API Routes, Mongoose ODM |
| Database | MongoDB |
| Maps | Leaflet.js with CartoDB tiles |
| AI | Claude Haiku 4.5 (Anthropic API) |

---

## User Roles

| Role | What they do |
|---|---|
| **CM Office** | View ranked clusters, score breakdowns, AI recommendations, district map, department health, officer ratings, audit trail |
| **Department Admin** | View department complaints, assign to officers, monitor deadlines, see department clusters |
| **Field Officer** | View assigned complaints, update status, submit resolution with proof photos |
| **Citizen** | Submit complaints with photo evidence, track status, verify or dispute resolutions |

---

## Demo Accounts

All accounts use password: `janpath2026`

| Role | Email |
|---|---|
| CM Office | `cm@delhi.gov.in` |
| Dept Admin (Electricity) | `sanjay@bses.in` |
| Field Officer (Electricity) | `vikram@gov.in` |
| Citizen | `priya@example.com` |

---

## Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
# Clone the repo
git clone https://github.com/Nitin-Rajasekar/janpath.git
cd janpath

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your MongoDB URI and Anthropic API key

# Start the dev server
npm run dev

# Seed the database (in another terminal)
curl -X POST http://localhost:3000/api/seed
```

Open **http://localhost:3000** — you'll see the login page with demo accounts.

### Environment Variables

```
MONGODB_URI=mongodb://localhost:27017/janpath
ANTHROPIC_API_KEY=sk-ant-...
```

---

## Architecture

```
Citizen files complaint
    → Auto-classified by AI (category + severity)
    → Stored in MongoDB
    → Grouped into cluster (same category + district)
    → Citizen Impact Score calculated (10 weighted factors)
    → CM dashboard re-ranks all clusters
    → CM sees: "#1 — Electrical Issues, Rohini — Score 80 — 640 citizens affected"
    → Officer resolves → uploads proof → citizen verifies
    → Cluster score drops → falls off priority list
```

### API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/complaints` | GET/POST | List/create complaints |
| `/api/complaints/[id]/assign` | POST | Assign to officer |
| `/api/complaints/[id]/status` | POST | Update status |
| `/api/complaints/[id]/resolve` | POST | Submit resolution |
| `/api/complaints/[id]/verify` | POST | Citizen verify/dispute |
| `/api/clusters` | GET | Get ranked clusters (Civic Intelligence Engine) |
| `/api/dashboard` | GET | Pulse stats + department health |
| `/api/officers/performance` | GET | Officer ratings |
| `/api/ai/categorize` | POST | AI auto-categorization |
| `/api/ai/summarize` | POST | AI cluster summary + recommendation |
| `/api/upload` | POST | File upload |
| `/api/seed` | POST | Seed database with demo data |
| `/api/auth` | POST | Login |
| `/api/users` | GET | List users |
| `/api/departments` | GET | List departments |
| `/api/resolutions` | GET | List resolutions |
| `/api/audit` | GET | Audit trail |

---

## Citizen Impact Score Formula

```
Base Score (0-40):
  Citizens Affected = min(15, estimated_citizens / 500)
  Severity = critical:15, high:10, medium:5, low:2
  Cluster Size = min(10, complaints × 2)

Urgency Multiplier (1.0x - 2.5x):
  Time Factor = min(0.6, days_unresolved / (deadline_days × 2))
  Growth Factor = min(0.5, new_complaints_48h / 10)
  Breach Factor = 0.4 if breached >50%, 0.2 if <50%, 0 if on time

Context Bonus (0-20):
  Essential Service = +8 (electricity, water, healthcare, transport)
  Infrastructure Proximity = +2 per school/hospital/metro within 500m (max +6)
  Department Risk = +2 (default)

Final = min(100, round(Base × Urgency + Context))
```

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # CM Dashboard
│   ├── citizen/              # Citizen portal
│   ├── officer/              # Officer dashboard
│   ├── admin/                # Department admin
│   ├── clusters/[id]/        # Cluster detail
│   ├── integration/          # MCD311 integration page
│   └── api/                  # All API routes
├── components/
│   ├── dashboard/            # CM dashboard components
│   ├── ui/                   # shadcn/ui components
│   ├── login-page.tsx
│   ├── role-switcher.tsx
│   ├── gov-emblem.tsx
│   └── janpath-logo.tsx
├── models/                   # Mongoose models
└── lib/
    ├── db.ts                 # MongoDB connection
    ├── store.ts              # In-memory store + API sync
    ├── mock-data.ts          # Type definitions
    └── role-context.tsx      # Auth context
```

---

## MCD311 Compatibility

JanPath uses an adapter pattern for government API integration. Currently runs with a mock adapter returning realistic data. When real MCD311 APIs become available, swap the adapter — zero code changes to the rest of the system. If APIs go down, the system falls back to manual mode with no downtime.

---

## Team Hamaraneta

Built for the **CM Grievance Dashboard Challenge** — Delhi 2.0 India Innovate 2026.

---

## License

MIT
