# CloudWise — Cloud Service Model & Cost Advisor

**Problem 2 · Fundamental Cloud Computing (25VA302) · ABES Cloud Hackathon 2026**

CloudWise recommends a cloud service model and deployment model, compares five monthly cost options using the fictional ABES Cloud rate card, and simulates 24-hour elasticity with a one-hour scale-up delay.

## 1. Project overview

- Project: CloudWise
- Student name: `[YOUR FULL NAME]`
- University roll number: `[YOUR ROLL NUMBER]`
- Section: `[YOUR SECTION]`
- Problem chosen: **2 — CloudWise**
- Summary (15 words or fewer): *A cloud advisor for service selection, monthly cost estimation and elastic capacity planning.*

## 2. System parameters

All fixed assessment parameters are centralized in `lib/config.ts`.

| Parameter | Value |
|---|---:|
| Target utilisation | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour |
| Month | 30 days / 720 hours |
| IaaS Small | ₹4/hour, 100 req/s |
| IaaS Medium | ₹8/hour, 200 req/s |
| IaaS Large | ₹16/hour, 400 req/s |
| Reserved IaaS | 40% discount, billed for all 720 hours |
| PaaS | ₹6/hour, 150 req/s |
| SaaS | ₹150/user/month |
| Storage | ₹2/GB-month |
| Data transfer out | ₹5/GB |
| On-premise | ₹2,40,000 amortized over 36 months + ₹3,000/month upkeep |

## 3. Technical architecture

```text
Browser
  |
  | HTTPS
  v
Next.js frontend (Vercel Hobby / PaaS)
  |
  | Next.js Route Handlers (serverless API / PaaS)
  |-- GET  /api/health
  |-- POST /api/estimate
  |-- GET  /api/scenarios
  |-- POST /api/scenarios
  |-- GET  /api/scenarios/:id
  |-- DELETE /api/scenarios/:id
  |
  v
Supabase Postgres (managed database / DBaaS)
  |
  v
scenarios table (JSONB workload snapshots)
```

- **Frontend:** Next.js deployed on Vercel Hobby. The managed platform is a PaaS; the delivered application is a web application.
- **Backend:** Next.js route handlers deployed as serverless functions on Vercel (PaaS/serverless).
- **Database:** Supabase Postgres (managed database service / DBaaS, within the PaaS family).
- **Object storage:** Not required by this problem.
- The estimate endpoint is stateless. Scenario data is stored in Supabase, not server memory or local disk.

### Architecture diagram for submission

Use the diagram above as the source and export it to PNG/PDF using a diagram tool (draw.io, Excalidraw or PowerPoint). The architecture is also documented in this README.

## 4. Proof of zero cost

Approved free-tier services used:
- Vercel Hobby — frontend and serverless API
- Supabase Free — Postgres database
- GitHub — public source repository

**Declaration:** No credit/debit card was entered, no paid plan was started, and no pay-as-you-go resource was enabled. All prices shown inside CloudWise are fictional ABES Cloud simulation values and are not real charges.

## 5. Scaling to 800 users

The default sample workload has 800 users. If 800 users access the application simultaneously, the first potential bottlenecks are serverless function concurrency, database connection/query throughput and free-tier quotas. The app uses stateless API routes and a managed database. A production scale-out plan would add serverless concurrency/instances, connection pooling, caching for read-heavy results, and database capacity monitoring. The free-tier quota may pause or throttle the service rather than automatically incur a bill; no paid upgrade should be enabled for this assessment.

## 6. Setup and API

### Requirements
- Node.js 20 LTS or later
- npm
- A free Supabase project (no card/paid plan)
- A free Vercel account for deployment

### Local setup

```bash
npm install
copy .env.example .env.local
```

Open `.env.local` and set the Supabase project URL and anon key. Create the database table by running `supabase/schema.sql` in the Supabase SQL Editor. Set `ROLL_NO` to your own university roll number.

```bash
npm run dev
```

Open `http://localhost:3000`.

### Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `ROLL_NO` | Your university roll number for `/api/health` |
| `PROBLEM_NO` | Set to `2` |

Never commit `.env.local`. Only commit `.env.example` with placeholder values.

### API endpoints

#### `GET /api/health`
Returns service status, roll number, problem number, commit identifier and timestamp.

#### `POST /api/estimate`
Request JSON:

```json
{
  "name": "College ERP",
  "users": 800,
  "storage": 100,
  "transfer": 200,
  "os": "No",
  "campus": "No",
  "traffic": [20,20,15,10,10,15,30,50,70,90,100,90,80,70,60,50,40,50,70,90,80,60,40,30]
}
```

Returns validated workload, recommendation, five cost breakdowns and elasticity analysis.

#### `GET /api/scenarios`
Lists saved scenarios from Supabase.

#### `POST /api/scenarios`
Saves a workload snapshot to Supabase and returns its shareable scenario ID.

#### `GET /api/scenarios/:id`
Returns one saved scenario.

#### `DELETE /api/scenarios/:id`
Deletes one saved scenario.

## 7. Cost and scaling formulas

- Instances needed = `max(1, ceil(requestsPerSecond / (instanceCapacity × 0.70)))`.
- Scale-up delay: if more instances are needed, the new capacity becomes active from the next hour.
- An SLA breach is recorded if active instances at the start of an hour are fewer than required instances.
- Storage = `storageGB × ₹2`.
- Data transfer = `transferGB × ₹5`.
- Reserved IaaS = selected VM hourly rate × required peak instances × 720 × 60%.
- SaaS = users × ₹150.
- On-premise compute = ₹2,40,000 ÷ 36 + ₹3,000 monthly upkeep.
- PaaS scaling savings compare dynamic hourly instance cost with provisioning the peak instance count for all 720 hours.

## 8. Important links

- Live frontend: `[ADD VERCEL URL]`
- Backend health: `[ADD VERCEL URL]/api/health`
- GitHub repository: `[ADD PUBLIC REPOSITORY URL]`
- Demo video (2–3 minutes): `[ADD UNLISTED VIDEO URL]`
- Architecture diagram: `[ADD PNG/PDF FILE]`

## 9. Test login

No login is required in this assessment demo. Saved scenario URLs are shareable. If authentication is added later, provide a dedicated evaluator test account here.

## 10. Declaration

This project is an individual submission. I will review and understand every file and can explain the implementation in the viva. AI assistance used: ChatGPT for code scaffolding, debugging guidance and documentation; all generated code has to be reviewed, tested and understood by me before submission.

**Student declaration:** I confirm that I am responsible for this work and that all AI tools used are declared.
