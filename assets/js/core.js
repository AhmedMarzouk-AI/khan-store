/* KHAN — state, storage and helpers shared by every page. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const money = n => "EGP " + Math.round(n).toLocaleString("en-US");
export const num = n => (n || 0).toLocaleString("en-US");
export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const pct = (a, b) => (b ? Math.round((1 - a / b) * 100) : 0);

export const IMG = {
  /* Images are hotlinked from the source catalogue: Open Food Facts packs,
     Open Library covers, DummyJSON product shots. */
  url(ref, size = "card") {
    if (!ref) return "";
    const kind = ref.slice(0, 1), path = ref.slice(2);
    if (kind === "o") return "https://images.openfoodfacts.org/images/products/" + path;
    if (kind === "l") return "https://covers.openlibrary.org/b/id/" + path + (size === "card" ? "-M.jpg" : "-L.jpg");
    if (kind === "d") return "https://cdn.dummyjson.com/product-images/" + path;
    return "";
  },
};

const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export const store = {
  cart: read("khan.cart", []), wish: read("khan.wish", []), orders: read("khan.orders", []),
  acct: read("khan.acct", null), views: read("khan.views", []), queries: read("khan.queries", []),
  visits: read("khan.visits", {}), overrides: read("khan.overrides", {}), coupons: read("khan.coupons", []),
  save(key) { write("khan." + key, this[key]); },
};

const bus = new EventTarget();
export const emit = (name, detail) => bus.dispatchEvent(new CustomEvent(name, { detail }));
export const on = (name, fn) => bus.addEventListener(name, fn);

export function toast(msg, action) {
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button class="toast__act">${esc(action.label)}</button>` : ""}`;
  if (action) el.querySelector(".toast__act").onclick = () => { action.run(); el.remove(); };
  $("#toasts").append(el);
  requestAnimationFrame(() => el.classList.add("toast--in"));
  setTimeout(() => { el.classList.remove("toast--in"); setTimeout(() => el.remove(), 300); }, action ? 5600 : 3000);
}

export const state = { catalog: null, byId: new Map(), search: null, reco: null, rails: null, details: new Map() };

export function rowObj(r) {
  const [sku, title, brand, di, si, price, was, rat, rc, img, flags, interest, created, stock] = r;
  return { sku, title, brand, di, si, price, was, rat: rat / 10, rc, img, flags, interest, created, stock };
}

export async function loadCatalog() {
  if (state.catalog) return state.catalog;
  const c = await fetch("data/catalog.json").then(r => r.json());
  state.catalog = c;
  c.rows.forEach((row, i) => state.byId.set(row[0], { ...rowObj(row), i }));
  return c;
}

export const product = i => state.byId.get(state.catalog.rows[i][0]);
export const bySku = sku => state.byId.get(sku) || null;
export const deptOf = p => state.catalog.depts[p.di];
export const subOf = p => state.catalog.subs[p.si];

export async function detail(sku) {
  const p = bySku(sku);
  if (!p) return null;
  const slug = deptOf(p).slug;
  if (!state.details.has(slug)) {
    const d = await fetch(`data/products/${slug}.json`).then(r => r.json());
    for (const [k, v] of Object.entries(d)) state.details.set(k, v);
  }
  return state.details.get(sku) || null;
}

export function priceOf(p) { const o = store.overrides[p.sku]; return o && o.price ? o.price : p.price; }
export function stockOf(p) {
  const srv = window.__khanStock && window.__khanStock.get(p.sku);
  if (srv != null) return srv;
  const o = store.overrides[p.sku];
  return o && o.stock != null ? o.stock : p.stock;
}

export const cart = {
  lines() {
    return store.cart.map(l => {
      const p = bySku(l.sku);
      if (!p) return null;
      const unit = priceOf(p) + (l.variant && l.variant.extra ? l.variant.extra : 0);
      return { ...l, p, unit, total: unit * l.qty };
    }).filter(Boolean);
  },
  count() { return store.cart.reduce((n, l) => n + l.qty, 0); },
  add(sku, qty = 1, variant = null) {
    const line = store.cart.find(l => l.sku === sku && JSON.stringify(l.variant) === JSON.stringify(variant));
    if (line) line.qty = Math.min(20, line.qty + qty);
    else store.cart.push({ sku, qty, variant });
    store.save("cart"); emit("cart");
  },
  setQty(sku, qty, variant = null) {
    const line = store.cart.find(l => l.sku === sku && JSON.stringify(l.variant) === JSON.stringify(variant));
    if (!line) return;
    line.qty = Math.max(1, Math.min(20, qty));
    store.save("cart"); emit("cart");
  },
  remove(sku, variant = null) {
    store.cart = store.cart.filter(l => !(l.sku === sku && JSON.stringify(l.variant) === JSON.stringify(variant)));
    store.save("cart"); emit("cart");
  },
  clear() { store.cart = []; store.save("cart"); emit("cart"); },
  subtotal() { return this.lines().reduce((n, l) => n + l.total, 0); },
  shipping() { const s = this.subtotal(); return !s ? 0 : (s >= 1500 ? 0 : 60); },
  discount() { return store.coupons.reduce((n, c) => n + (c.flat || 0), 0); },
  total() { return Math.max(0, this.subtotal() + this.shipping() - this.discount()); },
};

export const COUPONS = { KHAN10: { pct: 10, label: "10% off" }, WELCOME50: { flat: 50, label: "EGP 50 off" } };

export const wish = {
  has(sku) { return store.wish.includes(sku); },
  toggle(sku) {
    const on = this.has(sku);
    store.wish = on ? store.wish.filter(s => s !== sku) : [sku, ...store.wish].slice(0, 200);
    store.save("wish"); emit("wish");
    return !on;
  },
};

export function recordView(sku) { store.views = [sku, ...store.views.filter(s => s !== sku)].slice(0, 40); store.save("views"); }
export function recordQuery(q, n) {
  if (!q || q.length < 2) return;
  store.queries = [{ q, n, t: Date.now() }, ...store.queries].slice(0, 300);
  store.save("queries");
}
export function recordVisit(route) {
  const day = new Date().toISOString().slice(0, 10);
  store.visits[day] = (store.visits[day] || 0) + 1;
  store.visits.routes = store.visits.routes || {};
  store.visits.routes[route] = (store.visits.routes[route] || 0) + 1;
  store.save("visits");
}

export const STATUS = ["placed", "packed", "shipped", "delivered"];
export function placeOrder(draft) {
  const n = 100000 + store.orders.length * 7 + Math.floor(Math.random() * 900);
  const order = {
    id: "KHN-" + n, at: Date.now(), status: "placed", items: draft.items,
    subtotal: draft.subtotal, shipping: draft.shipping, discount: draft.discount, total: draft.total,
    address: draft.address, delivery: draft.delivery, payment: draft.payment, email: draft.address.email,
  };
  store.orders = [order, ...store.orders];
  store.save("orders");
  cart.clear();
  store.coupons = []; store.save("coupons");
  return order;
}

export function openDrawer() {
  const d = $("#drawer");
  d.hidden = false; d.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden"; emit("drawer");
}
export function closeDrawer() {
  const d = $("#drawer");
  d.hidden = true; d.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
export function openSheet(html) {
  const s = $("#sheet");
  $("#sheetPanel").innerHTML = html;
  s.hidden = false; document.body.style.overflow = "hidden";
}
export function closeSheet() {
  $("#sheet").hidden = true; $("#sheetPanel").innerHTML = ""; document.body.style.overflow = "";
}
