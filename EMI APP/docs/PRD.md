# 01. Product Requirements Document (`PRD.md`)

**Product:** EMI Desk — EMI & Client Collection Management System  
**Version:** 0.1 (Draft)  
**Status:** In Definition  
**Reference:** [EMI_UI_UX_Design_Specification.md](../EMI_UI_UX_Design_Specification.md)

---

## 1. Problem Statement & Project Vision

### Problem Statement
Collection teams, administrators, and management need a reliable, centralized system to track client EMI portfolios, daily collections, outstanding balances, overdue instalments, payment verification, and follow-up activities. Without a unified operational dashboard, tracking field collections, verifying payments, and maintaining an audit trail across officers and divisions is error-prone and slow.

### Project Vision
**EMI Desk** is a clear, professional financial-operations web application (installable PWA) designed for administrators, management, and collection teams. It prioritizes:
- Real-time visibility into client portfolio size, collection performance, outstanding dues, and overdue EMI.
- Controlled, auditable payment submission and verification workflows.
- Fast daily access to client records, due schedules, follow-ups, and role-scoped reports.

---

## 2. Target Audience & User Personas

| Persona | Primary Responsibilities | Key Needs |
|---|---|---|
| **Administrator** | System configuration, user/role management, team assignments, full oversight | User access control, audit trails, reassignment without losing history, full reporting |
| **Management / Verifier** | Monitoring portfolio health, verifying submitted payments, reviewing reports | KPIs (collections, dues, overdue), verification queue, DO/Division/status-wise reports |
| **Collection Officer / Field Team (DO)** | Collecting payments, logging collections, following up on due/overdue clients | Quick client lookup (C.ID/name/mobile), mobile-friendly payment entry, due schedule, follow-up tracking |

*(Exact role hierarchy and permissions are to be confirmed in business rules.)*

---

## 3. Core Features (MVP)

### 3.1 Dashboard
- **KPI Summary Cards:** Total Clients, Total Collection, Outstanding Dues, Overdue EMI (all BDT formatted with `৳`).
- **Recent Collection Activity:** Table showing Client, C.ID, Payment Date, Amount, Collected By, and Status (`Verified`, `Pending`, `Overdue`, `Due`), with client/C.ID search and status filtering.
- **Quick Actions:** Direct shortcuts to Find Client, Record Payment, Due Schedule, and View Reports.
- **Team Activity Feed:** Recent payment submissions, verifications, and client reassignments.

### 3.2 Clients
- Search by C.ID, client name, or mobile number.
- Filter by DO, Division, Type, and account status.
- Client profile displaying contact info, nominee details (permission-controlled), current assignment, financial summary, payment history, and follow-up history.

### 3.3 Collections
- Find and select a client, displaying current outstanding balance before submission.
- Record payment: amount, payment date, method, reference, and remarks.
- Clear verification state (`Pending` vs. `Verified`).
- Duplicate submission prevention and unique transaction reference generation.
- Audited reversals/adjustments instead of silent deletion of posted financial records.

### 3.4 EMI Schedule
- Views for upcoming, due today, partially paid, paid, and overdue instalments.
- Filter by date, client, DO, and team.
- *(Note: Future instalment generation rules depend on confirmed contractual tenure and schedule policies.)*

### 3.5 Follow-ups
- Track client, assigned officer, next follow-up date, outcome, and notes.
- Preserve full follow-up history and flag overdue follow-up actions.

### 3.6 Reports
- Month-wise and year-wise collection reports.
- DO-wise, Division-wise, and status-wise breakdowns.
- Outstanding and overdue reports.
- Permission-scoped data export.

### 3.7 Team & Assignments
- Current client-to-officer assignment and full assignment history.
- Reassignment without erasing previous ownership.
- Team-scoped access based on approved roles.

### 3.8 User Management
- Manage approved users, roles, access scope, and active/inactive state.
- Audit trail for permission changes.

---

## 4. Nice-to-Have / Post-MVP Features
- Receipt generation and downloadable/printable payment receipts.
- Offline-capable PWA caching for non-sensitive UI shell (sensitive financial data must not be cached by default).
- Automated reminders/notifications for upcoming or overdue EMIs and follow-ups.

---

## 5. Success Metrics & Business Goals
- **Operational Visibility:** 100% of daily collections logged with a traceable transaction ID and verification status.
- **Financial Integrity:** Zero silent edits or deletions of posted financial records; clear separation between submitted and verified payments.
- **Usability:** Collection officers can look up a client and record a payment on desktop or mobile in minimal steps.
- **Security:** All authentication, authorization, and spreadsheet/Drive credentials enforced server-side.

---

## 6. Confirmed Business Rules
1. **Payment Approval Policy (Hybrid):** Field officer submissions remain `Pending` until verified; Admin entries are auto-verified (`Verified`) and update the official financial ledger.
2. **Role Hierarchy & Access Scope:** Supports **Admin** (full access, user/role management, reassignments, payment verification) and **Field Officer / DO** (assigned clients, payment submission, follow-ups).
3. **EMI Tenure & Schedule Rules:** Flexible/custom schedule per client with manual due dates and amounts.
4. **Legacy Balance Reconciliation:** To be aligned with the existing Excel database structure (`EMI_DB_1460_Type_Name_Fixed.xlsx`).
