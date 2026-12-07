# AGENTS.md — AIDS WALE Engineering & Workflow Guidelines

## 1. Documentation-First Workflow
1. **Read before modifying:** Before implementing features or making changes, read `PRD.md`, `DESIGN_SYSTEM.md`, `TASKS.md`, and `CHANGELOG.md`.
2. **Track progress:** Update `TASKS.md` immediately after completing each task.
3. **Log changes:** Record meaningful additions, fixes, and architectural decisions in `CHANGELOG.md`.
4. **Preserve existing functionality:** Never overwrite or delete existing project functionality without explicit user permission.

---

## 2. Tech Stack & Conventions
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + `shadcn/ui` primitives in `src/components/ui/`
- **Icons:** `lucide-react`
- **Routing:** `react-router-dom`
- **Canvas Graphics:** Native HTML5 Canvas API (`src/components/constellation-grid.tsx`)

### Directory Layout
- `src/types/` — Shared TypeScript domain interfaces (`User`, `AcademicResource`, `ActivityEvent`, etc.)
- `src/data/` — Structural AI & DS curriculum taxonomy (Semesters 1–8, subjects, units, categories)
- `src/services/` — Backend-ready persistence & session services (`platformService.ts`)
- `src/context/` — Global application state & toast notifications (`PlatformContext.tsx`)
- `src/components/ui/` — Base UI primitives (Button, Badge, Card, Input, Label, Dialog, Select, Textarea, Skeleton)
- `src/components/constellation-grid.tsx` — Preserved interactive ConstellationGrid canvas
- `src/components/layout/` — Role-aware `Navbar.tsx`, `Footer.tsx`, `DashboardLayout.tsx`, `Sidebar.tsx`
- `src/components/auth/` — `ProtectedRoute.tsx`, `PasswordStrength.tsx`
- `src/components/notes/` — `ResourceCard.tsx`, `ResourceFilters.tsx`, `PdfPreviewModal.tsx`
- `src/components/shared/` — `EmptyState.tsx`, `ConfirmDialog.tsx`, `ToastContainer.tsx`
- `src/pages/` — Route-level page components

---

## 3. Environment Notes (Windows PowerShell)
- `npm.ps1` is blocked by PowerShell ExecutionPolicy on this machine. Always use `npm.cmd` and `npx.cmd`.
- `node` v26.13.0, `npm.cmd` 11.20.0, and `git` 2.56.0 are available.
- For browser preview accessible to the user, start Vite with `BypassSandbox: true` and `IsDaemon: true`.

---

## 4. Critical Constraints
- **Hero & ConstellationGrid Preservation:** Never replace or simplify `ConstellationGrid` (`src/components/constellation-grid.tsx`) or destroy the approved hero section (`YOUR BRANCH. YOUR COMMUNITY. YOUR FUTURE.`) and `#050505` / `#B6FF00` identity.
- **Data Integrity:** Never invent fake student identities, fake uploader names, or fabricated community statistics. Uploader names must always resolve from actual authenticated user profiles; show realistic empty states when no records exist.
- **Security Honesty:** Clearly distinguish frontend prototype state/role gating from real backend authentication and database authorization.
- **No Shortcuts:** Verify `tsc -b && vite build` and check responsive behavior across desktop and mobile viewports before reporting completion.
