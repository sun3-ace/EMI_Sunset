# 05. Database & Data Schema (`Schema.md`)

**Product:** EMI Desk — EMI & Client Collection Management System  
**Version:** 0.1  
**Legacy Reference:** `EMI_DB_1460_Type_Name_Fixed.xlsx` (Sheet: `Total Clients (ALL)`)

---

## 1. Legacy Excel Mapping (`Total Clients (ALL)`)
The existing Excel database contains 50 columns per client row:
- **Identity & Lead:** `S.No`, `Lead Source`, `Date`, `C. ID`, `Clients Name`, `Mobile No`, `Date of Birth`, `Profession`, `Home District`
- **Assignment & Project:** `D.O Name`, `Divison`, `Types`, `Project Name`, `Share Qty.`
- **Financials:** `Sales Price`, `Total Deposit`, `Dues`, `Last Deposited Date`, `Status`, `Remark`, `EMI Amount`, `EMI Date`
- **Monthly History (22 columns):** `March-25 Deposited` through `Dec-26 Deposited`
- **Nominees:** `Nominee 1`, `Date of Birth`, `Relation With the applicant`, `Nominee 2`, `Date of Birth`, `Relation With the applicant`

---

## 2. Target Google Sheets Data Model

### Table 1: `Clients`
| Field | Type | Notes |
|---|---|---|
| `c_id` | String (PK) | Unique Client ID (`C. ID`) |
| `s_no` | Number | Legacy serial number |
| `lead_source` | String | Lead source |
| `registration_date` | Date | `Date` |
| `client_name` | String | `Clients Name` |
| `mobile_no` | String | `Mobile No` (indexed for search) |
| `dob` | Date | `Date of Birth` |
| `profession` | String | `Profession` |
| `home_district` | String | `Home District` |
| `do_name` | String | Current assigned `D.O Name` |
| `division` | String | `Divison` |
| `type` | String | `Types` |
| `project_name` | String | `Project Name` |
| `share_qty` | Number | `Share Qty.` |
| `sales_price` | Number (BDT) | `Sales Price` |
| `total_deposit` | Number (BDT) | Official verified total deposit |
| `dues` | Number (BDT) | `sales_price - total_deposit` |
| `emi_amount` | Number (BDT) | Standard/current `EMI Amount` |
| `emi_date` | String/Number | Preferred `EMI Date` |
| `last_deposited_date` | Date | `Last Deposited Date` |
| `status` | String | Account status |
| `remark` | String | `Remark` |
| `nominee_1_name`, `nominee_1_dob`, `nominee_1_relation` | String/Date | Permission-controlled |
| `nominee_2_name`, `nominee_2_dob`, `nominee_2_relation` | String/Date | Permission-controlled |

### Table 2: `Collections` (Transactions Ledger)
| Field | Type | Notes |
|---|---|---|
| `tx_id` | String (PK) | Unique Transaction ID |
| `c_id` | String (FK) | References `Clients.c_id` |
| `amount` | Number (BDT) | Payment amount |
| `payment_date` | Date | Date payment was made |
| `method` | String | Cash, Bank, bKash, etc. |
| `reference` | String | Receipt/bank reference |
| `remarks` | String | Optional notes |
| `collected_by` | String (FK) | User ID / `D.O Name` |
| `status` | String | `Pending`, `Verified`, `Rejected`, `Reversed` |
| `record_timestamp` | DateTime | When submitted |
| `verified_by` | String (FK) | Admin User ID (null if `Pending`) |
| `verification_timestamp` | DateTime | When verified/rejected |

### Table 3: `EMI_Schedule` (Flexible / Custom)
- `schedule_id` (PK), `c_id` (FK), `due_date`, `expected_amount`, `paid_amount`, `status` (`Upcoming`, `Due`, `Partially Paid`, `Paid`, `Overdue`), `created_by`, `updated_at`.

### Table 4: `Follow_ups`
- `followup_id` (PK), `c_id` (FK), `officer_id` (FK), `next_followup_date`, `outcome`, `notes`, `status`, `created_at`.

### Table 5: `Assignment_History`
- `assignment_id` (PK), `c_id` (FK), `previous_do`, `new_do`, `changed_by`, `changed_at`, `reason`.

### Table 6: `Users`
- `user_id` (PK), `name`, `email_or_username`, `role` (`Admin`, `Field Officer / DO`), `division_scope`, `is_active`, `created_at`.

### Table 7: `Audit_Log`
- `log_id` (PK), `actor_id`, `action`, `entity_type`, `entity_id`, `details_json`, `timestamp`.
