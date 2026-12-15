# RCY Volunteer Map — Southern Leyte

An interactive React.js geographic monitoring and volunteer management system designed for the **Philippine Red Cross — Southern Leyte Chapter**. It maps School-Based (RCY) and Community-Based volunteers across Southern Leyte's **19 LGUs (Maasin City + 18 municipalities)**, **500 barangays**, **3 education divisions**, **28 school districts**, and **423 schools** using PSGC polygon boundaries.

## Key Features

- **Interactive PSGC Geographic Map (`Province ↔ Municipality` Drill-Down)**
  - Real municipal and barangay GeoJSON boundaries (`public/geo/`) with zoom, pan, and hover tooltips.
  - **Barangay Mode:** District color-coding (`District 1`–`10` in Maasin City; clustered districts for municipalities), clickable district pills, barangay manpower progress bars, and **0-volunteer gap highlighting**.
  - **School Mode:** Plots schools across Southern Leyte by RCY Council status (*Active Council*, *Inactive*, *Target / No Council*).
- **Divisions, School Districts & 423-School Directory**
  - Tracks **DepEd Division of Southern Leyte**, **DepEd Division of Maasin City**, and **Higher Education / Colleges (CHED)** across 28 school districts.
- **Volunteer & Training Compliance Tracking**
  - Register, edit, inspect, and archive volunteers with multi-category tagging and Red Cross course certification expiry alerts.
- **Excel (`.xlsx` / `.csv`) Import & Reports**
  - Downloadable `.xlsx` templates and instant browser-side parsing via SheetJS (`xlsx`) for both Volunteer Rosters and School Masterlists, plus printable/exportable reports by municipality, school district, and category.
- **Admin Login, RBAC & Chapter Tools**
  - Role-Based Access Control (**Super Admin**, **Chapter Staff**, **Viewer**), user account management, activity audit log, customizable chapter logo, and JSON backup/restore (`localStorage`).

## Tech Stack

- **Frontend:** React 19 + Vite
- **Icons:** `lucide-react`
- **Excel Import/Export:** `xlsx` (SheetJS)
- **Map Data:** Offline PSGC GeoJSON boundaries (`public/geo/`) rendered via interactive SVG projection

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Demo Accounts (Sample Data)
The system ships with pre-seeded sample Southern Leyte volunteer and school data so every module can be tested immediately. Replace sample rosters anytime via **Administration → Excel Import**.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@prc-sl.org` | `admin123` |
| **Chapter Staff** | `staff@prc-sl.org` | `staff123` |
| **Viewer** | `viewer@prc-sl.org` | `viewer123` |
