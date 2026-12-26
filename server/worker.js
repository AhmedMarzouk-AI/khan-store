/* KHAN store API: orders, order status and inventory on Cloudflare Workers + D1.
   Public reads and order creation; every stock/status write needs the admin key. */

const ORIGINS = [
  "https://ahmedmarzouk-ai.github.io",
  "http://localhost:8899",
  "http://127.0.0.1:8899",
];

const cors = req => {
  const o = req.headers.get("Origin") || "";
  const allow = ORIGINS.includes(o) ? o : ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "content-type,x-admin-key",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
};

const json = (body, status, req) =>
  new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cors(req) },
  });

const isAdmin = (req, env) => {
  const k = req.headers.get("x-admin-key") || "";
  return !!env.ADMIN_KEY && k.length > 20 && k === env.ADMIN_KEY;
};

const newId = () =>
  "KHN-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 5);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });

    try {
      if (path === "/health") {
        const s = await env.DB.prepare("SELECT COUNT(*) AS n FROM stock").first();
        const o = await env.DB.prepare("SELECT COUNT(*) AS n FROM orders").first();
        return json({ ok: true, skus: s?.n || 0, orders: o?.n || 0, at: new Date().toISOString() }, 200, req);
      }

      if (path === "/api/stock" && req.method === "GET") {
        const skus = (url.searchParams.get("skus") || "").split(",").filter(Boolean).slice(0, 8000);
        const rows = skus.length
          ? await env.DB.prepare(
              `SELECT sku, qty FROM stock WHERE sku IN (${skus.map(() => "?").join(",")})`
            ).bind(...skus).all()
          : await env.DB.prepare("SELECT sku, qty FROM stock").all();
        const map = {};
        for (const r of rows.results || []) map[r.sku] = r.qty;
        return json({ stock: map, count: Object.keys(map).length, version: Date.now() }, 200, req);
      }

      if (path === "/api/orders" && req.method === "POST") return await placeOrder(req, env);
      if (path === "/api/orders" && req.method === "GET") return await listOrders(req, env, url);
      if (path.startsWith("/api/orders/") && req.method === "GET") return await getOrder(req, env, path.split("/")[3]);
      if (path.startsWith("/api/orders/") && path.endsWith("/status") && req.method === "POST")
        return await setStatus(req, env, path.split("/")[3]);
      if (path.startsWith("/api/stock/") && req.method === "POST") return await setStock(req, env, path.slice(11));
      if (path === "/api/seed" && req.method === "POST") return await seedStock(req, env);
      if (path === "/api/admin/summary" && req.method === "GET") return await summary(req, env);
      return json({ error: "not found", path }, 404, req);
    } catch (err) {
      return json({ error: String(err && err.message || err) }, 500, req);
    }
  },
};

/* Order placement: validate, check stock, decrement and insert in one batch.
   D1 runs a batch as a single transaction, so stock cannot go negative on a
   partial write. */
async function placeOrder(req, env) {
  const body = await req.json().catch(() => null);
  if (!body || !Array.isArray(body.items) || !body.items.length) return json({ error: "items required" }, 400, req);
  const items = body.items.slice(0, 40).map(it => ({
    sku: String(it.sku || "").slice(0, 64),
    title: String(it.title || "").slice(0, 160),
    qty: Math.max(1, Math.min(20, Number(it.qty) || 1)),
    unit: Math.max(0, Math.round(Number(it.unit) || 0)),
  }));
  if (items.some(it => !it.sku)) return json({ error: "bad item" }, 400, req);
  const a = body.address || {};
  for (const f of ["name", "phone", "email", "gov", "street"]) {
    if (!String(a[f] || "").trim()) return json({ error: "missing " + f }, 400, req);
  }
  if (!/^01[0-9]{9}$/.test(String(a.phone).replace(/\s/g, ""))) return json({ error: "bad phone" }, 400, req);

  const skus = items.map(i => i.sku);
  const have = await env.DB.prepare(
    `SELECT sku, qty FROM stock WHERE sku IN (${skus.map(() => "?").join(",")})`
  ).bind(...skus).all();
  const stock = {};
  for (const r of have.results || []) stock[r.sku] = r.qty;
  for (const it of items) {
    const left = stock[it.sku];
    if (left !== undefined && left < it.qty) return json({ error: "out of stock", sku: it.sku, left }, 409, req);
  }

  const subtotal = items.reduce((n, i) => n + i.unit * i.qty, 0);
  const shipping = Math.round(Number(body.shipping) || 0);
  const discount = Math.round(Number(body.discount) || 0);
  const total = Math.max(0, subtotal + shipping - discount);
  const id = newId();
  const now = Date.now();

  const stmts = [
    env.DB.prepare(
      `INSERT INTO orders (id, created_at, status, email, name, phone, gov, street, building, notes, delivery, payment, subtotal, shipping, discount, total)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(id, now, "placed", String(a.email).slice(0, 120), String(a.name).slice(0, 120),
      String(a.phone).slice(0, 20), String(a.gov).slice(0, 60), String(a.street).slice(0, 200),
      String(a.building || "").slice(0, 60), String(a.notes || "").slice(0, 300),
      String(body.delivery || "standard"), "disabled", subtotal, shipping, discount, total),
  ];
  for (const it of items) {
    stmts.push(env.DB.prepare("INSERT INTO order_items (order_id, sku, title, qty, unit) VALUES (?,?,?,?,?)")
      .bind(id, it.sku, it.title, it.qty, it.unit));
    stmts.push(env.DB.prepare("UPDATE stock SET qty = qty - ?, updated_at = ? WHERE sku = ?")
      .bind(it.qty, now, it.sku));
  }
  await env.DB.batch(stmts);
  return json({ id, status: "placed", subtotal, shipping, discount, total, at: now }, 201, req);
}

async function orderRows(env, id) {
  const o = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first();
  if (!o) return null;
  const items = await env.DB.prepare("SELECT sku, title, qty, unit FROM order_items WHERE order_id = ?").bind(id).all();
  return { ...o, items: items.results || [] };
}

async function getOrder(req, env, id) {
  const o = await orderRows(env, String(id || "").slice(0, 40));
  return o ? json({ order: o }, 200, req) : json({ error: "not found" }, 404, req);
}

async function listOrders(req, env, url) {
  const email = (url.searchParams.get("email") || "").trim().toLowerCase();
  const admin = isAdmin(req, env);
  if (!email && !admin) return json({ error: "email required" }, 400, req);
  const rows = email
    ? await env.DB.prepare("SELECT * FROM orders WHERE lower(email) = ? ORDER BY created_at DESC LIMIT 50").bind(email).all()
    : await env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 100").all();
  const out = [];
  for (const o of rows.results || []) {
    const items = await env.DB.prepare("SELECT sku, title, qty, unit FROM order_items WHERE order_id = ?").bind(o.id).all();
    out.push({ ...o, items: items.results || [] });
  }
  return json({ orders: out, count: out.length }, 200, req);
}

async function setStatus(req, env, id) {
  if (!isAdmin(req, env)) return json({ error: "admin key required" }, 401, req);
  const body = await req.json().catch(() => ({}));
  const next = String(body.status || "");
  if (!["placed", "packed", "shipped", "delivered"].includes(next)) return json({ error: "bad status" }, 400, req);
  await env.DB.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(next, id).run();
  return json({ id, status: next }, 200, req);
}

async function setStock(req, env, sku) {
  if (!isAdmin(req, env)) return json({ error: "admin key required" }, 401, req);
  const body = await req.json().catch(() => ({}));
  const qty = Math.max(0, Math.round(Number(body.stock) || 0));
  await env.DB.prepare(
    "INSERT INTO stock (sku, qty, updated_at) VALUES (?,?,?) ON CONFLICT(sku) DO UPDATE SET qty = excluded.qty, updated_at = excluded.updated_at"
  ).bind(sku, qty, Date.now()).run();
  return json({ sku, stock: qty }, 200, req);
}

async function seedStock(req, env) {
  if (!isAdmin(req, env)) return json({ error: "admin key required" }, 401, req);
  const body = await req.json().catch(() => null);
  if (!body || !Array.isArray(body.rows)) return json({ error: "rows required" }, 400, req);
  const now = Date.now();
  let n = 0;
  for (let i = 0; i < body.rows.length; i += 100) {
    const chunk = body.rows.slice(i, i + 100);
    await env.DB.batch(chunk.map(([sku, qty]) =>
      env.DB.prepare("INSERT INTO stock (sku, qty, updated_at) VALUES (?,?,?) ON CONFLICT(sku) DO UPDATE SET qty = excluded.qty")
        .bind(String(sku), Math.max(0, Math.round(Number(qty) || 0)), now)));
    n += chunk.length;
  }
  return json({ seeded: n }, 200, req);
}

async function summary(req, env) {
  if (!isAdmin(req, env)) return json({ error: "admin key required" }, 401, req);
  const o = await env.DB.prepare(
    "SELECT COUNT(*) AS orders, COALESCE(SUM(total),0) AS revenue, COALESCE(AVG(total),0) AS aov FROM orders"
  ).first();
  const byStatus = await env.DB.prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status").all();
  const low = await env.DB.prepare("SELECT COUNT(*) AS n FROM stock WHERE qty <= 5").all();
  const top = await env.DB.prepare(
    "SELECT sku, title, SUM(qty) AS units FROM order_items GROUP BY sku ORDER BY units DESC LIMIT 8"
  ).all();
  return json({ ...o, byStatus: byStatus.results || [], lowStock: low.results?.[0]?.n || 0, top: top.results || [] }, 200, req);
}
