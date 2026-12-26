/* Page renderers. Each returns { html, mount(root) }. */
import {
  esc, money, num, IMG, pct, state, product, bySku, deptOf, subOf, detail, priceOf, stockOf,
  cart, wish, store, toast, openDrawer, emit, COUPONS, STATUS,
} from "./core.js";
import { card, grid, railSection, crumbs, empty, pager, stars, priceBlock, imgTag, deptCard } from "./ui.js";
import { run, emptyFilters, SORTS, ensureIndex } from "./search.js";
import { forYou, similar, alsoBought, rail, deptRail, ensureReco } from "./reco.js";
import * as api from "./api.js";

/* Order placement goes to the server when it is reachable, and falls back to
   this device when it is not, so checkout never dead-ends. */
async function place(draft) {
  const btn = document.querySelector("#checkoutForm button[type=submit]");
  const label = btn ? btn.textContent : "";
  if (btn) { btn.disabled = true; btn.textContent = "Placing the order..."; }
  try {
    const res = await api.createOrder({
      items: draft.items.map(it => ({ sku: it.sku, title: it.title, qty: it.qty, unit: it.unit })),
      address: draft.address, delivery: draft.delivery,
      shipping: draft.shipping, discount: draft.discount,
    });
    const mirror = { ...draft, id: res.id, at: res.at || Date.now(), status: res.status || "placed",
                     subtotal: res.subtotal, shipping: res.shipping, discount: res.discount, total: res.total, server: true };
    store.orders = [mirror, ...store.orders.filter(o => o.id !== mirror.id)];
    store.save("orders");
    store.acct = { name: draft.address.name, phone: draft.address.phone, email: draft.address.email,
                   gov: draft.address.gov, street: draft.address.street, building: draft.address.building };
    store.save("acct");
    cart.clear();
    store.coupons = []; store.save("coupons");
    if (window.__khanStock) for (const it of draft.items) {
      const cur = window.__khanStock.get(it.sku);
      if (cur != null) window.__khanStock.set(it.sku, Math.max(0, cur - it.qty));
    }
    toast("Order " + res.id + " placed on the server");
    location.hash = "#/order/" + res.id;
  } catch (err) {
    const local = placeOrder(draft);
    store.acct = { name: draft.address.name, phone: draft.address.phone, email: draft.address.email,
                   gov: draft.address.gov, street: draft.address.street, building: draft.address.building };
    store.save("acct");
    toast("Server unreachable: order kept on this device");
    location.hash = "#/order/" + local.id;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = label; }
  }
}

const hrefDept = d => "#/d/" + d.slug;
const deptBySlug = slug => state.catalog.depts.findIndex(d => d.slug === slug);
const countByDept = () => {
  const c = new Array(state.catalog.depts.length).fill(0);
  for (const r of state.catalog.rows) c[r[3]]++;
  return c;
};

/* ------------------------------------------------------------------ home */
export async function home() {
  await ensureReco();
  const counts = countByDept();
  const best = rail("bestsellers"), deals = rail("deals"), fresh = rail("new"), rated = rail("top_rated");
  const personal = forYou(10);
  const photoFirst = [...best, ...fresh].filter(x => ["computers","mobiles","home","accessories","clothing","shoes","sports"].includes(state.catalog.depts[x.di].slug));
  const photoDepts = ["computers","mobiles","home","accessories","clothing","shoes","sports"];
  const heroTiles = photoDepts.map(slug => deptRail(slug).filter(x => (x.img || "").startsWith("d:"))[0]).filter(Boolean).slice(0, 3);
  const heroFallback = (best.length ? best : fresh).slice(0, 3);
  const lastView = store.views.map(bySku).filter(Boolean)[0];
  const because = lastView ? similar(lastView.sku, 8) : [];
  const total = state.catalog.rows.length;
  const sources = state.catalog.sources || [];

  const html = `
  <section class="hero"><div class="wrap hero__grid">
    <div class="hero__copy">
      <div class="eyebrow">Egypt · delivered in 2–4 days</div>
      <h1 class="display">Real products,<br><em>ranked honestly.</em></h1>
      <p class="hero__lede">${num(total)} products from three open catalogues, searched in the browser with BM25 and sorted by what you actually asked for. No sponsored slots, no bought placement.</p>
      <div class="hero__cta">
        <a class="btn" href="#/s?q=" data-focus-search>Start with a search</a>
        <a class="btn btn--ghost" href="#/d/${state.catalog.depts[0].slug}">Browse departments</a>
      </div>
      <div class="hero__stats">
        <div><b>${num(total)}</b><span>Products</span></div>
        <div><b>${state.catalog.depts.length}</b><span>Departments</span></div>
        <div><b>2–4</b><span>Days to door</span></div>
      </div>
    </div>
    <div class="hero__art">
      ${(heroTiles.length >= 3 ? heroTiles : heroFallback).map(p => `<a class="hero__tile" href="#/p/${encodeURIComponent(p.sku)}">
        ${imgTag(p, "full")}
        <span class="hero__cap"><b>${esc(p.title)}</b><span>${money(priceOf(p))}</span></span>
      </a>`).join("")}
    </div>
  </div></section>

  <div class="band"><div class="wrap band__in">
    <span class="band__item">Free delivery over EGP 1,500</span>
    <span class="band__item">30-day returns</span>
    <span class="band__item">Checkout is disabled: no payment is taken</span>
    <span class="band__item">Next-day dispatch before 2pm</span>
  </div></div>

  <div class="deals"><div class="wrap">
    <div class="deals__head">
      <div><div class="eyebrow" style="color:rgba(255,255,255,.55)">Today only</div>
      <h2 class="sec-title">${deals.length ? "Reduced today" : "No reductions today"}</h2></div>
      <div class="clock">Ends in <b id="cd-h">--</b>:<b id="cd-m">--</b>:<b id="cd-s">--</b></div>
    </div>
    ${deals.length ? `<div class="rail">${deals.slice(0, 10).map(p => card(p)).join("")}</div>`
      : `<p class="muted">Nothing is on reduction right now. The catalogue price is the price.</p>`}
  </div></div>

  <div class="wrap">
    ${personal.length ? railSection({ title: "For you", sub: "Built from what you have opened on this device, merged with the catalogue's similarity graph.", items: personal, more: "#/s?sort=popular", moreLabel: "See the catalogue" }) : ""}
    ${railSection({ title: "Most looked at", sub: "Ranked by the popularity signal each source provides: scans for food, editions and reader ratings for books, ratings for the rest.", items: best, more: "#/s?sort=popular", moreLabel: "See all" })}
    ${because.length ? railSection({ title: "Because you looked at " + lastView.title.slice(0, 40), sub: "Nearest neighbours by cosine similarity over title, brand, category and specification text.", items: because, more: "#/p/" + encodeURIComponent(lastView.sku), moreLabel: "Back to it" }) : ""}

    <section class="sec">
      <div class="sec__head"><div><h2 class="sec-title">Departments</h2>
      <p>${state.catalog.depts.length} departments, ${state.catalog.subs.length} subcategories, ${num(total)} products.</p></div></div>
      <div class="deptgrid">
        ${state.catalog.depts.map((d, i) => deptCard(d, counts[i], deptRail(d.slug)[0]?.img || "")).join("")}
      </div>
    </section>

    ${railSection({ title: "New in", sub: "Added to the catalogue most recently.", items: fresh, more: "#/s?sort=newest", moreLabel: "See all" })}
    ${railSection({ title: "Best rated", sub: "Only items the source has actually rated, 4.2 and above.", items: rated, more: "#/s?sort=rating", moreLabel: "See all" })}

    <section class="sec">
      <div class="sec__head"><div><h2 class="sec-title">Where the data comes from</h2>
      <p>Nothing here is invented: every title, brand, cover, pack image and attribute is a record from one of these catalogues.</p></div></div>
      <div class="srclist">
        ${sources.map(s => `<div class="srclist__row">
          <div><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>
          <p>${esc(s.note)}</p>
          <a class="link" href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.u.replace("https://", ""))}</a>
        </div>`).join("")}
      </div>
    </section>
  </div>`;

  return { html, mount(root) { startCountdown(root); } };
}

function startCountdown(root) {
  const tick = () => {
    const now = new Date(), end = new Date(now);
    end.setHours(24, 0, 0, 0);
    const s = Math.max(0, Math.floor((end - now) / 1000));
    const el = root.querySelector("#cd-h");
    if (!el) return;
    el.textContent = String(Math.floor(s / 3600)).padStart(2, "0");
    root.querySelector("#cd-m").textContent = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    root.querySelector("#cd-s").textContent = String(s % 60).padStart(2, "0");
  };
  tick();
  const id = setInterval(tick, 1000);
  window.addEventListener("hashchange", () => clearInterval(id), { once: true });
}

/* ------------------------------------------------------------------ listing */
export async function listing({ deptSlug = null, q = "", params = {} } = {}) {
  await ensureIndex();
  await ensureReco();
  const di = deptSlug ? deptBySlug(deptSlug) : -1;
  if (deptSlug && di < 0) return notFound();
  const dept = di >= 0 ? state.catalog.depts[di] : null;

  const F = emptyFilters();
  if (di >= 0) F.dept = di;
  if (params.sub != null) F.sub = Number(params.sub);
  if (params.deals === "1") F.deals = true;
  let sort = params.sort || (q ? "relevance" : "popular");
  let page = Math.max(1, Number(params.page) || 1);
  const per = 24;

  const title = q ? `“${q}”` : dept ? dept.name : "All products";
  const blurb = q
    ? "Ranked by BM25 over title, brand, category and specification text. Filters apply to the ranked set."
    : dept ? dept.promise : "The whole catalogue, most looked at first.";

  let out = run({ q, filters: F, sort, page, per });

  const chips = () => {
    const c = [];
    if (F.sub != null) c.push(chip("sub", state.catalog.subs[F.sub].name));
    [...F.brand].forEach(b => c.push(chip("brand:" + b, b)));
    if (F.min != null || F.max != null) c.push(chip("price", `${money(F.min || 0)} – ${F.max ? money(F.max) : "any"}`));
    if (F.rating) c.push(chip("rating", `${F.rating}★ & up`));
    if (F.inStock) c.push(chip("stock", "In stock"));
    if (F.deals) c.push(chip("deals", "Reduced"));
    return c.length ? `<div class="chips">${c.join("")}<button class="chip chip--clear" data-clear>Clear all</button></div>` : "";
  };
  const chip = (key, label) => `<span class="chip">${esc(label)}<button data-chip="${esc(key)}" aria-label="Remove filter">
    <svg viewBox="0 0 24 24" width="12" height="12"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" fill="none"/></svg></button></span>`;

  const facetHTML = () => {
    const f = out.facets;
    const deptRows = state.catalog.depts.map((d, i) => ({ d, i, n: f.depts.get(i) || 0 }))
      .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
    const subRows = state.catalog.subs.map((s, i) => ({ s, i, n: f.subs.get(i) || 0 }))
      .filter(x => x.n > 0 && (!dept || state.catalog.depts.findIndex(d => d.slug === dept.slug) === state.catalog.subs[x.i] ? true : true))
      .filter(x => x.n > 0);
    const brandRows = [...f.brands.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
    const [lo, hi] = [Math.floor((f.prices[0] || 0) / 10) * 10, Math.ceil((f.prices[1] || 0) / 10) * 10];
    return `
      ${dept ? "" : `<div class="facet"><div class="facet__head">Department</div>
        ${deptRows.slice(0, 12).map(x => `<label class="check"><input type="checkbox" data-facet="dept" value="${x.i}" ${F.dept === x.i ? "checked" : ""}>
          <span>${esc(x.d.name)}</span><span class="n">${num(x.n)}</span></label>`).join("")}</div>`}
      ${deptRows.length && dept ? `<div class="facet"><div class="facet__head">Subcategory</div>
        ${subRows.slice(0, 14).map(x => `<label class="check"><input type="checkbox" data-facet="sub" value="${x.i}" ${F.sub === x.i ? "checked" : ""}>
          <span>${esc(x.s.name)}</span><span class="n">${num(x.n)}</span></label>`).join("")}</div>` : ""}
      <div class="facet"><div class="facet__head">Price</div>
        <div class="price-range">
          <input type="number" inputmode="numeric" placeholder="${lo}" value="${F.min ?? ""}" data-price="min" aria-label="Minimum price">
          <span class="muted">to</span>
          <input type="number" inputmode="numeric" placeholder="${hi}" value="${F.max ?? ""}" data-price="max" aria-label="Maximum price">
        </div>
        <input class="range" type="range" min="${lo}" max="${hi}" step="10" value="${F.max ?? hi}" data-price="range" aria-label="Maximum price slider">
      </div>
      <div class="facet"><div class="facet__head">Rating</div>
        ${[4, 3].map(r => `<label class="check"><input type="radio" name="rating" data-facet="rating" value="${r}" ${F.rating === r ? "checked" : ""}>
          <span>${r}★ and up</span><span class="n">${num(f.ratings.get(r) || 0)}</span></label>`).join("")}
        <label class="check"><input type="radio" name="rating" data-facet="rating" value="0" ${!F.rating ? "checked" : ""}><span>Any rating</span></label>
      </div>
      <div class="facet"><div class="facet__head">Availability</div>
        <label class="check"><input type="checkbox" data-facet="stock" ${F.inStock ? "checked" : ""}><span>In stock only</span><span class="n">${num(f.stock)}</span></label>
        <label class="check"><input type="checkbox" data-facet="deals" ${F.deals ? "checked" : ""}><span>Reduced today</span><span class="n">${num(f.deals)}</span></label>
      </div>
      ${brandRows.length ? `<div class="facet"><div class="facet__head">Brand</div>
        ${brandRows.map(([b, n]) => `<label class="check"><input type="checkbox" data-facet="brand" value="${esc(b)}" ${F.brand.has(b) ? "checked" : ""}>
          <span>${esc(b)}</span><span class="n">${num(n)}</span></label>`).join("")}</div>` : ""}`;
  };

  const toolbarHTML = () => `<div class="toolbar">
      <span class="toolbar__count"><b>${num(out.total)}</b> ${out.total === 1 ? "product" : "products"}${q ? ` for “${esc(q)}”` : ""}</span>
      <div class="toolbar__right">
        <button class="btn btn--ghost btn--sm filters-btn" data-open-filters>Filters${chips() ? " ·" : ""}</button>
        <select class="select" data-sort aria-label="Sort by">
          ${SORTS.map(([v, l]) => `<option value="${v}" ${sort === v ? "selected" : ""}>${l}</option>`).join("")}
        </select>
      </div>
    </div>`;

  const resultsHTML = () => out.total
    ? `${grid(out.items)}${pager(out.page, out.pages)}`
    : empty("Nothing matched", q
        ? `No product in the catalogue matches “${q}” with these filters. Try fewer words, or clear the filters.`
        : "This shelf is empty with the filters you set.", { href: "#/s?q=", label: "Browse everything" });

  const html = `<div class="listing"><div class="wrap">
    ${crumbs([{ label: "Home", href: "#/" }, ...(dept ? [{ label: dept.name, href: hrefDept(dept) }] : []), { label: q ? "Search" : "All products" }])}
    <div class="listing__head">
      <div><h1>${esc(title)}</h1><p>${esc(blurb)}</p></div>
    </div>
    <div class="listing__body">
      <aside class="facets" id="facets">${facetHTML()}</aside>
      <div>
        <div id="toolbar">${toolbarHTML()}</div>
        <div id="chips">${chips()}</div>
        <div id="results">${resultsHTML()}</div>
      </div>
    </div>
  </div></div>`;

  return {
    html,
    mount(root) {
      const refresh = (scroll = false) => {
        out = run({ q, filters: F, sort, page, per });
        page = out.page;
        root.querySelector("#facets").innerHTML = facetHTML();
        root.querySelector("#toolbar").innerHTML = toolbarHTML();
        root.querySelector("#chips").innerHTML = chips();
        root.querySelector("#results").innerHTML = resultsHTML();
        if (scroll) root.querySelector("#results").scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `#/${dept ? "d/" + dept.slug : "s"}?${new URLSearchParams({ ...(q ? { q } : {}), sort, page: String(page) }).toString()}`);
      };
      root.addEventListener("change", e => {
        const t = e.target;
        if (t.dataset.sort !== undefined) { sort = t.value; page = 1; refresh(); return; }
        const kind = t.dataset.facet;
        if (!kind) return;
        if (kind === "dept") { F.dept = t.checked ? Number(t.value) : null; F.sub = null; }
        else if (kind === "sub") { F.sub = t.checked ? Number(t.value) : null; }
        else if (kind === "brand") { t.checked ? F.brand.add(t.value) : F.brand.delete(t.value); }
        else if (kind === "rating") { F.rating = Number(t.value); }
        else if (kind === "stock") { F.inStock = t.checked; }
        else if (kind === "deals") { F.deals = t.checked; }
        page = 1; refresh();
      });
      root.addEventListener("input", e => {
        const t = e.target;
        if (t.dataset.price === "min") { F.min = t.value ? Number(t.value) : null; }
        else if (t.dataset.price === "max") { F.max = t.value ? Number(t.value) : null; }
        else if (t.dataset.price === "range") { F.max = Number(t.value); }
        else return;
        clearTimeout(root._pt);
        root._pt = setTimeout(() => { page = 1; refresh(); }, 350);
      });
      root.addEventListener("click", e => {
        const chipBtn = e.target.closest("[data-chip]");
        if (chipBtn) {
          const k = chipBtn.dataset.chip;
          if (k === "sub") F.sub = null;
          else if (k.startsWith("brand:")) F.brand.delete(k.slice(6));
          else if (k === "price") { F.min = F.max = null; }
          else if (k === "rating") F.rating = 0;
          else if (k === "stock") F.inStock = false;
          else if (k === "deals") F.deals = false;
          page = 1; refresh(); return;
        }
        if (e.target.closest("[data-clear]")) {
          Object.assign(F, emptyFilters(), { dept: di >= 0 ? di : null });
          page = 1; refresh(); return;
        }
        const pg = e.target.closest("[data-page]");
        if (pg && !pg.disabled) { page = Number(pg.dataset.page); refresh(true); return; }
        if (e.target.closest("[data-open-filters]")) {
          const f = root.querySelector("#facets");
          openFiltersSheet(f);
        }
      });
    },
  };
}

function openFiltersSheet(facetEl) {
  const clone = facetEl.cloneNode(true);
  const { openSheet, closeSheet } = window.__khan;
  openSheet(`<div class="sheet__head"><h3>Filters</h3><button data-close-sheet>Close</button></div>
    <div class="sheet__body">${clone.innerHTML}</div>
    <div class="sheet__foot"><button class="btn btn--block" data-close-sheet>Show results</button></div>`);
  const sheet = document.querySelector("#sheetPanel");
  const sync = e => {
    const t = e.target;
    const kind = t.dataset.facet;
    if (!kind) return;
    const real = [...facetEl.querySelectorAll(`[data-facet="${kind}"]`)].find(x => x.value === t.value && x.type === t.type);
    if (real) { real.checked = t.checked; real.dispatchEvent(new Event("change", { bubbles: true })); }
    if (t.type === "radio") {
      [...sheet.querySelectorAll(`[data-facet="${kind}"]`)].forEach(r => { if (r !== t) r.checked = false; });
    }
  };
  sheet.addEventListener("change", sync);
  sheet.addEventListener("input", e => {
    if (e.target.dataset.price) {
      const real = facetEl.querySelector(`[data-price="${e.target.dataset.price}"]`);
      if (real) { real.value = e.target.value; real.dispatchEvent(new Event("input", { bubbles: true })); }
    }
  });
}

/* ------------------------------------------------------------------ product */
export async function productPage(sku) {
  const p = bySku(sku);
  if (!p) return notFound("That product is not in the catalogue.");
  await ensureReco();
  const d = await detail(sku);
  const dept = deptOf(p), sub = subOf(p);
  const price = priceOf(p), stock = stockOf(p);
  const bought = alsoBought(sku, 4);
  const near = similar(sku, 8, new Set([sku]));
  const recent = store.views.map(bySku).filter(x => x && x.sku !== sku).slice(0, 8);
  const eta = new Date(Date.now() + 2 * 864e5);
  const etaStr = eta.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const specs = (d?.s || []).filter(([k]) => k);
  const reviews = d?.r || [];
  const src = d?.src || {};

  const html = `<div class="wrap">
    ${crumbs([{ label: "Home", href: "#/" }, { label: dept.name, href: "#/d/" + dept.slug },
      { label: sub.name, href: "#/d/" + dept.slug + "?sub=" + p.si }, { label: p.title.slice(0, 44) }])}
    <div class="pdp">
      <div class="pdp__media">
        <div class="pdp__stage">${imgTag(p, "full")}
          ${stock <= 0 ? `<span class="pdp__flag">Sold out</span>` : ""}
        </div>
        <div class="pdp__thumbs">
          <button class="pdp__thumb is-on">${imgTag(p, "card")}</button>
          <div class="pdp__thumb pdp__thumb--info"><b>${esc(p.brand)}</b><span>${esc(sub.name)}</span><span>${esc(dept.name)}</span></div>
        </div>
      </div>
      <div class="pdp__info">
        <div class="pdp__brand">${esc(p.brand)}</div>
        <h1 class="pdp__title">${esc(p.title)}</h1>
        <div class="pdp__rating">${stars(p.rat, p.rc)}${p.rc ? `<a class="link" href="#reviews">${num(p.rc)} ${p.rc === 1 ? "rating" : "ratings"}</a>` : `<span class="muted">No rating at the source</span>`}</div>
        <div class="pdp__price">
          <b>${money(price)}</b>
          ${p.was > price ? `<s>${money(p.was)}</s><em>Save ${money(p.was - price)} (${pct(price, p.was)}%)</em>` : ""}
        </div>
        <p class="pdp__tax">Price includes VAT. ${d?.ps === "listed" ? "Converted from the source's listed price." : "Indicative price: this source carries no price."}</p>

        <div class="pdp__stock ${stock <= 0 ? "is-out" : stock <= 5 ? "is-low" : ""}">
          <span class="dot"></span>${stock <= 0 ? "Out of stock" : stock <= 5 ? `Only ${stock} left` : `In stock (${stock})`}
        </div>

        <div class="pdp__buy">
          <div class="qty" role="group" aria-label="Quantity">
            <button data-q="-1" aria-label="Decrease quantity">−</button>
            <input id="qty" value="1" inputmode="numeric" aria-label="Quantity">
            <button data-q="1" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn btn--block" id="addBtn" ${stock <= 0 ? "disabled" : ""}>${stock <= 0 ? "Sold out" : "Add to bag"}</button>
        </div>
        <div class="pdp__buy2">
          <button class="btn btn--ghost btn--block" id="buyBtn" ${stock <= 0 ? "disabled" : ""}>Buy now</button>
          <button class="btn btn--ghost" id="saveBtn" aria-pressed="${wish.has(sku)}">${wish.has(sku) ? "Saved" : "Save"}</button>
        </div>

        <div class="pdp__delivery">
          <div><b>Delivered ${esc(etaStr)}</b><span>Free over EGP 1,500, otherwise EGP 60. Cairo, Giza and Tanta next day.</span></div>
          <label class="pdp__gov">Deliver to
            <select id="gov">${["Cairo", "Giza", "Alexandria", "Gharbia (Tanta)", "Dakahlia", "Sharqia", "Aswan", "Luxor", "Red Sea"].map(g => `<option>${g}</option>`).join("")}</select>
          </label>
        </div>

        <div class="acc">
          <details open><summary>Description</summary><div class="acc__body"><p>${esc(d?.d || "")}</p>
            <ul class="bullets">${(d?.b || []).map(b => `<li>${esc(b)}</li>`).join("")}</ul></div></details>
          <details><summary>Specifications</summary><div class="acc__body">
            <table class="specs">${specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>
          </div></details>
          <details><summary>Delivery &amp; returns</summary><div class="acc__body">
            <p>Dispatch within one working day from the Tanta warehouse. Standard delivery EGP 60, free over EGP 1,500, 2–4 working days. Returns accepted within 30 days in original packaging.</p>
            <p class="muted">Payment is disabled in this build, so nothing can actually be bought yet.</p>
          </div></details>
          <details><summary>Source &amp; licence</summary><div class="acc__body">
            <p><b>${esc(src.n || "Catalogue")}</b> — ${esc(src.l || "")}</p>
            <p class="muted">Product record: ${esc(p.sku)}. ${src.u ? `<a class="link" href="${esc(src.u)}" target="_blank" rel="noopener">Open the record at the source</a>` : ""}</p>
          </div></details>
        </div>
      </div>
    </div>

    ${reviews.length ? `<section class="sec" id="reviews">
      <div class="sec__head"><div><h2 class="sec-title">Reviews</h2><p>Reviews the source published for this product.</p></div></div>
      <div class="reviews">${reviews.map(r => `<article class="review">
        <div class="review__head"><b>${esc(r[0])}</b><span>${esc(String(r[2]).slice(0, 10))}</span></div>
        <div>${stars(Number(r[1]) || 0, 0)}</div>
        <h4>${esc(r[3])}</h4><p>${esc(r[4])}</p></article>`).join("")}</div>
    </section>` : ""}

    ${railSection({ title: "Customers also bought", sub: bought.source === "orders" ? "Pairs from orders actually placed on this device." : bought.source === "mixed" ? "Orders placed here, topped up with catalogue similarity." : "No orders yet, so this rail is the item's nearest neighbours by cosine similarity.", items: bought.items })}
    ${railSection({ title: "Similar items", sub: "Computed from this product's own text: title, brand, category and specifications.", items: near })}
    ${recent.length ? railSection({ title: "Recently viewed", items: recent }) : ""}
  </div>`;

  return {
    html,
    mount(root) {
      const qtyEl = root.querySelector("#qty");
      const step = n => { qtyEl.value = Math.max(1, Math.min(20, (Number(qtyEl.value) || 1) + n)); };
      root.querySelectorAll("[data-q]").forEach(b => b.onclick = () => step(Number(b.dataset.q)));
      const add = (go) => {
        const qty = Math.max(1, Math.min(20, Number(qtyEl.value) || 1));
        cart.add(sku, qty, null);
        if (go) location.hash = "#/checkout";
        else { toast(`${qty} × ${p.title.slice(0, 32)} added`, { label: "View bag", run: openDrawer }); openDrawer(); }
      };
      root.querySelector("#addBtn").onclick = () => add(false);
      root.querySelector("#buyBtn").onclick = () => add(true);
      root.querySelector("#saveBtn").onclick = e => {
        const on = wish.toggle(sku);
        e.currentTarget.textContent = on ? "Saved" : "Save";
        e.currentTarget.setAttribute("aria-pressed", on);
        toast(on ? "Saved to your list" : "Removed from your list");
      };
    },
  };
}

export async function notFound(msg = "That page is not here.") {
  return { html: `<div class="wrap" style="padding:80px 0">${empty("Nothing at this address", msg, { href: "#/", label: "Go to the home page" })}</div>`, mount() {} };
}

/* ------------------------------------------------------------------ cart */
export async function cartPage() {
  await ensureReco();
  const lines = cart.lines();
  const subtotal = cart.subtotal(), shipping = cart.shipping(), discount = cart.discount(), total = cart.total();
  const toFree = Math.max(0, 1500 - subtotal);
  const recos = lines.length ? alsoBought(lines[0].sku, 4).items : rail("bestsellers").slice(0, 4);

  const html = `<div class="wrap" style="padding-bottom:60px">
    ${crumbs([{ label: "Home", href: "#/" }, { label: "Bag" }])}
    <div class="listing__head"><div><h1>Your bag</h1><p>${lines.length ? `${cart.count()} ${cart.count() === 1 ? "item" : "items"} held for you.` : "Nothing in it yet."}</p></div></div>
    ${!lines.length ? empty("Your bag is empty", "Add something from the catalogue and it will wait here.", { href: "#/s?q=", label: "Browse the catalogue" })
    : `<div class="cartpage">
      <div class="cartpage__lines">
        ${toFree > 0 ? `<div class="freeline"><span>Add <b>${money(toFree)}</b> for free delivery</span>
          <span class="freeline__bar"><i style="width:${Math.min(100, subtotal / 1500 * 100)}%"></i></span></div>`
        : `<div class="freeline freeline--ok">Free delivery unlocked</div>`}
        ${lines.map(l => `<div class="line" data-sku="${esc(l.sku)}">
          <a class="line__img" href="#/p/${encodeURIComponent(l.sku)}">${imgTag(l.p)}</a>
          <div class="line__main">
            <a class="line__title" href="#/p/${encodeURIComponent(l.sku)}">${esc(l.p.title)}</a>
            <span class="line__brand">${esc(l.p.brand)}</span>
            <span class="line__stock">${stockOf(l.p) > 0 ? "In stock" : "Out of stock"}</span>
          </div>
          <div class="line__qty qty qty--sm">
            <button data-line-q="-1" aria-label="Decrease">−</button><input value="${l.qty}" readonly aria-label="Quantity"><button data-line-q="1" aria-label="Increase">+</button>
          </div>
          <div class="line__price">${money(l.total)}<small>${money(l.unit)} each</small></div>
          <button class="line__rm" data-remove aria-label="Remove">Remove</button>
        </div>`).join("")}
      </div>
      <aside class="summary">
        <h2>Summary</h2>
        <div class="summary__row"><span>Subtotal</span><b>${money(subtotal)}</b></div>
        <div class="summary__row"><span>Delivery</span><b>${shipping ? money(shipping) : "Free"}</b></div>
        ${discount ? `<div class="summary__row summary__row--good"><span>Promo</span><b>−${money(discount)}</b></div>` : ""}
        <div class="summary__row summary__row--total"><span>Total</span><b>${money(total)}</b></div>
        <form class="promo" id="promoForm"><input name="code" placeholder="Promo code" aria-label="Promo code"><button class="btn btn--ghost btn--sm">Apply</button></form>
        <a class="btn btn--block" href="#/checkout">Checkout</a>
        <p class="summary__note">Payment is disabled in this build: checkout records an order request and takes no money.</p>
      </aside>
    </div>`}
    ${recos.length ? railSection({ title: lines.length ? "Often bought with this" : "Start here", items: recos }) : ""}
  </div>`;

  return {
    html,
    mount(root) {
      root.addEventListener("click", e => {
        const line = e.target.closest(".line");
        if (!line) return;
        const sku = line.dataset.sku;
        if (e.target.closest("[data-line-q]")) {
          const cur = cart.lines().find(l => l.sku === sku);
          cart.setQty(sku, cur.qty + Number(e.target.closest("[data-line-q]").dataset.lineQ), null);
        }
        if (e.target.closest("[data-remove]")) { cart.remove(sku, null); toast("Removed from bag"); }
      });
      const form = root.querySelector("#promoForm");
      if (form) form.onsubmit = e => {
        e.preventDefault();
        const code = new FormData(form).get("code").trim().toUpperCase();
        const c = COUPONS[code];
        if (!c) return toast("That code is not valid");
        if (c.pct) store.coupons = [{ pct: c.pct, label: code, flat: Math.round(cart.subtotal() * c.pct / 100) }];
        else store.coupons = [{ flat: c.flat, label: code }];
        store.save("coupons");
        emit("cart");
        toast(`${code} applied: ${c.label}`);
      };
    },
  };
}

/* ------------------------------------------------------------------ checkout */
export async function checkoutPage() {
  const lines = cart.lines();
  if (!lines.length) return { html: `<div class="wrap" style="padding:60px 0">${empty("Nothing to check out", "Your bag is empty.", { href: "#/s?q=", label: "Find something" })}</div>`, mount() {} };
  const acct = store.acct || {};
  const subtotal = cart.subtotal();
  const standard = subtotal >= 1500 ? 0 : 60;
  const express = 120;
  const html = `<div class="wrap" style="padding-bottom:70px">
    ${crumbs([{ label: "Home", href: "#/" }, { label: "Bag", href: "#/cart" }, { label: "Checkout" }])}
    <div class="listing__head"><div><h1>Checkout</h1><p>Three steps, no account needed. Payment is switched off in this build, so the last step records an order request instead of charging anything.</p></div></div>
    <form class="checkout" id="checkoutForm" novalidate>
      <div class="checkout__main">
        <section class="step">
          <h2><span>1</span> Contact and address</h2>
          <div class="fields">
            <label>Full name<input name="name" required value="${esc(acct.name || "")}" autocomplete="name"></label>
            <label>Phone<input name="phone" required inputmode="tel" value="${esc(acct.phone || "")}" placeholder="01xxxxxxxxx" autocomplete="tel"></label>
            <label>Email<input name="email" type="email" required value="${esc(acct.email || "")}" autocomplete="email"></label>
            <label>Governorate<select name="gov">${["Cairo", "Giza", "Alexandria", "Gharbia (Tanta)", "Dakahlia", "Sharqia", "Aswan", "Luxor", "Red Sea"].map(g => `<option ${acct.gov === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>
            <label class="fields__wide">Street address<input name="street" required value="${esc(acct.street || "")}" autocomplete="street-address"></label>
            <label>Building / floor<input name="building" value="${esc(acct.building || "")}"></label>
            <label>Notes for the courier<input name="notes" placeholder="Optional"></label>
          </div>
        </section>
        <section class="step">
          <h2><span>2</span> Delivery</h2>
          <label class="opt"><input type="radio" name="delivery" value="standard" checked>
            <div><b>Standard — ${standard ? money(standard) : "Free"}</b><span>2–4 working days, ${new Date(Date.now() + 3 * 864e5).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" })}</span></div></label>
          <label class="opt"><input type="radio" name="delivery" value="express">
            <div><b>Express — ${money(express)}</b><span>Next working day if ordered before 2pm</span></div></label>
        </section>
        <section class="step step--off">
          <h2><span>3</span> Payment <em class="tag">disabled</em></h2>
          <p class="muted">No payment method is connected. Where the stock would come from is still undecided, so this build does not pretend to sell: placing the order records a request you can see in your account, and no card, wallet or cash is touched.</p>
          <div class="paybox">
            <span>Card</span><span>Wallet</span><span>Cash on delivery</span>
            <p>All three are switched off until a supplier and a payment provider are connected.</p>
          </div>
        </section>
      </div>
      <aside class="summary summary--sticky">
        <h2>Order</h2>
        <ul class="summary__items">${lines.map(l => `<li>${imgTag(l.p)}<span>${esc(l.p.title.slice(0, 40))}<small>× ${l.qty}</small></span><b>${money(l.total)}</b></li>`).join("")}</ul>
        <div class="summary__row"><span>Subtotal</span><b>${money(subtotal)}</b></div>
        <div class="summary__row"><span>Delivery</span><b id="shipLine">${standard ? money(standard) : "Free"}</b></div>
        <div class="summary__row summary__row--total"><span>Total</span><b id="totalLine">${money(subtotal + standard)}</b></div>
        <button class="btn btn--block" type="submit">Place order request</button>
        <p class="summary__note">You will get an order number. Nothing is charged.</p>
      </aside>
    </form>
  </div>`;

  return {
    html,
    mount(root) {
      const form = root.querySelector("#checkoutForm");
      const recalc = () => {
        const express = form.querySelector('[name=delivery]:checked').value === "express";
        const ship = express ? 120 : (subtotal >= 1500 ? 0 : 60);
        root.querySelector("#shipLine").textContent = ship ? money(ship) : "Free";
        root.querySelector("#totalLine").textContent = money(subtotal + ship);
      };
      form.addEventListener("change", e => { if (e.target.name === "delivery") recalc(); });
      form.onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(form);
        const missing = [...form.querySelectorAll("[required]")].filter(f => !String(f.value).trim());
        form.querySelectorAll(".is-bad").forEach(el => el.classList.remove("is-bad"));
        if (missing.length) {
          missing.forEach(f => f.classList.add("is-bad"));
          missing[0].focus();
          return toast("Fill the highlighted fields first");
        }
        const phone = String(fd.get("phone")).replace(/\s/g, "");
        if (!/^01[0-9]{9}$/.test(phone)) {
          form.querySelector("[name=phone]").classList.add("is-bad");
          return toast("Phone should be 11 digits starting 01");
        }
        const express = fd.get("delivery") === "express";
        const ship = express ? 120 : (subtotal >= 1500 ? 0 : 60);
        const draft = {
          items: lines.map(l => ({ sku: l.sku, title: l.p.title, qty: l.qty, unit: l.unit, img: l.p.img })),
          subtotal, shipping: ship, discount: cart.discount(), total: subtotal + ship - cart.discount(),
          address: { name: fd.get("name"), phone, email: fd.get("email"), gov: fd.get("gov"),
                     street: fd.get("street"), building: fd.get("building"), notes: fd.get("notes") },
          delivery: express ? "express" : "standard", payment: "disabled",
        };
        place(draft);
      };
    },
  };
}

/* ------------------------------------------------------------------ order */
export async function orderPage(id) {
  const order = store.orders.find(o => o.id === id);
  if (!order) return notFound("That order is not on this device.");
  const step = STATUS.indexOf(order.status);
  const when = new Date(order.at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  return {
    html: `<div class="wrap" style="padding-bottom:70px">
      ${crumbs([{ label: "Home", href: "#/" }, { label: "Orders", href: "#/account" }, { label: order.id }])}
      <div class="confirm">
        <div class="confirm__tick"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 13l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></div>
        <h1>Order ${esc(order.id)} recorded</h1>
        <p class="confirm__sub">Placed ${esc(when)}. This is an order request: payment is disabled in this build, so nothing was charged and nothing ships until a supplier and a payment provider are connected.</p>
        <div class="timeline">${STATUS.map((s, i) => `<div class="timeline__step ${i <= step ? "is-done" : ""}"><i></i><span>${s[0].toUpperCase() + s.slice(1)}</span></div>`).join("")}</div>
        <div class="confirm__grid">
          <div class="panel">
            <h3>Delivering to</h3>
            <p>${esc(order.address.name)}<br>${esc(order.address.street)}${order.address.building ? ", " + esc(order.address.building) : ""}<br>${esc(order.address.gov)}<br>${esc(order.address.phone)}</p>
            <p class="muted">${order.delivery === "express" ? "Express: next working day" : "Standard: 2–4 working days"}</p>
          </div>
          <div class="panel">
            <h3>Items</h3>
            <ul class="summary__items">${order.items.map(it => `<li><span>${esc(it.title.slice(0, 46))}<small>× ${it.qty}</small></span><b>${money(it.unit * it.qty)}</b></li>`).join("")}</ul>
            <div class="summary__row"><span>Delivery</span><b>${order.shipping ? money(order.shipping) : "Free"}</b></div>
            <div class="summary__row summary__row--total"><span>Total</span><b>${money(order.total)}</b></div>
            <p class="muted">Payment: disabled, EGP 0 collected.</p>
          </div>
        </div>
        <div class="confirm__cta"><a class="btn" href="#/account">See your orders</a><a class="btn btn--ghost" href="#/s?q=">Keep browsing</a></div>
      </div>
    </div>`,
    mount() {},
  };
}

/* ------------------------------------------------------------------ account */
export async function accountPage() {
  await ensureReco();
  const acct = store.acct;
  let orders = store.orders;
  if (acct && acct.email) {
    try {
      const r = await api.ordersByEmail(acct.email);
      const server = (r.orders || []).map(o => ({
        id: o.id, at: o.created_at, status: o.status, items: o.items, subtotal: o.subtotal,
        shipping: o.shipping, discount: o.discount, total: o.total, address: o, delivery: o.delivery, server: true,
      }));
      const seen = new Set(server.map(o => o.id));
      orders = [...server, ...store.orders.filter(o => !seen.has(o.id))];
      store.orders = orders; store.save("orders");
    } catch {}
  }
  const saved = store.wish.map(bySku).filter(Boolean).slice(0, 8);
  const recent = store.views.map(bySku).filter(Boolean).slice(0, 8);
  const spent = orders.reduce((n, o) => n + o.total, 0);
  return {
    html: `<div class="wrap" style="padding-bottom:70px">
      ${crumbs([{ label: "Home", href: "#/" }, { label: "Account" }])}
      <div class="listing__head"><div><h1>${acct ? "Hello, " + esc(acct.name.split(" ")[0]) : "Your account"}</h1>
        <p>${acct ? "Orders, saved items and what you have looked at, all stored on this device." : "This build keeps everything on your device: no sign-up, no password, nothing sent anywhere."}</p></div></div>
      ${acct ? `<div class="account__card">
        <div><span class="eyebrow">Contact</span><b>${esc(acct.name)}</b><span>${esc(acct.email)}</span><span>${esc(acct.phone)}</span></div>
        <div><span class="eyebrow">Address</span><b>${esc(acct.street)}</b><span>${esc(acct.gov)}</span></div>
        <div><span class="eyebrow">Orders</span><b>${orders.length}</b><span>${money(spent)} requested</span></div>
      </div>` : ""}
      <section class="sec"><div class="sec__head"><div><h2 class="sec-title">Orders</h2>
        <p>${orders.length ? "Statuses move when the store admin advances them." : "No orders yet."}</p></div></div>
        ${orders.length ? `<div class="orders">${orders.map(o => `<a class="order" href="#/order/${o.id}">
          <div><b>${o.id}</b><span>${new Date(o.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${o.items.length} item${o.items.length > 1 ? "s" : ""}</span></div>
          <div class="order__items">${o.items.slice(0, 4).map(it => `<img src="${IMG.url(it.img)}" alt="" loading="lazy">`).join("")}</div>
          <div class="order__status status status--${o.status}">${o.status}</div>
          <b>${money(o.total)}</b>
        </a>`).join("")}</div>` : empty("No orders", "Once you place an order request it appears here with its status.", { href: "#/s?q=", label: "Start shopping" })}
      </section>
      ${saved.length ? `<section class="sec"><div class="sec__head"><div><h2 class="sec-title">Saved</h2></div><a class="sec__more" href="#/wishlist">See all</a></div>${grid(saved)}</section>` : ""}
      ${recent.length ? railSection({ title: "Recently viewed", items: recent }) : ""}
      <section class="sec"><div class="sec__head"><div><h2 class="sec-title">This device</h2>
        <p>Everything this store remembers lives in your browser. Clearing it removes orders, saved items and history.</p></div>
        <button class="btn btn--ghost btn--sm" id="wipe">Clear local data</button></div></section>
    </div>`,
    mount(root) {
      root.querySelector("#wipe").onclick = () => {
        store.cart = []; store.wish = []; store.orders = []; store.acct = null; store.views = [];
        store.queries = []; store.visits = {}; store.overrides = {}; store.coupons = [];
        ["cart", "wish", "orders", "acct", "views", "queries", "visits", "overrides", "coupons"].forEach(k => store.save(k));
        toast("Local data cleared");
        setTimeout(() => location.reload(), 600);
      };
    },
  };
}

/* ------------------------------------------------------------------ wishlist + help */
export async function wishlistPage() {
  const items = store.wish.map(bySku).filter(Boolean);
  return {
    html: `<div class="wrap" style="padding-bottom:70px">
      ${crumbs([{ label: "Home", href: "#/" }, { label: "Saved" }])}
      <div class="listing__head"><div><h1>Saved</h1><p>${items.length} item${items.length === 1 ? "" : "s"} kept on this device.</p></div></div>
      ${items.length ? grid(items) : empty("Nothing saved", "Tap the heart on any product to keep it here.", { href: "#/s?q=", label: "Browse the catalogue" })}
    </div>`,
    mount() {},
  };
}

export async function helpPage() {
  return {
    html: `<div class="wrap" style="padding-bottom:80px;max-width:820px">
      ${crumbs([{ label: "Home", href: "#/" }, { label: "Help" }])}
      <h1 class="display" style="font-size:44px;margin:10px 0 18px">How this store works</h1>
      <div class="help">
        <h3>This is a showcase</h3>
        <p>KHAN is a demonstration build, not a shop. It will not sell anything: there are no payments, no suppliers and no staff. What it does is show a complete storefront working end to end over a real catalogue, and it says plainly where the edges are.</p>
        <h3>What is real here</h3>
        <p>Titles, brands, authors, pack sizes, ingredients, allergens, nutrition grades, page counts and every product image come from three open catalogues: Open Library, Open Food Facts and DummyJSON. Each product page links to its own source record.</p>
        <h3>What is not</h3>
        <p>Prices for books and food are indicative: those catalogues carry no price, so one is shown so the catalogue can be browsed and filtered. Stock counts are placeholders. Nothing ships.</p>
        <h3>Payment</h3>
        <p>There is no payment step. Where stock would come from is still undecided, so checkout records an order request and stops. No card, wallet or cash is involved, and no card details are ever collected.</p>
        <h3>Search</h3>
        <p>BM25 over the whole catalogue, computed in your browser: term frequency, inverse document frequency, document length, a title boost, prefix matching and a one-edit spelling fallback. Facet counts are computed against the current result set.</p>
        <h3>Recommendations</h3>
        <p>Item-to-item cosine similarity over each product's own text, precomputed across the catalogue; a personal rail that merges the neighbours of what you have opened; and co-purchase pairs from orders actually placed on this device.</p>
        <h3>Your data</h3>
        <p>Bag, orders, saved items and history live in this browser only. Clear them any time from the account page.</p>
      </div>
    </div>`,
    mount() {},
  };
}

/* ------------------------------------------------------------------ admin */
export async function adminPage() {
  await ensureReco();
  const rows = state.catalog.rows;
  let orders = store.orders;
  let serverSummary = null;
  if (api.API_BASE && api.adminKey()) {
    try {
      const [r, sm] = await Promise.all([api.allOrders(), api.summary()]);
      orders = (r.orders || []).map(o => ({
        id: o.id, at: o.created_at, status: o.status, items: o.items, total: o.total,
        address: o, delivery: o.delivery, server: true,
      }));
      serverSummary = sm;
      store.orders = orders; store.save("orders");
    } catch (e) { serverSummary = { error: String(e.message || e) }; }
  }
  const revenue = orders.reduce((n, o) => n + o.total, 0);
  const itemsSold = orders.reduce((n, o) => n + o.items.reduce((m, it) => m + it.qty, 0), 0);
  const visits = Object.entries(store.visits).filter(([k]) => /^\d{4}-/.test(k));
  const totalVisits = visits.reduce((n, [, v]) => n + v, 0);
  const conv = totalVisits ? (orders.length / totalVisits * 100) : 0;
  const outOfStock = rows.filter(r => (store.overrides[r[0]]?.stock ?? r[13]) <= 0).length;
  const indicative = rows.filter(r => state.details.get(r[0])?.ps === "indicative").length;
  const qTop = [...store.queries.reduce((m, q) => m.set(q.q.toLowerCase(), (m.get(q.q.toLowerCase()) || 0) + 1), new Map())]
    .sort((a, b) => b[1] - a[1]).slice(0, 8);
  const zero = [...store.queries.filter(q => q.n === 0).reduce((m, q) => m.set(q.q.toLowerCase(), (m.get(q.q.toLowerCase()) || 0) + 1), new Map())]
    .sort((a, b) => b[1] - a[1]).slice(0, 6);
  const deptCounts = state.catalog.depts.map((d, i) => [d, rows.filter(r => r[3] === i).length]);
  const maxDept = Math.max(...deptCounts.map(d => d[1]));

  const html = `<div class="wrap admin" style="padding-bottom:70px">
    <div class="admin__head">
      <div><div class="eyebrow">Store admin · demo, no authentication</div>
      <h1 class="display" style="font-size:40px;margin-top:6px">Today at KHAN</h1></div>
      <a class="btn btn--ghost btn--sm" href="#/">Back to the store</a>
    </div>
    ${serverBar(serverSummary)}
    <div class="kpis">
      <div class="kpi"><span>Orders</span><b>${num(orders.length)}</b><small>${money(revenue)} requested</small></div>
      <div class="kpi"><span>Average order</span><b>${orders.length ? money(revenue / orders.length) : "—"}</b><small>${num(itemsSold)} items</small></div>
      <div class="kpi"><span>Sessions on this device</span><b>${num(totalVisits)}</b><small>${conv.toFixed(1)}% turned into an order</small></div>
      <div class="kpi"><span>Catalogue</span><b>${num(rows.length)}</b><small>${state.catalog.depts.length} departments · ${num(outOfStock)} out of stock</small></div>
    </div>

    <section class="admin__sec">
      <div class="admin__sec-head"><h2>Orders</h2><span class="muted">Advance a status and the customer's timeline moves with it.</span></div>
      ${orders.length ? `<div class="tablewrap"><table class="table">
        <thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
        <tbody>${orders.map(o => `<tr>
          <td><b>${esc(o.id)}</b></td>
          <td>${new Date(o.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
          <td>${esc(o.address.name)}<br><span class="muted">${esc(o.address.gov)}</span></td>
          <td>${o.items.reduce((n, it) => n + it.qty, 0)}</td>
          <td>${money(o.total)}</td>
          <td><span class="status status--${o.status}">${o.status}</span></td>
          <td>${o.status !== "delivered" ? `<button class="btn btn--ghost btn--sm" data-advance="${esc(o.id)}">Advance</button>` : ""}</td>
        </tr>`).join("")}</tbody></table></div>`
      : `<p class="muted">No orders yet. Place one from the storefront and it appears here.</p>`}
    </section>

    <section class="admin__sec">
      <div class="admin__sec-head"><h2>Catalogue</h2><span class="muted">Price and stock edits are stored on this device and apply to the storefront immediately.</span></div>
      <div class="admin__search"><input id="adminQ" placeholder="Search the catalogue by title or brand" aria-label="Search catalogue"><span class="muted" id="adminCount"></span></div>
      <div class="tablewrap"><table class="table table--products" id="adminTable">
        <thead><tr><th></th><th>Product</th><th>Department</th><th>Price</th><th>Stock</th><th></th></tr></thead>
        <tbody></tbody></table></div>
    </section>

    <div class="admin__two">
      <section class="admin__sec">
        <div class="admin__sec-head"><h2>Searches</h2><span class="muted">Every query typed on this device.</span></div>
        ${qTop.length ? `<table class="table table--mini"><tbody>${qTop.map(([q, n]) => `<tr><td>${esc(q)}</td><td>${n}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">No searches recorded yet.</p>`}
        ${zero.length ? `<h3 class="admin__sub">Queries that found nothing</h3>
          <table class="table table--mini"><tbody>${zero.map(([q, n]) => `<tr><td>${esc(q)}</td><td>${n}</td></tr>`).join("")}</tbody></table>` : ""}
      </section>
      <section class="admin__sec">
        <div class="admin__sec-head"><h2>Departments</h2></div>
        <div class="bars">${deptCounts.map(([d, n]) => `<div class="bar"><span>${esc(d.name)}</span><i style="width:${Math.round(n / maxDept * 100)}%"></i><b>${num(n)}</b></div>`).join("")}</div>
      </section>
    </div>

    <section class="admin__sec">
      <div class="admin__sec-head"><h2>Data provenance</h2></div>
      <div class="srclist">
        ${(state.catalog.sources || []).map(s => `<div class="srclist__row"><div><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div><p>${esc(s.note)}</p><a class="link" href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.u.replace("https://", ""))}</a></div>`).join("")}
      </div>
      <p class="muted" style="margin-top:12px">${num(indicative)} of ${num(rows.length)} products carry an indicative price rather than a listed one. Stock is a placeholder everywhere: no supplier feed is connected, which is the one open decision behind this store.</p>
    </section>
  </div>`;

  return {
    html,
    mount(root) {
      const tbody = root.querySelector("#adminTable tbody");
      const input = root.querySelector("#adminQ");
      const countEl = root.querySelector("#adminCount");
      const draw = (q = "") => {
        const term = q.trim().toLowerCase();
        const hits = [];
        for (const r of rows) {
          if (hits.length >= 40) break;
          if (term && !(r[1].toLowerCase().includes(term) || String(r[2]).toLowerCase().includes(term))) continue;
          hits.push(r);
        }
        countEl.textContent = term ? `${hits.length} shown` : `${num(rows.length)} products`;
        tbody.innerHTML = hits.map(r => {
          const p = state.byId.get(r[0]);
          const ov = store.overrides[r[0]] || {};
          return `<tr data-sku="${esc(r[0])}">
            <td><img src="${IMG.url(r[9])}" alt="" loading="lazy" class="thumb"></td>
            <td><b>${esc(r[1].slice(0, 58))}</b><br><span class="muted">${esc(r[2])} · ${esc(r[0])}</span></td>
            <td>${esc(state.catalog.depts[r[3]].name)}</td>
            <td><input class="cell-input" data-field="price" value="${ov.price ?? r[5]}" inputmode="numeric"></td>
            <td><input class="cell-input" data-field="stock" value="${ov.stock ?? r[13]}" inputmode="numeric"></td>
            <td>${ov.price || ov.stock != null ? `<button class="btn btn--ghost btn--sm" data-reset>Reset</button>` : ""}</td>
          </tr>`;
        }).join("");
      };
      draw();
      input.oninput = () => draw(input.value);
      tbody.addEventListener("change", e => {
        const tr = e.target.closest("tr");
        if (!tr) return;
        const sku = tr.dataset.sku;
        const field = e.target.dataset.field;
        if (!field) return;
        const v = Math.max(0, Math.round(Number(e.target.value) || 0));
        if (field === "stock" && api.API_BASE && api.adminKey()) {
          api.setStock(sku, v).then(() => {
            if (window.__khanStock) window.__khanStock.set(sku, v);
            toast(sku + ": stock set to " + v + " on the server");
          }).catch(err => toast("Server refused: " + err.message));
        }
        store.overrides[sku] = { ...(store.overrides[sku] || {}), [field]: v };
        store.save("overrides");
        toast(sku + ": " + field + " set to " + v);
        draw(input.value);
      });
      tbody.addEventListener("click", e => {
        const reset = e.target.closest("[data-reset]");
        if (!reset) return;
        delete store.overrides[reset.closest("tr").dataset.sku];
        store.save("overrides");
        draw(input.value);
      });
      const saveKey = root.querySelector("#saveKey");
      if (saveKey) saveKey.onclick = () => {
        api.setAdminKey(root.querySelector("#adminKey").value.trim());
        toast("Key saved for this session");
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      };
      root.addEventListener("click", e => {
        const adv = e.target.closest("[data-advance]");
        if (!adv) return;
        const o = store.orders.find(x => x.id === adv.dataset.advance);
        const i = STATUS.indexOf(o.status);
        const next = STATUS[Math.min(STATUS.length - 1, i + 1)];
        const again = () => window.dispatchEvent(new HashChangeEvent("hashchange"));
        if (o.server && api.adminKey()) {
          api.setStatus(o.id, next).then(() => { toast(o.id + " set to " + next + " on the server"); again(); })
            .catch(err => toast("Server refused: " + err.message));
        } else {
          o.status = next; store.save("orders");
          toast(o.id + " set to " + next + " on this device"); again();
        }
      });
    },
  };
}

/* Connection strip for the admin: shows whether orders and stock are coming
   from the Worker, and takes the admin key when one is needed. */
function serverBar(serverSummary) {
  const configured = !!api.API_BASE;
  const key = configured && !!api.adminKey();
  const state = !configured ? "is-off" : key ? "is-on" : "is-key";
  const title = !configured ? "No server configured" : key ? "Server connected" : "Server configured, key needed";
  const note = serverSummary && !serverSummary.error
    ? "Orders, statuses and stock come from the Cloudflare Worker and D1 database."
    : configured ? "Enter the admin key to read orders and write stock." : "Orders are being kept in this browser.";
  const input = configured
    ? '<input id="adminKey" placeholder="Admin key" value="' + esc(api.adminKey()) + '" aria-label="Admin key"><button class="btn btn--ghost btn--sm" id="saveKey">Save key</button>'
    : "";
  return '<div class="serverbar ' + state + '"><div><b>' + esc(title) + '</b><span>' + esc(note) + '</span></div>' + input + '</div>';
}
