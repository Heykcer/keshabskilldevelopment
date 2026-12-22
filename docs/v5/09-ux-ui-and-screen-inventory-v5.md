# 09 · UX/UI & Screen Inventory — V5

## 1. Design System (Concept E)
- **Palette:** Ivory `#faf8f2`, Deep Navy `#061c42`, Emerald `#00604d`, Saffron `#ffb518`.
- **Accessibility:** `44px` minimum touch targets, clear `:focus-visible` outlines, high-contrast typography.
- **CSS Architecture:** Page-level CSS Modules (e.g., `homepage.module.css`) rather than fragmented per-section stylesheets.

## 2. Screen Inventory
- **Public:** `/`, `/courses`, `/courses/[slug]`, `/centers`, `/verify`, `/apply`, `/inquire`, `/partner`, `/signin`
- **Student Portal (`/student`):** Sidebar navigation with `Home`, `Applications`, `My Learning`, `Schedule`, `Attendance`, `Exams`, `Results`, `Certificates`, `Help & Notices` + right-hand `Upcoming Dates` & `Notices` rail.
- **Branch Portal (`/branch`):** Role-aware sidebar (`Overview`, `Admissions`, `Batches & Curriculum`, `Attendance`, `Assessments`, `Fees`, `Staff`).
- **Head Office Portal (`/hq`):** Network-wide `Overview`, `Branches` (with drill-down to branch students), `Courses & Curriculum`, `Partnerships`, `Certificates`, `Audit Logs`.
