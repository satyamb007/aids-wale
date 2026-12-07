# PRD — AIDS WALE (AI & Data Science College Community Platform)

## 1. Product Vision
**AIDS WALE** is a private, class-specific academic community platform exclusively built for Artificial Intelligence and Data Science (AI&DS / AIDS) students of a single college. The visual identity combines a `#050505` dark technical aesthetic, `#B6FF00` neon lime green highlights, and the interactive `ConstellationGrid` canvas background.

**Scope & Data Integrity Boundary:**
- Frontend-first architecture engineered for clean backend integration (`src/services/`).
- **Zero invented student identities, zero hardcoded uploader names, and zero fabricated community statistics.**
- All statistics, member lists, and uploaded academic resources derive exclusively from authenticated/registered user state and administrator-approved records, displaying realistic empty states when no records exist yet.
- Access restrictions are modeled on the frontend and explicitly documented as requiring server-side authentication and authorization before production deployment.

---

## 2. Roles & Access Control Workflow
1. **Public Visitor:** Can view the Landing Page (`/`) and access Login (`/login`), Registration (`/register`), Forgot Password (`/forgot-password`), and Reset Password (`/reset-password`). Cannot access private notes, assignments, student dashboard, community directory, or admin controls.
2. **Pending Student (`status: "pending"`):** Directed to `/pending-approval` after registration; blocked from student dashboard and community resources until approved by the Administrator.
3. **Rejected / Suspended Student (`status: "rejected" | "suspended"`):** Directed to `/access-denied` and blocked from protected resources.
4. **Approved Student (`status: "approved"`):** Full access to Student Dashboard (`/dashboard`), Notes Library (`/notes`), Subjects (`/subjects`), Assignments (`/assignments`), Upload Resources (`/upload`), My Uploads (`/my-uploads`), Community Members (`/community`), and Account Profile (`/profile`).
5. **Administrator (`role: "admin"`):** Exclusive authority to approve, reject, suspend, or reactivate student accounts, inspect full applications, moderate notes/assignments, monitor activity, and configure platform settings via `/admin`.

---

## 3. Modules & Pages
### 3.1 Landing Page (`/`)
- Preserves the approved Hero section (`YOUR BRANCH. YOUR COMMUNITY. YOUR FUTURE.`, badge, subtitle, `EXPLORE NOTES`, `JOIN COMMUNITY`, `ConstellationGrid` canvas).
- Extended sections below the fold:
  1. About AIDS WALE
  2. Platform Features
  3. How Membership Works
  4. Academic Resources Preview
  5. Community Statistics (live from actual records; honest empty/zero-state when none exist)
  6. Recent Uploaded Notes Preview (live from actual uploads; empty state when none exist)
  7. How Students Can Contribute
  8. Footer with navigation links

### 3.2 Authentication & Access Screens
- `/register` — Full Name, College Email, Student ID / PRN, Branch (AI & Data Science), Class / Division, Academic Year, Password, Confirm Password + strength indicator + validation. Submits with `pending` status.
- `/login` — College Email + Password login for registered students + dedicated Frontend Preview Administrator access tab with clear security notice.
- `/forgot-password` & `/reset-password` — Complete frontend password recovery flow.
- `/pending-approval` — `"Your application has been submitted successfully. Your account is waiting for administrator approval."`
- `/access-denied` — Clear status-specific access denial screen.

### 3.3 Student Workspace
- `/dashboard` — Personalized `"Welcome back, <Full Name>!"`, avatar/initials, total available notes, recent uploads, recent assignments, subject categories, quick access, My Uploads, My Profile, community activity.
- `/notes` — Organized by Semester (1–8), Subject, Unit, Resource Type (`Lecture Notes`, `PDF Notes`, `Assignments`, `Question Banks`, `Previous Year Papers`, `Practical Files`, `Study Materials`), Academic Year. Displays `Uploaded by: <Actual Student Name>` and upload date. Includes search, filters, PDF preview modal, and download.
- `/subjects` — Semester-wise subject index with live resource counts.
- `/assignments` — Subject-wise assignments view with preview, download, uploader attribution, and contribution action.
- `/upload` — Drag-and-drop PDF upload with file type/size validation, Semester, Subject, Unit, Category, Academic Year, Description, progress/success/error states, and real uploader attribution.
- `/my-uploads` — Manage resources uploaded by the logged-in user.
- `/community` — Approved classmates directory with search and filters.
- `/profile` — View and edit permitted profile info (never membership approval status).

### 3.4 Administrator Control Center (`/admin`)
Nine dedicated sections:
1. Overview
2. Pending Requests (Approve / Reject / View Full Application)
3. Approved Members (View / Suspend)
4. Rejected Applications (View / Reactivate)
5. Notes Management (Review / Preview / Remove)
6. Assignments Management (Review / Preview / Remove)
7. Member Management (Search, filter, suspend/reactivate)
8. Activity Monitoring (Audit trail)
9. Settings (Platform rules & frontend prototype controls)
