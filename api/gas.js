/**
 * EMI Desk — API Bridge (Serverless Function)
 * Proxies requests from the PWA to Google Apps Script without exposing
 * GAS_WEBAPP_URL or BRIDGE_SECRET in browser code.
 */

export default async function handler(req, res) {
  const GAS_URL = process.env.GAS_WEBAPP_URL;
  const BRIDGE_SECRET = process.env.BRIDGE_SECRET || "";

  if (!GAS_URL) {
    return res.status(500).json({ ok: false, error: "GAS_WEBAPP_URL is not configured." });
  }

  try {
    const url = new URL(GAS_URL);
    url.searchParams.set("secret", BRIDGE_SECRET);

    if (req.method === "GET") {
      Object.entries(req.query || {}).forEach(([k, v]) => {
        if (k !== "secret") url.searchParams.set(k, String(v));
      });
      const upstream = await fetch(url.toString(), { method: "GET" });
      const data = await upstream.json();
      return res.status(upstream.status).json(data);
    }

    if (req.method === "POST") {
      const upstream = await fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body || {}),
      });
      const data = await upstream.json();
      return res.status(upstream.status).json(data);
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err) {
    return res.status(502).json({ ok: false, error: err.message || "Upstream bridge error" });
  }
}
