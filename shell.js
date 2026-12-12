// Shared by every admin page: Supabase client, admin guard, sidebar, helpers, tech background.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Same project + anon key as your main app (the anon key is public by design; NEVER put service_role here).
export const SUPABASE_URL = "https://izymhzznimxuckkctwqx.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6eW1oenpuaW14dWNra2N0d3F4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMwODAxNjgsImV4cCI6MjEwODY1NjE2OH0.sdaB3yQgMg-2UpAL4kfemWLhEnVI55xGNJNYiwqkueI";
export const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export const BUCKET = "pdfs";
export const C = {
  uni: ["SPPU", "SGBBU"], br: ["AI & ML", "Computer", "IT", "Mechanical", "Civil", "Electrical", "E&TC", "Chemical", "AI & DS"],
  yr: ["FE", "SE", "TE", "BE"], ty: ["Syllabus", "Notes", "Question Papers", "Important Questions"],
};
export const ROM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

// ---------- tiny DOM helper (uses textContent => student-written text can never inject HTML) ----------
export function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e[k] = v;
    else if (k === "value") e.value = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}
export const $ = (id) => document.getElementById(id);
export const fill = (sel, arr, labels) => sel.replaceChildren(...arr.map((v, i) => new Option(labels ? labels[i] : v, v)));

let tt;
export function toast(msg) {
  let t = $("toast"); if (!t) { t = h("div", { id: "toast", role: "status" }); document.body.append(t); }
  t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 3200);
}
export const fmtDate = (v) => (v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
export function ago(v) {
  const s = (Date.now() - new Date(v).getTime()) / 1000;
  if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago";
  if (s < 86400) return Math.floor(s / 3600) + " h ago"; return Math.floor(s / 86400) + " d ago";
}

/** Call an Edge Function with the admin's session. Throws Error(message) with the server's real message. */
export async function fn(name, body) {
  const { data, error } = await sb.functions.invoke(name, { body });
  if (error) {
    let msg = error.message;
    try { const j = await error.context.json(); msg = j.error || msg; } catch (_) { /* keep default */ }
    throw new Error(msg);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function isAdmin() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return false;
  const { data } = await sb.from("admins").select("email").limit(1);
  return !!(data && data.length);
}

// ---------- icons ----------
const ICONS = {
  dash: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  term: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  wa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  up: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>',
};
export function ic(name) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "ic"); s.setAttribute("aria-hidden", "true"); s.innerHTML = ICONS[name] || "";
  return s;
}

// ---------- tech background: drifting node network ----------
export function bgCanvas() {
  if ($("bg")) return;
  const cv = h("canvas", { id: "bg", "aria-hidden": "true" }); document.body.prepend(cv);
  const g = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, hgt, nodes = [], raf;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2); w = innerWidth; hgt = innerHeight;
    cv.width = w * d; cv.height = hgt * d; g.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(70, w * hgt / 22000));
    nodes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * hgt, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22 }));
  };
  const frame = () => {
    g.clearRect(0, 0, w, hgt);
    for (const a of nodes) {
      if (!still) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > hgt) a.vy *= -1; }
      g.fillStyle = "rgba(127,190,255,.55)"; g.beginPath(); g.arc(a.x, a.y, 1.5, 0, 7); g.fill();
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 150) { g.strokeStyle = `rgba(77,163,255,${.2 * (1 - d / 150)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    }
    if (!still) raf = requestAnimationFrame(frame);
  };
  size(); frame(); addEventListener("resize", () => { cancelAnimationFrame(raf); size(); frame(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(raf); else if (!still) frame(); });
}

// ---------- page boot: guard + sidebar ----------
const NAV = [
  ["dashboard", "Dashboard", "dash"], ["queries", "Query Box", "inbox"], ["command", "AI Command", "term"], ["whatsapp", "Automation", "wa"],
  ["payments", "Payments", "card"], ["students", "Students", "users"], ["subjects", "Subjects", "tool"], ["upload", "Files", "up"], ["settings", "Settings", "cog"],
];

/** Call first on every page. Returns the <main> element to render into. */
export async function boot(active, title, subtitle) {
  document.body.classList.add("boot"); bgCanvas();
  if (!(await isAdmin())) { await sb.auth.signOut(); location.replace("login.html"); return new Promise(() => {}); }
  const { data: { session } } = await sb.auth.getSession();

  const nav = h("nav", { class: "nav", "aria-label": "Admin" },
    NAV.map(([id, label, icon]) => h("a", { href: id + ".html", class: id === active ? "on" : "", "aria-current": id === active ? "page" : null, "data-id": id }, ic(icon), h("span", null, label))),
    h("div", { class: "sep" }),
    h("a", { href: "classic.html" }, ic("tool"), h("span", null, "Classic tools")));
  const out = h("button", { class: "btn ghost sm", onclick: async () => { await sb.auth.signOut(); location.replace("login.html"); } }, ic("out"), "Logout");
  const rail = h("aside", { class: "rail" },
    h("div", { class: "brand" }, h("img", { src: "logo.png", alt: "CB", style: "width:38px;height:38px;border-radius:10px;object-fit:cover;box-shadow:0 0 18px rgba(77,163,255,.4)" }), h("div", null, "CampusBase", h("small", null, "Admin console"))),
    nav, h("div", { class: "me" }, session.user.email, h("div", { style: "margin-top:8px" }, out)));
  const view = h("main", { class: "main", id: "view" }, h("div", { class: "top" }, h("div", null, h("h1", null, title), subtitle ? h("p", null, subtitle) : null)));
  document.body.append(h("div", { class: "shell" }, rail, view));
  document.title = title + " · CampusBase Admin";
  document.body.classList.remove("boot");

  // live counters on the nav (new queries / pending payments)
  sb.rpc("admin_ai_stats").then(({ data }) => {
    if (!data) return;
    const put = (id, n) => { if (n > 0) nav.querySelector(`[data-id="${id}"]`)?.append(h("span", { class: "badge" }, n)); };
    put("queries", data.new_queries); put("payments", data.pending_payments);
  });
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") location.replace("login.html"); });
  return view;
}
