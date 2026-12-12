const API_BASE = "/api/gas";

let currentUser = null;
let recentCollections = [];

const fmtBDT = (n) => "৳" + Number(n || 0).toLocaleString("en-BD");

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

const AUTH_ACCOUNTS = {
  "sunsetcr@admin": { pass: "C12095R", role: "Admin" },
  "sunsetcr@co": { pass: "samiul123", role: "Field Officer / DO" },
};

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const errEl = document.getElementById("login-error");
  const acct = AUTH_ACCOUNTS[username];

  if (!acct || acct.pass !== password) {
    errEl.textContent = "Invalid User ID or Password.";
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");
  currentUser = { id: username, role: acct.role };
  sessionStorage.setItem("emi_user", JSON.stringify(currentUser));
  enterApp();
});

document.getElementById("logout-btn").addEventListener("click", () => {
  currentUser = null;
  sessionStorage.removeItem("emi_user");
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("auth-screen").classList.remove("hidden");
});

function enterApp() {
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  document.getElementById("user-display").textContent = `${currentUser.id} (${currentUser.role})`;

  document.querySelectorAll(".admin-only").forEach((el) => {
    el.classList.toggle("hidden", currentUser.role !== "Admin");
  });

  loadDashboard();
}

async function loadDashboard() {
  try {
    const res = await fetch(`${API_BASE}?action=dashboard`);
    const json = await res.json();
    const d = json.data || {};
    document.getElementById("kpi-clients").textContent = d.total_clients ?? 0;
    document.getElementById("kpi-collection").textContent = fmtBDT(d.total_collection);
    document.getElementById("kpi-dues").textContent = fmtBDT(d.outstanding_dues);
    document.getElementById("kpi-pending").textContent = d.pending_verifications ?? 0;
    recentCollections = d.recent_collections || [];
    renderCollections();
  } catch {
    document.getElementById("collections-tbody").innerHTML =
      `<tr><td colspan="6" style="color:var(--muted);">Connect API Bridge (/api/gas) to load live data.</td></tr>`;
  }
}

function renderCollections() {
  const q = document.getElementById("search-input").value.toLowerCase();
  const st = document.getElementById("status-filter").value;
  const rows = recentCollections.filter((r) => {
    const matchQ = !q || String(r.c_id).toLowerCase().includes(q) || String(r.tx_id).toLowerCase().includes(q);
    const matchS = !st || r.status === st;
    return matchQ && matchS;
  });

  const tbody = document.getElementById("collections-tbody");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);">No matching records.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map((r) => {
    const cls = `badge-${String(r.status || "due").toLowerCase()}`;
    return `<tr>
      <td>${r.tx_id}</td>
      <td>${r.c_id}</td>
      <td>${r.payment_date || "—"}</td>
      <td>${fmtBDT(r.amount)}</td>
      <td>${r.collected_by || "—"}</td>
      <td><span class="badge ${cls}">${r.status}</span></td>
    </tr>`;
  }).join("");
}

document.getElementById("search-input").addEventListener("input", renderCollections);
document.getElementById("status-filter").addEventListener("change", renderCollections);

function switchModule(name) {
  document.getElementById("page-title").textContent = name;
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.module === name));
  document.getElementById("dashboard-view").classList.toggle("hidden", name !== "Dashboard");
  document.getElementById("clients-view").classList.toggle("hidden", name !== "Clients");
  document.getElementById("collections-view").classList.toggle("hidden", name !== "Collections");
  document.getElementById("schedules-view").classList.toggle("hidden", name !== "EMI Schedule");
  document.getElementById("followups-view").classList.toggle("hidden", name !== "Follow-ups");
  document.getElementById("reports-view").classList.toggle("hidden", name !== "Reports");
  document.getElementById("assignments-view").classList.toggle("hidden", name !== "Team & Assignments");
  document.getElementById("users-view").classList.toggle("hidden", name !== "User Management");

  if (name === "Clients") loadClients();
  if (name === "Collections") loadPendingQueue();
  if (name === "EMI Schedule") loadSchedules();
  if (name === "Follow-ups") loadFollowups();
  if (name === "Reports") generateReport();
  if (name === "User Management") loadUsers();
}

let allClients = [];
async function loadClients() {
  try {
    const res = await fetch(`${API_BASE}?action=clients`);
    const json = await res.json();
    allClients = json.data || [];
    renderClients();
  } catch {
    document.getElementById("clients-tbody").innerHTML =
      `<tr><td colspan="8" style="color:var(--muted);">Connect API Bridge (/api/gas) to load clients.</td></tr>`;
  }
}

function renderClients() {
  const q = document.getElementById("client-search").value.toLowerCase();
  const doQ = document.getElementById("client-do-filter").value.toLowerCase();
  const st = document.getElementById("client-status-filter").value;
  const rows = allClients.filter((c) => {
    const matchQ = !q || String(c.c_id).toLowerCase().includes(q) || String(c.client_name).toLowerCase().includes(q) || String(c.mobile_no).includes(q);
    const matchDo = !doQ || String(c.do_name).toLowerCase().includes(doQ);
    const matchS = !st || c.status === st;
    return matchQ && matchDo && matchS;
  }).slice(0, 50);

  const tbody = document.getElementById("clients-tbody");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="color:var(--muted);">No matching clients.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map((c) => `<tr>
    <td>${c.c_id}</td>
    <td>${c.client_name}</td>
    <td>${c.mobile_no || "—"}</td>
    <td>${c.do_name || "—"}</td>
    <td>${c.project_name || "—"}</td>
    <td>${fmtBDT(c.total_deposit)}</td>
    <td>${fmtBDT(c.dues)}</td>
    <td><button class="btn-outline" onclick="viewClient('${c.c_id}')">View</button></td>
  </tr>`).join("");
}

window.viewClient = (cid) => {
  const c = allClients.find((x) => String(x.c_id) === String(cid));
  if (!c) return;
  document.getElementById("client-profile-card").classList.remove("hidden");
  document.getElementById("profile-name").textContent = `${c.client_name} (${c.c_id})`;
  const nomineeHtml = currentUser.role === "Admin"
    ? `<strong>Nominee 1:</strong> ${c.nominee_1_name || "—"} (${c.nominee_1_relation || "—"})<br/><strong>Nominee 2:</strong> ${c.nominee_2_name || "—"} (${c.nominee_2_relation || "—"})`
    : `<strong>Nominees:</strong> Restricted to Admin`;
  document.getElementById("profile-details").innerHTML = `
    <strong>Mobile:</strong> ${c.mobile_no || "—"} | <strong>District:</strong> ${c.home_district || "—"} | <strong>D.O:</strong> ${c.do_name || "—"}<br/>
    <strong>Sales Price:</strong> ${fmtBDT(c.sales_price)} | <strong>Total Deposit:</strong> ${fmtBDT(c.total_deposit)} | <strong>Dues:</strong> ${fmtBDT(c.dues)}<br/>
    <strong>EMI Amount:</strong> ${fmtBDT(c.emi_amount)} | <strong>Last Deposit:</strong> ${c.last_deposited_date || "—"}<br/>
    ${nomineeHtml}
  `;
  document.getElementById("profile-record-btn").onclick = () => {
    document.getElementById("col-cid").value = c.c_id;
    document.getElementById("col-client-info").textContent = `${c.client_name} — Current Dues: ${fmtBDT(c.dues)}`;
    switchModule("Collections");
  };
};

document.getElementById("client-search").addEventListener("input", renderClients);
document.getElementById("client-do-filter").addEventListener("input", renderClients);
document.getElementById("client-status-filter").addEventListener("change", renderClients);

document.getElementById("collection-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const c_id = document.getElementById("col-cid").value.trim();
  const amount = Number(document.getElementById("col-amount").value);
  if (!confirm(`Confirm payment of ${fmtBDT(amount)} for Client ${c_id}?`)) return;

  const payload = {
    action: "submit_collection",
    c_id,
    amount,
    payment_date: document.getElementById("col-date").value,
    method: document.getElementById("col-method").value,
    reference: document.getElementById("col-ref").value.trim(),
    remarks: document.getElementById("col-remarks").value.trim(),
    actor_id: currentUser.id,
    actor_role: currentUser.role,
  };
  const res = await fetch(API_BASE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const json = await res.json();
  alert(`Submitted! Tx ID: ${json.data?.tx_id || "OK"} (${json.data?.status || "Saved"})`);
  e.target.reset();
  loadDashboard();
  loadPendingQueue();
});

async function loadPendingQueue() {
  if (currentUser.role !== "Admin") return;
  try {
    const res = await fetch(`${API_BASE}?action=collections`);
    const json = await res.json();
    const pending = (json.data || []).filter((t) => t.status === "Pending");
    const tbody = document.getElementById("pending-tbody");
    tbody.innerHTML = pending.length
      ? pending.map((t) => `<tr>
          <td>${t.tx_id}</td><td>${t.c_id}</td><td>${fmtBDT(t.amount)}</td><td>${t.collected_by}</td>
          <td>
            <button class="btn-outline" onclick="verifyTx('${t.tx_id}','approve')">Approve</button>
            <button class="btn-outline" onclick="verifyTx('${t.tx_id}','reject')">Reject</button>
          </td>
        </tr>`).join("")
      : `<tr><td colspan="5" style="color:var(--muted);">No pending verifications.</td></tr>`;
  } catch {}
}

window.verifyTx = async (tx_id, decision) => {
  if (!confirm(`Are you sure you want to ${decision} ${tx_id}?`)) return;
  await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "verify_collection", tx_id, decision, actor_id: currentUser.id, actor_role: currentUser.role }),
  });
  loadPendingQueue();
  loadDashboard();
};

document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchModule(b.dataset.module)));
document.querySelectorAll(".qa-btn").forEach((b) => b.addEventListener("click", () => switchModule(b.dataset.jump)));

const saved = sessionStorage.getItem("emi_user");
if (saved) {
  currentUser = JSON.parse(saved);
  enterApp();
}

let allSchedules = [];
async function loadSchedules() {
  try {
    const res = await fetch(`${API_BASE}?action=schedules`);
    const json = await res.json();
    allSchedules = json.data || [];
    renderSchedules();
  } catch {}
}

function renderSchedules() {
  const st = document.getElementById("schedule-status-filter").value;
  const rows = allSchedules.filter((s) => !st || s.status === st);
  const tbody = document.getElementById("schedules-tbody");
  tbody.innerHTML = rows.length
    ? rows.map((s) => `<tr><td>${s.schedule_id}</td><td>${s.c_id}</td><td>${s.due_date || "—"}</td><td>${fmtBDT(s.expected_amount)}</td><td>${fmtBDT(s.paid_amount)}</td><td>${s.status}</td></tr>`).join("")
    : `<tr><td colspan="6" style="color:var(--muted);">No schedule items found.</td></tr>`;
}
document.getElementById("schedule-status-filter").addEventListener("change", renderSchedules);

async function loadFollowups() {
  try {
    const res = await fetch(`${API_BASE}?action=followups`);
    const json = await res.json();
    const rows = (json.data || []).reverse();
    document.getElementById("followups-tbody").innerHTML = rows.length
      ? rows.map((f) => `<tr><td>${f.c_id}</td><td>${f.officer_id}</td><td>${f.next_followup_date || "—"}</td><td>${f.outcome}</td><td>${f.status}</td></tr>`).join("")
      : `<tr><td colspan="5" style="color:var(--muted);">No follow-ups logged yet.</td></tr>`;
  } catch {}
}

document.getElementById("followup-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "add_followup",
      c_id: document.getElementById("fu-cid").value.trim(),
      next_followup_date: document.getElementById("fu-date").value,
      outcome: document.getElementById("fu-outcome").value.trim(),
      notes: document.getElementById("fu-notes").value.trim(),
      actor_id: currentUser.id,
    }),
  });
  e.target.reset();
  loadFollowups();
});

let lastReportRows = [];
async function generateReport() {
  if (!allClients.length) await loadClients();
  const type = document.getElementById("report-type").value;
  const thead = document.getElementById("reports-thead");
  const tbody = document.getElementById("reports-tbody");

  if (type === "overdue") {
    thead.innerHTML = `<tr><th>C.ID</th><th>Client Name</th><th>D.O</th><th>Dues</th><th>Status</th></tr>`;
    lastReportRows = allClients.filter((c) => Number(c.dues || 0) > 0).slice(0, 100).map((c) => [c.c_id, c.client_name, c.do_name, c.dues, c.status]);
    tbody.innerHTML = lastReportRows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${fmtBDT(r[3])}</td><td>${r[4]}</td></tr>`).join("");
  } else {
    const key = type === "do" ? "do_name" : "division";
    const grouped = {};
    allClients.forEach((c) => {
      const k = c[key] || "Unassigned";
      if (!grouped[k]) grouped[k] = { count: 0, deposit: 0, dues: 0 };
      grouped[k].count += 1;
      grouped[k].deposit += Number(c.total_deposit || 0);
      grouped[k].dues += Number(c.dues || 0);
    });
    thead.innerHTML = `<tr><th>${type === "do" ? "D.O Name" : "Division"}</th><th>Clients</th><th>Total Deposit</th><th>Total Dues</th></tr>`;
    lastReportRows = Object.entries(grouped).map(([k, v]) => [k, v.count, v.deposit, v.dues]);
    tbody.innerHTML = lastReportRows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${fmtBDT(r[2])}</td><td>${fmtBDT(r[3])}</td></tr>`).join("");
  }
}

document.getElementById("run-report-btn").addEventListener("click", generateReport);
document.getElementById("export-report-btn").addEventListener("click", () => {
  if (!lastReportRows.length) return;
  const csv = lastReportRows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `emi-desk-report-${Date.now()}.csv`;
  a.click();
});

document.getElementById("reassign-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (currentUser.role !== "Admin") return;
  const payload = {
    action: "reassign_client",
    c_id: document.getElementById("as-cid").value.trim(),
    previous_do: document.getElementById("as-prev").value.trim(),
    new_do: document.getElementById("as-new").value.trim(),
    reason: document.getElementById("as-reason").value.trim(),
    actor_id: currentUser.id,
    actor_role: currentUser.role,
  };
  await fetch(API_BASE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  alert("Client reassigned and logged in Assignment History.");
  e.target.reset();
});

async function loadUsers() {
  if (currentUser.role !== "Admin") return;
  try {
    const res = await fetch(`${API_BASE}?action=users`);
    const json = await res.json();
    const users = json.data || [];
    document.getElementById("users-tbody").innerHTML = users.length
      ? users.map((u) => `<tr><td>${u.user_id}</td><td>${u.name}</td><td>${u.email_or_username}</td><td>${u.role}</td><td>${u.division_scope || "All"}</td><td>${u.is_active}</td></tr>`).join("")
      : `<tr><td colspan="6" style="color:var(--muted);">No users found.</td></tr>`;
  } catch {}
}
