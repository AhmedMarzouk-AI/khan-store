/* The store's server. Cloudflare Worker + D1: orders, order status, inventory.
   Everything degrades to the browser if the API cannot be reached, so the
   storefront keeps working when the backend is asleep or not configured. */
const CFG = window.KHAN_API || { base: "" };
export const API_BASE = CFG.base;

let online = null;
let stockCache = new Map();

async function call(path, opts = {}, timeout = 7000) {
  if (!API_BASE) throw new Error("no api");
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(API_BASE + path, {
      ...opts, signal: ctrl.signal,
      headers: { "content-type": "application/json", ...(opts.headers || {}) },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || "http " + res.status);
    return body;
  } finally { clearTimeout(t); }
}

export async function isOnline() {
  if (online !== null) return online;
  try { await call("/health", {}, 3500); online = true; } catch { online = false; }
  return online;
}

export function adminKey() { return sessionStorage.getItem("khan.adminKey") || ""; }
export function setAdminKey(k) { sessionStorage.setItem("khan.adminKey", k || ""); }

export async function loadStock(force = false) {
  if (!force && stockCache.size) return stockCache;
  const c = await call("/api/stock", {}, 12000);
  stockCache = new Map(Object.entries(c.stock || {}).map(([k, v]) => [k, Number(v)]));
  return stockCache;
}

export const stockFor = sku => (stockCache.has(sku) ? stockCache.get(sku) : null);
export function applyStock(map) { stockCache = map; }

export async function createOrder(payload) {
  return call("/api/orders", { method: "POST", body: JSON.stringify(payload) }, 10000);
}
export async function ordersByEmail(email) {
  return call("/api/orders?email=" + encodeURIComponent(email));
}
export async function allOrders() {
  return call("/api/orders", { headers: { "x-admin-key": adminKey() } });
}
export async function orderById(id) { return call("/api/orders/" + encodeURIComponent(id)); }
export async function setStatus(id, status) {
  return call("/api/orders/" + encodeURIComponent(id) + "/status",
    { method: "POST", headers: { "x-admin-key": adminKey() }, body: JSON.stringify({ status }) });
}
export async function setStock(sku, stock) {
  return call("/api/stock/" + encodeURIComponent(sku),
    { method: "POST", headers: { "x-admin-key": adminKey() }, body: JSON.stringify({ stock }) });
}
export async function summary() {
  return call("/api/admin/summary", { headers: { "x-admin-key": adminKey() } });
}
