# 06. Execution & Implementation Plan (`Plan.md`)

**Product:** EMI Desk — EMI & Client Collection Management System  
**Version:** 0.1

---

## Phase 1: Data Migration & Backend Foundation
- [ ] Set up Google Sheets workbook with the 7 core tables from `Schema.md`.
- [ ] Write a one-time migration script to import `EMI_DB_1460_Type_Name_Fixed.xlsx` (`Total Clients (ALL)`) into `Clients` (and monthly deposit columns into initial `Collections` history if needed).
- [ ] Build Google Apps Script (GAS) backend endpoints with server-side RBAC (`Admin` vs. `Field Officer / DO`).
- [ ] Set up API bridge server functions to securely proxy requests to GAS without exposing secrets in the browser.

## Phase 2: Core Frontend & Authentication
- [ ] Scaffold installable PWA shell (using `UI_Spec.md` tokens and responsive layout from `emi-dashboard.html`).
- [ ] Implement Sign-In flow and role-based session handling.
- [ ] Connect **Dashboard** KPI cards, Recent Collection Activity table (search + status filter), Quick Actions, and Team Activity feed to live API.

## Phase 3: Clients & Collections (Hybrid Verification)
- [ ] Build **Clients** list (search by `C. ID`/name/mobile; filter by DO, Division, Types, Status) and **Client Profile** view (with permission-controlled Nominee details).
- [ ] Build **Collections** payment submission form with confirmation modal, duplicate prevention, and unique `tx_id`.
- [ ] Implement Hybrid Verification: Field Officer submissions → `Pending`; Admin submissions → auto-`Verified`; Admin Verification Queue to approve/reject/reverse.

## Phase 4: Schedules, Follow-ups & Reports
- [ ] Build **EMI Schedule** module with flexible/custom due dates and amounts (`Upcoming`, `Due Today`, `Partially Paid`, `Paid`, `Overdue`).
- [ ] Build **Follow-ups** module with history preservation and overdue flags.
- [ ] Build **Reports** module (month/year/DO/Division/status/overdue) with permission-scoped exports.

## Phase 5: Admin Controls, Testing & Launch
- [ ] Build **Team & Assignments** (reassignment with preserved history) and **User Management** (roles, active state, audit log).
- [ ] End-to-end testing: verify hybrid approval ledger math, mobile table scrolling, keyboard accessibility, and PWA non-caching of sensitive financial data.
- [ ] Deploy to production and onboard Admin & Field Officers.
