# TASKS.md — AIDS WALE Development Tracker

## Phase 0 — Inspection & Documentation Setup
- [x] Inspect workspace (`C:\Users\Satya\Desktop\AIDS WALE`) and verify Node/npm/git tooling
- [x] Confirm absence of original `constellation-grid.tsx` and finalize 15 behavior specs
- [x] Create `PRD.md`, `AGENTS.md`, `DESIGN_SYSTEM.md`, `TASKS.md`, `CHANGELOG.md`

## Phase 1 — Project Scaffold & Frontend Architecture
- [x] Initialize Vite + React + TypeScript project
- [x] Configure Tailwind CSS, design tokens (`#050505`, `#101010`, `#121212`, `#B6FF00`), typography, and base `shadcn/ui` components
- [x] Set up React Router and modular folder architecture
- [x] Align docs & build typed domain models, AI&DS curriculum taxonomy, `platformService`, and `PlatformContext`

## Phase 2 — `ConstellationGrid` Background Component
- [x] Implement `src/components/constellation-grid.tsx` preserving all 15 behaviors in `#B6FF00`
- [x] Apply appropriate `ConstellationGrid` layering on Landing & Auth pages vs subtle/minimal surfaces on dense dashboards

## Phase 3 — Reusable UI, Global Navigation & Extended Landing Page
- [x] Build reusable UI primitives (`Dialog`, `Select`, `Textarea`, `Skeleton`, `Toast`, `ConfirmDialog`, `EmptyState`)
- [x] Build role-aware responsive `Navbar`, `Footer`, `Sidebar`, and `DashboardLayout`
- [x] Extend Landing Page below preserved Hero (About, Features, How Membership Works, Resources Preview, Live Stats, Recent Notes Preview, How Students Contribute, Footer)

## Phase 4 — Authentication & Access Control System
- [x] Build Registration page (Full Name, Email, PRN/ID, Branch, Class/Division, Academic Year, Password, Confirm Password, Strength Indicator)
- [x] Build Login page (Student login + Frontend Prototype Admin access)
- [x] Build Forgot Password, Password Reset, Pending Approval, and Access Denied pages
- [x] Enforce role & approval-status route guards (`ProtectedRoute`)

## Phase 5 — Student Dashboard, Notes Library, Assignments, Upload & Profile
- [x] Build Student Dashboard (`Welcome back, <Actual Name>!`, stats, recent uploads, assignments, subjects, activity)
- [x] Build Notes Library (Semester, Subject, Unit, Resource Type, Academic Year filters, real uploader attribution, PDF Preview Modal, Download, empty states)
- [x] Build Subjects page, Assignments page, Upload Resources page (drag & drop PDF + validation + real uploader link), My Uploads page
- [x] Build Community Members directory (approved members only) and Student Profile (edit permitted fields only)

## Phase 6 — Administrator Control Center (`/admin`)
- [x] Build 9-section Admin Dashboard (Overview, Pending Requests, Approved Members, Rejected Applications, Notes Management, Assignments Management, Member Management, Activity Monitoring, Settings)
- [x] Implement full application inspection modal, Approve/Reject/Suspend/Reactivate workflows, and content moderation

## Phase 7 & 8 — Verification, Responsiveness & QA
- [x] Verify TypeScript (`tsc -b`), production build (`vite build`), and optimized chunk splitting
- [x] Connect `.env.local`, `@supabase/supabase-js`, `src/lib/supabase.ts`, `authService.ts`, and `supabaseDataService.ts`
- [x] Create idempotent SQL schema, RLS policies, triggers, and private Storage bucket migration (`supabase/migrations/202612070001_initial_schema.sql`)
- [x] Add `vercel.json` SPA routing config and remove prototype admin bypass
- [x] Harden SQL triggers/RLS/grants (`202612070001_initial_schema.sql`) and verified single-account `promote_admin.sql`
- [ ] Execute SQL migration in Supabase Dashboard → SQL Editor, promote admin via `supabase/promote_admin.sql`, and run live E2E + RLS verification
- [ ] Push to GitHub and deploy to Vercel with production env vars & Supabase production Redirect URLs
