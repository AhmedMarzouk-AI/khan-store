/* KHAN — boot, router and the chrome around every page. */
import {
  $, $$, esc, money, num, IMG, state, loadCatalog, bySku, cart, wish, store, toast,
  openDrawer, closeDrawer, closeSheet, on, recordVisit, recordQuery, openSheet,
} from "./core.js";
import { ensureIndex, suggest } from "./search.js";
import { ensureReco } from "./reco.js";
import {
  home, listing, productPage, cartPage, checkoutPage, orderPage, accountPage,
  wishlistPage, helpPage, adminPage, notFound,
} from "./pages.js";

window.__khan = { openSheet, closeSheet };

function parse() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, qs] = raw.split("?");
  return { path: path.replace(/\/$/, "") || "/", params: Object.fromEntries(new URLSearchParams(qs || "")) };
}

let renderToken = 0;

async function render() {
  const token = ++renderToken;
  const { path, params } = parse();
  const main = $("#main");
  recordVisit(path.split("/")[1] || "home");
  let page;
  try {
    if (path === "/") page = await home();
    else if (path.startsWith("/d/")) page = await listing({ deptSlug: path.slice(3), params });
    else if (path === "/s") page = await listing({ q: params.q || "", params });
    else if (path.startsWith("/p/")) page = await productPage(decodeURIComponent(path.slice(3)));
    else if (path === "/cart") page = await cartPage();
    else if (path === "/checkout") page = await checkoutPage();
    else if (path.startsWith("/order/")) page = await orderPage(decodeURIComponent(path.slice(7)));
    else if (path === "/account") page = await accountPage();
    else if (path === "/wishlist") page = await wishlistPage();
    else if (path === "/help") page = await helpPage();
    else if (path === "/admin") page = await adminPage();
    else page = await notFound();
  } catch (err) {
    console.error(err);
    page = { html: `<div class="wrap" style="padding:70px 0"><div class="empty"><h3>Something broke on this page</h3><p>${esc(err.message || String(err))}</p><a class="btn" href="#/">Back to the home page</a></div></div>`, mount() {} };
  }
  if (token !== renderToken) return;
  main.innerHTML = page.html;
  page.mount?.(main);
  window.scrollTo(0, 0);
  syncChrome(path);
}

function syncChrome(path) {
  const tab = path === "/" ? "home" : path === "/cart" || path === "/checkout" ? "cart"
    : path === "/account" || path === "/wishlist" ? "account" : path.startsWith("/s") ? "search" : "";
  $$(".tabbar a").forEach(a => a.classList.toggle("is-on", a.dataset.tab === tab));
  const seg = path.split("/")[1];
  $$("#deptNav a").forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === "#/d/" + seg));
  updateCounts();
}

export function updateCounts() {
  const n = cart.count();
  const bag = $("#bagCount"), tabBag = $("#tabBag");
  if (bag) { bag.hidden = !n; bag.textContent = n; }
  if (tabBag) { tabBag.hidden = !n; tabBag.textContent = n; }
  const w = $("#wishCount");
  if (w) { w.hidden = !store.wish.length; w.textContent = store.wish.length; }
  if (!$("#drawer").hidden) drawDrawer();
}

/* ---------------------------------------------------------------- drawer */
const thumb = p => `<img src="${IMG.url(p.img)}" alt="" loading="lazy" onerror="this.classList.add('img--dead')">`;

function drawDrawer() {
  const lines = cart.lines();
  const body = $("#drawerBody"), foot = $("#drawerFoot"), count = $("#drawerCount");
  if (!lines.length) {
    count.textContent = "";
    body.innerHTML = `<div class="drawer__empty"><p>Your bag is empty.</p></div>`;
    foot.innerHTML = "";
    return;
  }
  count.textContent = "(" + cart.count() + ")";
  body.innerHTML = lines.map(l => `<div class="dline">
    <a href="#/p/${encodeURIComponent(l.sku)}" data-close-drawer>${thumb(l.p)}</a>
    <div><a class="dline__t" href="#/p/${encodeURIComponent(l.sku)}" data-close-drawer>${esc(l.p.title.slice(0, 48))}</a>
      <span class="dline__b">${esc(l.p.brand)}</span>
      <div class="qty qty--sm"><button data-dq="-1" data-sku="${esc(l.sku)}">-</button><input value="${l.qty}" readonly aria-label="Quantity"><button data-dq="1" data-sku="${esc(l.sku)}">+</button></div>
    </div>
    <div class="dline__p">${money(l.total)}</div>
  </div>`).join("");
  const ship = cart.shipping();
  foot.innerHTML = `<div class="summary__row"><span>Subtotal</span><b>${money(cart.subtotal())}</b></div>
    <div class="summary__row"><span>Delivery</span><b>${ship ? money(ship) : "Free"}</b></div>
    <a class="btn btn--block" href="#/checkout" data-close-drawer>Checkout</a>
    <a class="btn btn--ghost btn--block" href="#/cart" data-close-drawer>Open the bag page</a>`;
}

/* ---------------------------------------------------------------- suggest */
let sugTimer = null;
function wireSearch() {
  const form = $("#searchForm"), input = $("#searchInput"), box = $("#suggest");
  let sel = -1;
  const hide = () => { box.hidden = true; sel = -1; };
  const draw = q => {
    if (!q.trim()) return hide();
    const { items, total } = suggest(q, 6);
    if (!items.length) {
      box.innerHTML = `<div class="suggest__group">No match</div><div class="suggest__all"><span class="muted">Nothing for "${esc(q)}"</span></div>`;
      box.hidden = false;
      return;
    }
    box.innerHTML = `<div class="suggest__group">${num(total)} matches</div>` +
      items.map((p, i) => `<a class="suggest__row" href="#/p/${encodeURIComponent(p.sku)}" data-i="${i}">
        ${thumb(p)}<div><b>${esc(p.title.slice(0, 52))}</b><br><span>${esc(p.brand)} - ${money(p.price)}</span></div></a>`).join("") +
      `<a class="suggest__all" href="#/s?q=${encodeURIComponent(q)}"><span>See all ${num(total)} results</span><span>Enter</span></a>`;
    box.hidden = false;
  };
  input.addEventListener("input", () => { clearTimeout(sugTimer); sugTimer = setTimeout(() => draw(input.value), 90); });
  input.addEventListener("focus", () => { if (input.value.trim()) draw(input.value); });
  input.addEventListener("keydown", e => {
    const rows = $$(".suggest__row", box);
    if (e.key === "Escape") { hide(); input.blur(); }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && rows.length) {
      e.preventDefault();
      sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
      rows.forEach((r, i) => r.setAttribute("aria-selected", i === sel));
    }
    if (e.key === "Enter" && sel >= 0 && rows[sel]) { e.preventDefault(); location.hash = rows[sel].getAttribute("href"); hide(); }
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const q = input.value.trim();
    hide();
    location.hash = q ? "#/s?q=" + encodeURIComponent(q) : "#/s?q=";
    input.blur();
  });
  document.addEventListener("click", e => { if (!form.contains(e.target)) hide(); });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      e.preventDefault(); input.focus();
    }
  });
}

/* ---------------------------------------------------------------- boot */
function wireChrome() {
  $("#bagBtn").onclick = openDrawer;
  document.addEventListener("click", e => {
    if (e.target.closest("[data-close-drawer]")) closeDrawer();
    if (e.target.closest("[data-close-sheet]")) closeSheet();
    const save = e.target.closest("[data-save]");
    if (save) {
      e.preventDefault();
      const on = wish.toggle(save.dataset.save);
      save.dataset.on = on ? "1" : "0";
      const svg = save.querySelector("path");
      if (svg) svg.setAttribute("fill", on ? "currentColor" : "none");
      toast(on ? "Saved to your list" : "Removed from your list");
      updateCounts();
    }
    const quick = e.target.closest("[data-quick]");
    if (quick && !quick.disabled) {
      e.preventDefault();
      cart.add(quick.dataset.quick, 1, null);
      toast("Added to your bag", { label: "View bag", run: openDrawer });
      openDrawer();
    }
    const dq = e.target.closest("[data-dq]");
    if (dq) {
      const line = cart.lines().find(l => l.sku === dq.dataset.sku);
      if (line) cart.setQty(dq.dataset.sku, line.qty + Number(dq.dataset.dq), null);
    }
    if (e.target.closest("[data-focus-search]")) { e.preventDefault(); $("#searchInput").focus(); }
  });
  on("cart", () => { updateCounts(); if (location.hash.startsWith("#/cart")) render(); });
  on("wish", updateCounts);
  window.addEventListener("hashchange", render);
}

function buildNav() {
  const c = state.catalog;
  $("#deptNav").innerHTML = c.depts.map(d => `<a href="#/d/${d.slug}">${esc(d.name)}</a>`).join("") +
    `<a href="#/s?sort=newest">New in</a><a href="#/s?deals=1">Reduced</a>`;
  $("#footCols").innerHTML = `
    <div><h4>Shop</h4>${c.depts.slice(0, 6).map(d => `<a href="#/d/${d.slug}">${esc(d.name)}</a>`).join("")}</div>
    <div><h4>More</h4>${c.depts.slice(6, 12).map(d => `<a href="#/d/${d.slug}">${esc(d.name)}</a>`).join("")}</div>
    <div><h4>Help</h4><a href="#/help">Delivery and returns</a><a href="#/help">Payment</a><a href="#/account">Your orders</a><a href="#/wishlist">Saved items</a></div>
    <div><h4>About</h4><a href="#/help">Where the data comes from</a><a href="#/admin">Store admin</a></div>`;
  $("#searchInput").placeholder = "Search " + num(c.rows.length) + " products";
}

async function boot() {
  wireChrome();
  $("#main").innerHTML = `<div class="wrap" style="padding:60px 0"><div class="bootline"></div></div>`;
  await loadCatalog();
  window.__khanDepts = state.catalog.depts.map(d => d.slug);
  buildNav();
  wireSearch();
  await ensureReco();
  try {
    const api = await import("./api.js");
    if (await api.isOnline()) {
      window.__khanStock = await api.loadStock();
      window.__khanOnline = true;
    }
  } catch { window.__khanOnline = false; }
  await render();
  ensureIndex().catch(() => {});
  updateCounts();
}

boot();
