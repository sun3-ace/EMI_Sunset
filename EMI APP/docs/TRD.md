# 04. Technical Requirements Document (`TRD.md`)

**Product:** EMI Desk — EMI & Client Collection Management System  
**Version:** 0.1  
**Reference:** [EMI_UI_UX_Design_Specification.md](../EMI_UI_UX_Design_Specification.md)

---

## 1. Tech Stack & Architecture

| Layer | Technology | Responsibility |
|---|---|---|
| **Frontend** | Installable PWA (HTML/CSS/JS or modern SPA) | Responsive UI, client-side validation, role-scoped views |
| **API Bridge** | Hosting provider's server functions | Proxies requests, holds secrets/HMAC keys, enforces auth |
| **Backend** | Google Apps Script (GAS) | Business logic, ledger updates, hybrid verification, audit logging |
| **Database** | Google Sheets | Structured tables (Clients, Collections, Schedules, Follow-ups, Users, Audit) |
| **File Storage** | Google Drive | Supporting documents, receipts, and exports |

---

## 2. Security & Boundary Rules
1. **No Secrets in Browser:** Never expose spreadsheet IDs, credentials, HMAC secrets, or privileged backend keys in frontend/browser code.
2. **Server-Side Auth & RBAC:** Authentication and role-based authorization (`Admin`, `Field Officer / DO`) must be enforced server-side in the API bridge and/or Apps Script.
3. **PWA Caching Policy:** Sensitive financial data and client PII must **not** be cached by the service worker by default; cache only static app shell assets.
4. **Financial Immutability:** Posted financial records cannot be silently edited or deleted. Corrections use audited reversal/adjustment entries.
5. **Distinct Timestamps:** Keep `payment_date`, `record_timestamp`, and `verification_timestamp` distinct.

---

## 3. Core API Endpoints (Logical Contract via API Bridge → GAS)
- `POST /auth/login` & `GET /auth/me` — Authenticate user and return role/scope.
- `GET /dashboard/summary` — KPI totals + recent collection activity + team activity.
- `GET /clients` & `GET /clients/:cid` — Search/filter clients; fetch full profile, nominees, and history.
- `POST /collections` — Submit payment (auto-`Verified` for Admin, `Pending` for Field Officer).
- `POST /collections/:txId/verify` — Admin approves or rejects/reverses a `Pending` payment.
- `GET /schedules` & `POST /schedules` — View due/overdue/paid schedules; manage custom due dates/amounts.
- `GET /followups` & `POST /followups` — List and log client follow-ups.
- `GET /reports` — Generate month/year/DO/Division/status/overdue reports.
- `POST /assignments` — Admin reassigns client to another DO while preserving history.
- `GET /users` & `POST /users` — Admin manages users, roles, and active status.
