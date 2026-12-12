# EMI Desk — UI/UX Design Specification

**Project:** EMI & Client Collection Management System  
**Deliverables:** `emi-dashboard.html` and this specification  
**Version:** 0.1 — design concept  
**Status:** Static prototype; not connected to live data.

## 1. Design objective

A clear, professional financial-operations interface for administrators, management and collection teams. The dashboard prioritises client portfolio size, collection performance, outstanding balances, overdue EMI, payment verification and quick access to daily workflows.

## 2. Visual direction

| Element | Specification |
|---|---|
| Product name | EMI Desk |
| Style | Modern enterprise finance dashboard |
| Theme | Light |
| Primary navy | `#10243A` |
| Action blue | `#2563EB` |
| Accent teal | `#0F9F91` |
| Page background | `#F3F6FA` |
| Surface | `#FFFFFF` |
| Main text | `#172B42` |
| Secondary text | `#718096` |
| Border | `#E5EBF2` |
| Success / Warning / Danger | `#16845B` / `#C88718` / `#D94B55` |
| Typography | Inter-style system sans-serif |
| Components | Restrained shadows, subtle borders, 8–12px corner radius |

Avoid excessive gradients, decorative animation and oversized charts. Financial information should remain readable and scannable.

## 3. Application shell

### Desktop
- Left sidebar for primary navigation.
- Sticky top bar with page context and signed-in user.
- KPI cards at the top of the dashboard.
- Two-column content area: recent collections and operational panels.

### Mobile
- Replace the desktop sidebar with a compact mobile navigation pattern in the production build.
- Stack dashboard panels vertically.
- Keep data tables horizontally scrollable rather than hiding financial columns.
- Maintain readable type and comfortable touch targets.

## 4. Navigation

1. Dashboard
2. Clients
3. Collections
4. EMI Schedule
5. Follow-ups
6. Reports
7. Team & Assignments
8. User Management

The HTML prototype demonstrates navigation selection and updates the page heading. The other modules are not yet implemented as full screens.

## 5. Dashboard layout

### KPI cards
- Total Clients
- Total Collection
- Outstanding Dues
- Overdue EMI

### Recent Collection Activity
Columns: Client, C.ID, Payment Date, Amount, Collected By, Status. Includes client/C.ID search and status filtering.

### Quick Actions
- Find Client
- Record Payment
- Due Schedule
- View Reports

### Team Activity
A short activity feed for payment submission, payment verification and client reassignment.

**Important:** all figures and names in the HTML are sample placeholders, not real business data.

## 6. Status treatment

Use both colour and text labels; never rely on colour alone.

| Status | Treatment | Intended meaning |
|---|---|---|
| Verified | Green | Payment passed verification |
| Pending | Amber | Awaiting verification |
| Overdue | Red | Due date passed with balance outstanding |
| Due | Blue | Payment is due or needs attention |

The final status model and allowed transitions must be confirmed in the business rules.

## 7. Proposed module UX

### Clients
- Search by C.ID, client name or mobile.
- Filter by DO, Division, Type and account status.
- Client profile with contact, nominee, assignment and financial summary.
- Payment and follow-up history.
- Permission-control sensitive nominee details.

### Collections
- Find and select a client.
- Enter amount, payment date, method, reference and remarks.
- Display current outstanding before submission.
- Show a clear verification state.
- Prevent duplicate submissions and issue a transaction reference.
- Use audited reversals/adjustments rather than silent deletion.

### EMI Schedule
- Upcoming, due today, partially paid, paid and overdue views.
- Filter by date, client, DO and team.
- Do not generate future instalments until contractual tenure and schedule rules are confirmed.

### Follow-ups
- Client, assigned officer, next follow-up date, outcome and notes.
- Preserve the follow-up history and flag overdue actions.

### Reports
- Month-wise and year-wise reports.
- DO-wise, Division-wise and status-wise collection reports.
- Outstanding and overdue reports.
- Export functions must respect user permissions.

### Team & Assignments
- Current assignment and full assignment history.
- Reassignment without erasing previous ownership.
- Team-scoped access based on approved roles.

### User Management
- Approved users, role, access scope and active/inactive state.
- Audit trail for permission changes.

## 8. Financial UX controls

1. Distinguish submitted payments from verified payments.
2. If the proposed two-stage approval process is adopted, only verified payments update the official financial ledger.
3. Keep payment date, record timestamp and verification timestamp distinct where relevant.
4. Confirm before submitting a financial transaction.
5. Display BDT consistently using `৳`.
6. Use transaction IDs and audit history.
7. Do not provide destructive edit/delete controls for posted financial records.

These are proposed controls, not confirmed business policy.

## 9. Production architecture boundary

The HTML is a visual prototype only. The planned production architecture is:

- Frontend: separately hosted installable PWA.
- Backend: Google Apps Script.
- Database: Google Sheets.
- File storage: Google Drive.
- API bridge: hosting provider's server functions.
- Authentication and authorisation: enforced server-side.

Do not expose spreadsheet credentials, HMAC secrets or privileged backend keys in browser code. Sensitive financial data should not be cached by the service worker by default.

## 10. Accessibility and interaction requirements

- Visible keyboard focus.
- Accessible labels for icon-only controls.
- Sufficient text/background contrast.
- Text labels in addition to status colours.
- Responsive desktop, tablet and mobile layouts.
- Loading, empty, error and success states in data-driven screens.
- Clear confirmation and feedback for payment submission and approval.

## 11. Prototype limitations

The HTML currently demonstrates:
- Dashboard visual layout.
- Responsive desktop/mobile layout.
- Sidebar selection and heading updates.
- Sample KPI cards and collection table.
- Search and status filtering.
- Quick-action navigation to conceptual modules.

It does **not** provide:
- Live Google Sheets integration.
- Real client, collection, EMI or report screens.
- Authentication or role enforcement.
- Payment submission, approval or financial calculations.
- Receipt generation or exports.
- PWA installation/offline support.
- Persistent data storage.

## 12. Recommended next design stage

After approving the dashboard direction, design the detailed screens in this order:

1. Client list and client profile.
2. Record collection form and verification queue.
3. EMI schedule and overdue workflow.
4. Follow-up management.
5. Reports.
6. User roles and assignment management.

Before backend integration, settle payment approval policy, actual role hierarchy, EMI tenure rules, and legacy balance reconciliation.
