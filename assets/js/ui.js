/* Shared markup pieces. */
import { esc, money, num, IMG, pct, priceOf, stockOf, wish } from "./core.js";

export function imgTag(p, size = "card", cls = "") {
  const src = IMG.url(p.img, size);
  const initial = esc((p.title || "?").trim().charAt(0).toUpperCase());
  return `<img class="${cls}" src="${src}" alt="${esc(p.title)}" loading="lazy" decoding="async"
    data-initial="${initial}" onerror="this.classList.add('img--dead');this.removeAttribute('src')">`;
}

export function stars(rat, rc) {
  if (!rat) return `<span class="stars stars--none">Not yet rated</span>`;
  const star = `<svg viewBox="0 0 20 20" width="12" height="12" aria-hidden="true"><path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L1.6 7.7l5.8-.8z" fill="currentColor"/></svg>`;
  return `<span class="stars" title="${rat.toFixed(1)} out of 5">${star}<b>${rat.toFixed(1)}</b>${rc ? `<i>(${num(rc)})</i>` : ""}</span>`;
}

export function priceBlock(p) {
  const price = priceOf(p), was = p.was;
  return `<span class="card__price">${money(price)}</span>
    ${was > price ? `<span class="card__was">${money(was)}</span><span class="card__off">-${pct(price, was)}%</span>` : ""}`;
}

export function badges(p) {
  const out = [];
  if (p.flags & 2 && p.was) out.push(`<span class="badge badge--deal">Deal</span>`);
  if (p.flags & 1) out.push(`<span class="badge badge--new">New</span>`);
  if (stockOf(p) <= 0) out.push(`<span class="badge badge--out">Sold out</span>`);
  else if (stockOf(p) <= 5) out.push(`<span class="badge badge--out">Only ${stockOf(p)} left</span>`);
  return out.join("");
}

export function card(p, opts = {}) {
  const saved = wish.has(p.sku);
  const book = window.__khanDepts && window.__khanDepts[p.di] === "books";
  const href = `#/p/${encodeURIComponent(p.sku)}`;
  return `<article class="card${book ? " card--book" : ""}" data-sku="${esc(p.sku)}">
    <a class="card__media" href="${href}" aria-label="${esc(p.title)}">
      ${imgTag(p)}
      <span class="card__badges">${badges(p)}</span>
    </a>
    <button class="card__save" data-save="${esc(p.sku)}" data-on="${saved ? 1 : 0}" aria-label="Save ${esc(p.title)}" aria-pressed="${saved}">
      <svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.4 12 20 12 20z" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6"/></svg>
    </button>
    ${opts.quick === false ? "" : `<button class="card__quick" data-quick="${esc(p.sku)}" ${stockOf(p) <= 0 ? "disabled" : ""}>${stockOf(p) <= 0 ? "Sold out" : "Add to bag"}</button>`}
    <div class="card__body">
      <a class="card__brand" href="${href}">${esc(p.brand)}</a>
      <a class="card__title" href="${href}">${esc(p.title)}</a>
      <div class="card__meta">${priceBlock(p)}</div>
      <div class="card__meta">${stars(p.rat, p.rc)}</div>
    </div>
  </article>`;
}

export const grid = (items, cls = "") => `<div class="grid ${cls}">${items.map(p => card(p)).join("")}</div>`;

export function railSection({ title, sub, items, more, moreLabel = "See all" }) {
  if (!items || !items.length) return "";
  return `<section class="sec">
    <div class="sec__head">
      <div><h2 class="sec-title">${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}</div>
      ${more ? `<a class="sec__more" href="${more}">${esc(moreLabel)} <svg viewBox="0 0 24 24" width="14" height="14"><path d="M4 12h15m-6-6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></a>` : ""}
    </div>
    <div class="rail">${items.map(p => card(p)).join("")}</div>
  </section>`;
}

export const crumbs = trail => `<nav class="crumbs" aria-label="Breadcrumb">${trail.map(t =>
  t.href ? `<a href="${t.href}">${esc(t.label)}</a>` : `<span>${esc(t.label)}</span>`).join('<span aria-hidden="true">/</span>')}</nav>`;

export const empty = (title, body, action) =>
  `<div class="empty"><h3>${esc(title)}</h3><p>${esc(body)}</p>${action ? `<a class="btn" href="${action.href}">${esc(action.label)}</a>` : ""}</div>`;

export function pager(page, pages) {
  if (pages <= 1) return "";
  const out = [];
  const push = (n, label = n, cur = false) =>
    out.push(`<button data-page="${n}" ${cur ? 'aria-current="true" disabled' : ""}>${label}</button>`);
  out.push(`<button data-page="${page - 1}" ${page <= 1 ? "disabled" : ""} aria-label="Previous page">‹</button>`);
  const win = new Set([1, pages, page, page - 1, page + 1]);
  if (page <= 3) [2, 3, 4].forEach(n => win.add(n));
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach(n => win.add(n));
  const list = [...win].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
  let prev = 0;
  for (const n of list) {
    if (n - prev > 1) out.push(`<span class="pager__gap">…</span>`);
    push(n, n, n === page);
    prev = n;
  }
  out.push(`<button data-page="${page + 1}" ${page >= pages ? "disabled" : ""} aria-label="Next page">›</button>`);
  return `<div class="pager">${out.join("")}</div>`;
}

export const skeletonGrid = (n = 8) =>
  `<div class="grid">${Array.from({ length: n }, () => `<div class="skel"><div class="skel__img"></div><div class="skel__l"></div><div class="skel__l skel__l--short"></div></div>`).join("")}</div>`;

export const deptCard = (d, count, ref) => `<a class="deptcard" href="#/d/${d.slug}">
  <img src="${IMG.url(ref)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
  <span class="deptcard__label">${esc(d.name)}<span class="deptcard__count">${num(count)} products</span></span>
</a>`;
