# DESIGN_SYSTEM.md — AIDS WALE Visual Language

## 1. Aesthetic Direction
- **Identity:** Precision dark-mode technical platform inspired by Linear, Vercel, and Raycast, tailored uniquely for **AIDS WALE** (AI & Data Science).
- **Principle:** The foreground UI must look extraordinary even with the animated background disabled. The `ConstellationGrid` canvas provides a subtle, living ambient layer underneath without competing for readability.

---

## 2. Color Tokens
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-primary` | `#050505` | Root page canvas & deepest backdrop |
| `--bg-secondary` | `#101010` | Elevated sections, sidebars, panels |
| `--bg-card` | `#121212` | Interactive cards, modals, table surfaces |
| `--accent-primary` | `#B6FF00` | Primary CTAs, active highlights, neon focus indicators, ConstellationGrid energy |
| `--accent-soft` | `rgba(182, 255, 0, 0.14)` / `#9BE000` | Subtle tinted badges, hover fills, soft glows |
| `--text-primary` | `#FFFFFF` | Headings, primary labels, active nav links |
| `--text-secondary` | `#A1A1AA` | Body copy, metadata, secondary descriptions |
| `--border-subtle` | `#262626` | Hairline 1px borders, dividers, card frames |
| `--border-active` | `rgba(182, 255, 0, 0.45)` | Focused inputs, active cards, selected states |

---

## 3. Typography
- **Display / Headings:** Geometric sans (`Space Grotesk` or `Plus Jakarta Sans` / `Inter` tight tracking `-0.03em`) for bold editorial authority.
- **Body / UI:** `Inter` for crisp legibility at dense dashboard and document-library sizes.
- **Technical / Metadata / Hex Labels:** `JetBrains Mono` for Student IDs, file sizes, semester codes, and ConstellationGrid hex coordinate labels.

---

## 4. Surfaces, Borders & Glassmorphism
- **Cards & Panels:** `#121212` with `1px solid #262626`, subtle top-edge inner highlight (`rgba(255,255,255,0.04)`), and controlled neon border transition on interactive hover.
- **Glassmorphism:** Reserved for sticky/floating Navbar (`bg-[#050505]/75 backdrop-blur-xl border-b border-[#262626]/80`) and modal overlays—never overused on dense data tables.
- **Glows:** Restrained radial glow behind primary hero/CTAs (`0 0 32px rgba(182, 255, 0, 0.18)`), never noisy neon shadows.

---

## 5. Layering & Z-Index Architecture
- `z-0`: `ConstellationGrid` fixed canvas layer (`pointer-events-none` on wrapper, global window mouse listeners so interactive nodes react smoothly even behind clickable UI, reduced opacity/vignette overlay on dashboard/notes views for maximum text contrast).
- `z-10`: Page foreground content containers (`relative`).
- `z-30`: Sticky/Fixed Sidebars & Drawers.
- `z-40`: Glassmorphic Top Navbar.
- `z-50`: Modals, PDF Preview Viewer, Command/Search overlays, Toasts.

---

## 6. Motion & Accessibility
- Subtle staggered entrance transitions (`150ms–400ms`, `cubic-bezier(0.16, 1, 0.3, 1)`).
- Respect `@media (prefers-reduced-motion: reduce)` across both CSS transitions and the `ConstellationGrid` animation loop.
- Minimum WCAG AA contrast on all `#FFFFFF` and `#A1A1AA` foreground text over `#050505`, `#101010`, and `#121212`.

