/**
 * EMI Desk — Google Apps Script Backend (Code.gs)
 * Database: Google Sheets (7 tables per docs/Schema.md)
 * Security: Validates BRIDGE_SECRET from Script Properties on every request.
 */

const SHEETS = {
  CLIENTS: "Clients",
  COLLECTIONS: "Collections",
  SCHEDULES: "EMI_Schedule",
  FOLLOWUPS: "Follow_ups",
  ASSIGNMENTS: "Assignment_History",
  USERS: "Users",
  AUDIT: "Audit_Log",
};

/**
 * Run once manually in Apps Script editor to initialize all 7 sheets with headers.
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const schemas = {
    [SHEETS.CLIENTS]: [
      "c_id", "s_no", "lead_source", "registration_date", "client_name",
      "mobile_no", "dob", "profession", "home_district", "do_name", "division",
      "type", "project_name", "share_qty", "sales_price", "total_deposit",
      "dues", "emi_amount", "emi_date", "last_deposited_date", "status",
      "remark", "nominee_1_name", "nominee_1_dob", "nominee_1_relation",
      "nominee_2_name", "nominee_2_dob", "nominee_2_relation"
    ],
    [SHEETS.COLLECTIONS]: [
      "tx_id", "c_id", "amount", "payment_date", "method", "reference",
      "remarks", "collected_by", "status", "record_timestamp",
      "verified_by", "verification_timestamp"
    ],
    [SHEETS.SCHEDULES]: [
      "schedule_id", "c_id", "due_date", "expected_amount", "paid_amount",
      "status", "created_by", "updated_at"
    ],
    [SHEETS.FOLLOWUPS]: [
      "followup_id", "c_id", "officer_id", "next_followup_date",
      "outcome", "notes", "status", "created_at"
    ],
    [SHEETS.ASSIGNMENTS]: [
      "assignment_id", "c_id", "previous_do", "new_do",
      "changed_by", "changed_at", "reason"
    ],
    [SHEETS.USERS]: [
      "user_id", "name", "email_or_username", "role",
      "division_scope", "is_active", "created_at"
    ],
    [SHEETS.AUDIT]: [
      "log_id", "actor_id", "action", "entity_type",
      "entity_id", "details_json", "timestamp"
    ]
  };

  Object.keys(schemas).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(schemas[name]);
    }
  });
}

function jsonResponse(data, code = 200) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: code < 400, status: code, data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function verifyBridgeSecret(e) {
  const expected = PropertiesService.getScriptProperties().getProperty("BRIDGE_SECRET");
  if (!expected) return true; // Set BRIDGE_SECRET in Script Properties for production
  const provided = (e && e.parameter && e.parameter.secret) || "";
  return provided === expected;
}

function doGet(e) {
  if (!verifyBridgeSecret(e)) return jsonResponse({ error: "Unauthorized" }, 401);
  const action = (e.parameter && e.parameter.action) || "health";

  if (action === "health") return jsonResponse({ status: "ok", service: "EMI Desk GAS" });
  if (action === "dashboard") return jsonResponse(getDashboardSummary());
  if (action === "clients") return jsonResponse(getSheetRows(SHEETS.CLIENTS));
  if (action === "collections") return jsonResponse(getSheetRows(SHEETS.COLLECTIONS));
  if (action === "schedules") return jsonResponse(getSheetRows(SHEETS.SCHEDULES));
  if (action === "followups") return jsonResponse(getSheetRows(SHEETS.FOLLOWUPS));
  if (action === "users") return jsonResponse(getSheetRows(SHEETS.USERS));

  return jsonResponse({ error: "Unknown action" }, 400);
}

function doPost(e) {
  if (!verifyBridgeSecret(e)) return jsonResponse({ error: "Unauthorized" }, 401);
  const body = JSON.parse((e.postData && e.postData.contents) || "{}");
  const action = body.action;

  if (action === "submit_collection") return jsonResponse(submitCollection(body));
  if (action === "verify_collection") return jsonResponse(verifyCollection(body));
  if (action === "add_followup") return jsonResponse(addFollowup(body));
  if (action === "reassign_client") return jsonResponse(reassignClient(body));

  return jsonResponse({ error: "Unknown action" }, 400);
}

function getSheetRows(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  return values.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  });
}

function getDashboardSummary() {
  const clients = getSheetRows(SHEETS.CLIENTS);
  const collections = getSheetRows(SHEETS.COLLECTIONS);
  let totalCollection = 0;
  let totalDues = 0;
  clients.forEach((c) => {
    totalCollection += Number(c.total_deposit || 0);
    totalDues += Number(c.dues || 0);
  });
  const pendingCount = collections.filter((t) => t.status === "Pending").length;
  return {
    total_clients: clients.length,
    total_collection: totalCollection,
    outstanding_dues: totalDues,
    pending_verifications: pendingCount,
    recent_collections: collections.slice(-20).reverse(),
  };
}

/**
 * Hybrid Verification:
 * - Admin entries -> auto-Verified, updates Clients ledger immediately.
 * - Field Officer / DO entries -> Pending, awaits Admin verification.
 */
function submitCollection(payload) {
  const now = new Date().toISOString();
  const txId = "TX-" + Date.now();
  const isAdmin = payload.actor_role === "Admin";
  const status = isAdmin ? "Verified" : "Pending";
  const verifiedBy = isAdmin ? payload.actor_id : "";
  const verifiedAt = isAdmin ? now : "";

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.COLLECTIONS);
  sheet.appendRow([
    txId, payload.c_id, Number(payload.amount), payload.payment_date,
    payload.method || "", payload.reference || "", payload.remarks || "",
    payload.actor_id, status, now, verifiedBy, verifiedAt
  ]);

  if (isAdmin) {
    applyVerifiedDepositToClient(payload.c_id, Number(payload.amount), payload.payment_date);
  }
  logAudit(payload.actor_id, "SUBMIT_COLLECTION", "Collections", txId, { status, amount: payload.amount });
  return { tx_id: txId, status };
}

function verifyCollection(payload) {
  if (payload.actor_role !== "Admin") {
    throw new Error("Forbidden: Only Admin can verify collections.");
  }
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.COLLECTIONS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const txCol = headers.indexOf("tx_id");
  const statusCol = headers.indexOf("status");
  const verByCol = headers.indexOf("verified_by");
  const verAtCol = headers.indexOf("verification_timestamp");
  const cidCol = headers.indexOf("c_id");
  const amtCol = headers.indexOf("amount");
  const dateCol = headers.indexOf("payment_date");

  for (let i = 1; i < data.length; i++) {
    if (data[i][txCol] === payload.tx_id && data[i][statusCol] === "Pending") {
      const newStatus = payload.decision === "approve" ? "Verified" : "Rejected";
      const now = new Date().toISOString();
      sheet.getRange(i + 1, statusCol + 1).setValue(newStatus);
      sheet.getRange(i + 1, verByCol + 1).setValue(payload.actor_id);
      sheet.getRange(i + 1, verAtCol + 1).setValue(now);

      if (newStatus === "Verified") {
        applyVerifiedDepositToClient(data[i][cidCol], Number(data[i][amtCol]), data[i][dateCol]);
      }
      logAudit(payload.actor_id, "VERIFY_COLLECTION", "Collections", payload.tx_id, { decision: newStatus });
      return { tx_id: payload.tx_id, status: newStatus };
    }
  }
  return { error: "Pending transaction not found" };
}

function applyVerifiedDepositToClient(cId, amount, paymentDate) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.CLIENTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const cidCol = headers.indexOf("c_id");
  const depCol = headers.indexOf("total_deposit");
  const duesCol = headers.indexOf("dues");
  const salesCol = headers.indexOf("sales_price");
  const lastDateCol = headers.indexOf("last_deposited_date");

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][cidCol]) === String(cId)) {
      const newDeposit = Number(data[i][depCol] || 0) + amount;
      const salesPrice = Number(data[i][salesCol] || 0);
      const newDues = Math.max(0, salesPrice - newDeposit);
      sheet.getRange(i + 1, depCol + 1).setValue(newDeposit);
      sheet.getRange(i + 1, duesCol + 1).setValue(newDues);
      if (paymentDate) {
        sheet.getRange(i + 1, lastDateCol + 1).setValue(paymentDate);
      }
      break;
    }
  }
}

function addFollowup(payload) {
  const now = new Date().toISOString();
  const id = "FU-" + Date.now();
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.FOLLOWUPS);
  sheet.appendRow([
    id, payload.c_id, payload.actor_id, payload.next_followup_date || "",
    payload.outcome || "", payload.notes || "", "Open", now
  ]);
  logAudit(payload.actor_id, "ADD_FOLLOWUP", "Follow_ups", id, { c_id: payload.c_id });
  return { followup_id: id };
}

function reassignClient(payload) {
  if (payload.actor_role !== "Admin") {
    throw new Error("Forbidden: Only Admin can reassign clients.");
  }
  const now = new Date().toISOString();
  const id = "ASN-" + Date.now();
  const histSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.ASSIGNMENTS);
  histSheet.appendRow([
    id, payload.c_id, payload.previous_do || "", payload.new_do,
    payload.actor_id, now, payload.reason || ""
  ]);

  const clientSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.CLIENTS);
  const data = clientSheet.getDataRange().getValues();
  const headers = data[0];
  const cidCol = headers.indexOf("c_id");
  const doCol = headers.indexOf("do_name");
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][cidCol]) === String(payload.c_id)) {
      clientSheet.getRange(i + 1, doCol + 1).setValue(payload.new_do);
      break;
    }
  }
  logAudit(payload.actor_id, "REASSIGN_CLIENT", "Clients", payload.c_id, { new_do: payload.new_do });
  return { assignment_id: id };
}

function logAudit(actorId, action, entityType, entityId, details) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.AUDIT);
  sheet.appendRow([
    "LOG-" + Date.now(), actorId, action, entityType, entityId,
    JSON.stringify(details || {}), new Date().toISOString()
  ]);
}
