# CHANGELOG.md — AIDS WALE

All notable changes to the **AIDS WALE** project will be documented in this file.

## [Unreleased]
### Added
- Completed initial workspace and environment inspection (`node v26.13.0`, `npm.cmd 11.20.0`, `git 2.56.0`; workspace directory empty; `constellation-grid.tsx` not present).
- Created foundational project documentation: `PRD.md`, `AGENTS.md`, `DESIGN_SYSTEM.md`, `TASKS.md`, and `CHANGELOG.md`.
- Initialized Vite + React 19 + TypeScript + Tailwind CSS v4 project (`package.json`, `tsconfig*.json`, `vite.config.ts`, `index.html`, `components.json`, `src/index.css`).
- Added base `shadcn/ui` primitives in `src/components/ui/` (`button.tsx`, `badge.tsx`, `card.tsx`, `input.tsx`, `label.tsx`) and `src/lib/utils.ts`.
- Implemented `ConstellationGrid` from scratch at `src/components/constellation-grid.tsx` preserving all 15 physics/visual behaviors in neon green (`#B6FF00`) with DPR handling, zero cumulative context scaling, mobile optimization, `prefers-reduced-motion` support, and full listener/animation cleanup.
- Wired initial React Router shell in `src/App.tsx` and verified clean `tsc -b && vite build`.
- Extended platform architecture with typed models (`src/types/index.ts`), AI & Data Science 8-semester curriculum taxonomy (`src/data/curriculum.ts`), formatting utilities (`src/lib/format.ts`), backend-ready storage service (`src/services/platformService.ts`), and global state/toast provider (`src/context/PlatformContext.tsx`) with zero invented student identities or fake stats.
- Built shared UI & navigation primitives (`Dialog`, `Select`, `Textarea`, `Skeleton`, `EmptyState`, `ConfirmDialog`, `ToastContainer`, `BrandLogo`, role-aware `Navbar`, `Footer`, and responsive collapsible `DashboardLayout`).
- Extended `LandingPage` below the preserved Hero & `ConstellationGrid` with About, Platform Features, How Membership Works, Academic Resources Preview, live-only Community Statistics, Recent Uploaded Notes Preview, How Students Can Contribute, and Footer.
- Implemented complete authentication & access control flow: `RegisterPage`, `LoginPage` (student + frontend preview admin), `ForgotPasswordPage`, `ResetPasswordPage`, `PendingApprovalPage`, `AccessDeniedPage`, `PasswordStrength`, and `ProtectedRoute`.
- Implemented Student Workspace pages: `StudentDashboardPage`, `NotesLibraryPage` (with `ResourceCard`, `ResourceFilters`, and `PdfPreviewModal`), `SubjectsPage`, `AssignmentsPage`, `UploadResourcePage`, `MyUploadsPage`, `CommunityMembersPage`, and `ProfilePage`.
- Implemented 9-section `AdminDashboardPage` (Overview, Pending Requests, Approved Members, Rejected Applications, Notes Management, Assignments Management, Member Management, Activity Monitoring, Settings) with full application review modal and moderation controls.
- Verified clean compilation via `tsc -b && vite build`.
- Configured `.env.local` (excluded via `.gitignore`), installed `@supabase/supabase-js`, initialized `src/lib/supabase.ts` (`isSupabaseConfigured`, `supabase`, `verifySupabaseAuthConnection`), created `src/services/authService.ts`, and connected `PlatformContext` + `RegisterPage`, `LoginPage`, `ForgotPasswordPage`, and `ResetPasswordPage` to Supabase Auth.
- Added `emailRedirectTo` (`${window.location.origin}/auth/callback`) to `authService.signUp()`, pinned Vite dev server to `http://localhost:5173` in `vite.config.ts`, and added `src/pages/AuthCallbackPage.tsx` (`/auth/callback`) to handle PKCE `code` exchange and hash-token email confirmations.
- Initialized Git repository with initial backup commit (`d100a54`, `.env.local` excluded).
- Created idempotent production SQL migration `supabase/migrations/202612070001_initial_schema.sql` (tables `profiles`, `resources`, `activity_logs`, `platform_settings`; signup/privilege-guard/uploader-sync triggers; strict RLS policies; private `academic-resources` Storage bucket) and `supabase/promote_admin.sql`.
- Created `src/services/supabaseDataService.ts`, wired `PlatformContext` to DB-authoritative `public.profiles` + private Storage signed URLs, removed the prototype admin bypass from `LoginPage`, and added route-level `React.lazy` code-splitting in `src/App.tsx`.
- Added database performance indexes in `supabase/migrations/202612070001_initial_schema.sql`, added `vercel.json` for Vercel SPA rewrites, and configured `manualChunks` in `vite.config.ts` (eliminating >500 kB bundle warnings).
- Hardened `202612070001_initial_schema.sql` (trigger-only `activity_logs`, strict `student_id` format check + `student_id_verified`, `is_approved_member()` required on resource/storage deletes, bucket `ON CONFLICT DO UPDATE`, `REVOKE`/`GRANT` on `SECURITY DEFINER` functions) and `promote_admin.sql` (single-account verification).
- Removed old student `/login` page (`LoginPage.tsx` deleted; `/login` redirects to `/register`), added isolated `/admin/login` Google OAuth entry point, added `"Created by Satyam Birari"` founder credit in `Footer.tsx`, updated `handle_new_user()` to safely support OAuth signups, and added post-update row-count verification in `promote_admin.sql`.
- Added non-destructive repair migration `supabase/migrations/202612080001_repair_permissions_and_dynamic_limits.sql` (explicit PostgreSQL `GRANT`s on `public` schema/tables, dynamic `storage.buckets.file_size_limit` sync trigger, safe `auth.users` -> `profiles` backfill), fixed duplicate-email `identities === []` handling in `authService.ts`, surfaced DB errors in `supabaseDataService.ts`/`PlatformContext.tsx`, and synced `AdminDashboardPage.tsx` settings state + Refresh control.

