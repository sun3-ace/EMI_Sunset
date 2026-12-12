# 02. Application & User Flow (`AppFlow.md`)

**Product:** EMI Desk — EMI & Client Collection Management System  
**Version:** 0.1  
**Reference:** [PRD.md](./PRD.md)

---

## 1. Authentication & Entry Flow

1. **App Launch:** User opens the EMI Desk PWA.
2. **Session Check:**
   - If unauthenticated → redirect to **Sign In** screen.
   - User signs in → server-side authentication validates credentials, role (`Admin` or `Field Officer / DO`), and active status.
   - If inactive/unauthorized → show access denied error state.
3. **Role-Based Landing:**
   - Both **Admin** and **Field Officer / DO** land on **Dashboard**, with data and actions scoped to their role permissions.

---

## 2. Core Navigation & Screen Transitions

Primary navigation (Desktop left sidebar / Mobile compact nav):
1. **Dashboard**
2. **Clients**
3. **Collections**
4. **EMI Schedule**
5. **Follow-ups**
6. **Reports**
7. **Team & Assignments** *(Admin)*
8. **User Management** *(Admin)*

---

## 3. Key User Journeys

### 3.1 Dashboard Overview & Quick Triage
1. User views KPI cards: **Total Clients**, **Total Collection**, **Outstanding Dues**, **Overdue EMI**.
2. User scans **Recent Collection Activity** table:
   - Search by Client Name or `C. ID`.
   - Filter by Status (`All`, `Verified`, `Pending`, `Overdue`, `Due`).
3. User clicks a **Quick Action** (`Find Client`, `Record Payment`, `Due Schedule`, `View Reports`) to jump directly to the target module.

### 3.2 Client Lookup & Profile Inspection
1. User opens **Clients**.
2. Searches by `C. ID`, Client Name, or Mobile No, or filters by `D.O Name`, `Division`, `Types`, or `Status`.
3. Selects a client row → opens **Client Profile**:
   - Contact & demographic details (`Mobile No`, `Profession`, `Home District`, `DOB`).
   - Project & share details (`Project Name`, `Share Qty.`, `Sales Price`).
   - Financial summary (`Total Deposit`, `Dues`, `EMI Amount`, `EMI Date`, `Last Deposited Date`).
   - Nominee 1 & Nominee 2 details (permission-controlled).
   - Tabs/sections for **Payment History** and **Follow-up History**.

### 3.3 Record Collection & Hybrid Verification Flow
1. **Submission:**
   - User opens **Collections** (or clicks **Record Payment** from Dashboard/Client Profile).
   - Searches and selects client → system displays current `Dues` and `EMI Amount`.
   - User enters: `Amount`, `Payment Date`, `Method`, `Reference`, `Remarks`.
   - System shows a **Confirmation Modal** with transaction summary.
   - User confirms → system checks for duplicate submission, generates a unique `Transaction ID`, and saves the record:
     - **If Field Officer / DO:** Status is set to `Pending`. Official ledger (`Total Deposit`, `Dues`) is **not** updated yet. Appears in Admin's verification queue.
     - **If Admin:** Status is auto-set to `Verified`. Official ledger (`Total Deposit`, `Dues`, `Last Deposited Date`) updates immediately.
2. **Verification (Admin only):**
   - Admin opens **Collections → Verification Queue** (filtered to `Pending`).
   - Reviews payment details and reference.
   - **Approve:** Status changes `Pending` → `Verified`; `verification_timestamp` is recorded; official ledger updates.
   - **Reject / Reverse:** Status changes to `Rejected` / `Reversed` with mandatory reason; logged in audit history (no silent deletion).

### 3.4 EMI Schedule & Overdue Workflow
1. User opens **EMI Schedule**.
2. Switches between views: `Upcoming`, `Due Today`, `Partially Paid`, `Paid`, `Overdue`.
3. Filters by date range, client, `D.O Name`, or team.
4. For flexible/custom schedules, Admin can set or adjust manual due dates and amounts per client.
5. Clicking an overdue/due item allows jumping to **Record Payment** or **Log Follow-up**.

### 3.5 Follow-up Management
1. User opens **Follow-ups** (or logs from Client Profile).
2. Selects client, enters `Next Follow-up Date`, `Outcome`, and `Notes`.
3. System preserves full follow-up history and flags overdue follow-up actions.

### 3.6 Reports & Exports
1. User opens **Reports**.
2. Selects report type: Month-wise, Year-wise, DO-wise, Division-wise, Status-wise, Outstanding, or Overdue.
3. Applies filters and views summary/table.
4. Clicks **Export** (CSV/PDF) — enforced by role permissions.

### 3.7 Team & Assignments / User Management (Admin)
1. **Team & Assignments:** Admin selects a client and reassigns `D.O Name` / `Division`. Previous ownership is preserved in assignment history.
2. **User Management:** Admin adds/edits users, assigns roles (`Admin`, `Field Officer / DO`), sets active/inactive state, and all permission changes are logged.

---

## 4. Edge, Empty & Error States
- **Loading:** Skeleton loaders for KPI cards and tables; disabled submit buttons during API calls.
- **Empty:** Clear empty-state message with reset-filter action when search/filters return 0 rows.
- **Error:** Inline validation errors on forms; toast/banner with retry option on network/Apps Script bridge failure.
- **Duplicate Prevention:** Block double-click/duplicate payment submissions within a short window or matching reference.
