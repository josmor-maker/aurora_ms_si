// Cloudflare Worker for Aurora Coworking Murska Sobota: serves the static site and handles the first-visit form.
// Cloudflare serves matching files first; this code only runs for URLs that match no file.
//
// Leads: saved in the same Supabase table as Ljubljana's (project "AuroraCoworking", public.leads), with location = 'ms'.
// Decided by Jose on 31 Dec 2026. The database sends Murska Sobota leads to Slack #new_ms_visit (Vault secret
// "slack_webhook_ms"), never to Ljubljana's channel. All leads are listed on Ljubljana's /admin/ page, with a Location column.
// If saving fails, the page falls back to opening the visitor's email app, addressed to info@auroracoworking.com.
//
// Membership requests (the second tab) go to public.membership_requests through submit_membership, see
// supabase/05_membership_requests.sql in the Ljubljana repo. Same Slack channel, with Jose tagged.
//
// Optional email copy (visits only) through Resend (https://resend.com). Set in Cloudflare (Workers > aurora-ms > Settings > Variables):
//   RESEND_API_KEY  secret, from Resend
//   VISIT_FROM      e.g. "Aurora Murska Sobota <visits@auroracoworking.com>" (the domain must be verified in Resend)
//   VISIT_TO        where requests go, default info@auroracoworking.com

const LEADS_ENABLED = true;

const SUPABASE_URL = "https://zdobusptveanvadfrcdu.supabase.co";
const SUPABASE_KEY = "sb_publishable_W4jGxUOLbXw2GIgHAKfJhw_BfxDjQtD";

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const clean = (v, max = 300) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const rpc = (env, fn, args) => fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
  method: "POST",
  headers: { apikey: env.SUPABASE_SECRET_KEY || SUPABASE_KEY, "content-type": "application/json" },
  body: JSON.stringify(args),
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/first-visit") return firstVisit(request, env);
    if (url.pathname === "/api/membership") return membership(request, env);

    const res = await env.ASSETS.fetch(request);
    if (res.status !== 404) return res;
    const page = await env.ASSETS.fetch(new Request(new URL("/404", url)));
    return new Response(page.body, { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
  },
};

async function firstVisit(request, env) {
  if (request.method !== "POST") return json({ error: "method" }, 405);
  let d;
  try { d = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  if (d.company_website) return json({ ok: true }); // honeypot: pretend it worked

  const v = {
    name: clean(d.name, 120), phone: clean(d.phone, 40), email: clean(d.email, 200),
    date: clean(d.date, 10), time: clean(d.time, 40), plan: clean(d.plan, 40), work: clean(d.work, 300), lang: clean(d.lang, 2), page: clean(d.page, 200),
    location: "ms",
  };
  if (!v.name || v.phone.replace(/\D/g, "").length < 6) return json({ error: "name and phone required" }, 422);
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) v.email = "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) v.date = "";

  // 1. Save the lead (this also pings Slack).
  let saved = false;
  if (LEADS_ENABLED) { try { saved = (await rpc(env, "submit_lead", { p: v })).ok; } catch {} }

  // 2. Email copy, only when Resend is set up.
  let mailed = false;
  if (env.RESEND_API_KEY && env.VISIT_FROM) {
    const rows = [["Name", v.name], ["Phone", v.phone], ["Email", v.email], ["Day", v.date], ["Time", v.time], ["Interested in", v.plan], ["Works on", v.work], ["Language", v.lang]]
      .filter(([, x]) => x);
    const text = rows.map(([k, x]) => `${k}: ${x}`).join("\n");
    const html = `<h2>New first visit ☕</h2><table cellpadding="6">${rows.map(([k, x]) => `<tr><td><b>${k}</b></td><td>${esc(x)}</td></tr>`).join("")}</table>`;
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({
          from: env.VISIT_FROM,
          to: [env.VISIT_TO || "info@auroracoworking.com"],
          ...(v.email ? { reply_to: v.email } : {}),
          subject: `First visit: ${v.name}${v.date ? `, ${v.date}` : ""}${v.time ? ` (${v.time})` : ""}`,
          text, html,
        }),
      });
      mailed = res.ok;
    } catch {}
  }

  if (!saved && !mailed) return json({ error: "not saved" }, 502); // the page then falls back to the visitor's email app
  return json({ ok: true });
}

async function membership(request, env) {
  if (request.method !== "POST") return json({ error: "method" }, 405);
  let d;
  try { d = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!d || typeof d !== "object") return json({ error: "bad json" }, 400);
  if (d.company_website) return json({ ok: true }); // honeypot: pretend it worked

  const v = {
    membership: d.membership === "Support Member" ? "Support Member" : "Full Member",
    name: clean(d.name, 120), company: clean(d.company, 200), tax_id: clean(d.tax_id, 40), address: clean(d.address, 300),
    email: clean(d.email, 200), phone: clean(d.phone, 40), link: clean(d.link, 300), notes: clean(d.notes, 1000),
    lang: clean(d.lang, 2), page: clean(d.page, 200), location: "ms",
  };
  if (!v.name || !v.company || !v.tax_id || !v.address || !/^\S+\.\S{2,}$/.test(v.link)
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) || v.phone.replace(/\D/g, "").length < 6) return json({ error: "missing or invalid fields" }, 422);

  let saved = false;
  try { saved = (await rpc(env, "submit_membership", { p: v })).ok; } catch {}
  return saved ? json({ ok: true }) : json({ error: "not saved" }, 502); // the page then falls back to the visitor's email app
}
