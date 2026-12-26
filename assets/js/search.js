/* Search: BM25 over the shipped index, with prefix matching, a spelling fallback,
   facet counts and six sort orders. Everything runs in the browser. */
import { state, product, deptOf, priceOf, stockOf } from "./core.js";

const STOP = new Set("a an and the for with of in on to from by or at as is it its this that these those your you our we all no not per".split(""));

export function tokenize(s) {
  const out = [];
  for (let t of String(s || "").toLowerCase().split(/[^0-9a-z\u0600-\u06ff]+/)) {
    if (!t || STOP.has(t) || t.length > 26) continue;
    if (t.length > 3 && t.endsWith("ies")) t = t.slice(0, -3) + "y";
    else if (t.length > 4 && t.endsWith("es") && !t.endsWith("ses")) t = t.slice(0, -2);
    else if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) t = t.slice(0, -1);
    out.push(t);
  }
  return out;
}

let idx = null;

export async function ensureIndex() {
  if (idx) return idx;
  const raw = await fetch("data/search.json").then(r => r.json());
  const postings = new Map();          // term -> [docIdx, ...]
  const tf = [];                        // docIdx -> Map(term -> count)
  const dl = [];
  const rows = state.catalog.rows;
  raw.docs.forEach(([i, extra]) => {
    const toks = tokenize(rows[i][1] + " " + rows[i][2] + " " + extra);
    const counts = new Map();
    for (const t of toks) counts.set(t, (counts.get(t) || 0) + 1);
    tf[i] = counts;
    dl[i] = toks.length || 1;
    for (const t of counts.keys()) {
      let list = postings.get(t);
      if (!list) postings.set(t, (list = []));
      list.push(i);
    }
  });
  idx = { raw, postings, tf, dl, n: raw.n, avgdl: raw.avgdl, terms: [...postings.keys()].sort() };
  return idx;
}

/* one-edit-distance match, used only when a term has no exact or prefix hit */
function fuzzy(term) {
  if (term.length < 4) return null;
  const out = [];
  for (const t of idx.terms) {
    if (Math.abs(t.length - term.length) > 1) continue;
    let i = 0, j = 0, edits = 0;
    while (i < term.length && j < t.length) {
      if (term[i] === t[j]) { i++; j++; continue; }
      if (++edits > 1) break;
      if (term.length > t.length) i++;
      else if (term.length < t.length) j++;
      else { i++; j++; }
    }
    if (edits + (term.length - i) + (t.length - j) <= 1) out.push(t);
    if (out.length > 6) break;
  }
  return out.length ? out : null;
}

export function searchQuery(q) {
  const terms = tokenize(q);
  if (!idx || !terms.length) return { ids: [], scores: new Map(), terms, expanded: [] };
  const scores = new Map();
  const expanded = [];
  const N = idx.n, k1 = 1.4, b = 0.72;
  for (const term of terms) {
    let matches = idx.postings.has(term) ? [term] : null;
    let weight = 1;
    if (!matches) {
      matches = idx.terms.filter(t => t.startsWith(term) && t.length <= term.length + 5).slice(0, 12);
      weight = 0.55;
    }
    if (!matches || !matches.length) {
      const f = fuzzy(term);
      if (f) { matches = f; weight = 0.3; }
    }
    if (!matches || !matches.length) continue;
    expanded.push(...matches.slice(0, 3));
    for (const m of matches) {
      const df = idx.raw.df[m] || 1;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      for (const i of idx.postings.get(m)) {
        const f = idx.tf[i].get(m) || 0;
        const row = state.catalog.rows[i];
        const inTitle = String(row[1]).toLowerCase().includes(m) ? 2.1 : 1;
        const inBrand = String(row[2]).toLowerCase().includes(m) ? 1.35 : 1;
        const s = idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * idx.dl[i] / idx.avgdl)) * weight * inTitle * inBrand;
        scores.set(i, (scores.get(i) || 0) + s);
      }
    }
  }
  const ids = [...scores.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
  return { ids, scores, terms, expanded: [...new Set(expanded)] };
}

/* ---------------------------------------------------------------- filters */
export const emptyFilters = () => ({ dept: null, sub: null, brand: new Set(), min: null, max: null, rating: 0, inStock: false, deals: false });

function pass(p, f, skip) {
  if (skip !== "dept" && f.dept != null && p.di !== f.dept) return false;
  if (skip !== "sub" && f.sub != null && p.si !== f.sub) return false;
  if (skip !== "brand" && f.brand.size && !f.brand.has(p.brand)) return false;
  const price = priceOf(p);
  if (skip !== "price" && ((f.min != null && price < f.min) || (f.max != null && price > f.max))) return false;
  if (skip !== "rating" && f.rating && p.rat < f.rating) return false;
  if (f.inStock && stockOf(p) <= 0) return false;
  if (f.deals && !(p.flags & 2)) return false;
  return true;
}

export function run({ q = "", filters = emptyFilters(), sort = "relevance", page = 1, per = 24 } = {}) {
  let ids, scores = new Map();
  if (q.trim()) {
    const r = searchQuery(q);
    ids = r.ids; scores = r.scores;
  } else {
    ids = state.catalog.rows.map((_, i) => i);
  }
  const matched = [];
  for (const i of ids) {
    const p = product(i);
    if (pass(p, filters)) matched.push(p);
  }
  /* facet counts: each group counted against everything except its own filter */
  const facets = { depts: new Map(), subs: new Map(), brands: new Map(), prices: [0, 0], ratings: new Map(), stock: 0, deals: 0 };
  for (const i of ids) {
    const p = product(i);
    if (pass(p, filters, "dept")) facets.depts.set(p.di, (facets.depts.get(p.di) || 0) + 1);
    if (pass(p, filters, "sub")) facets.subs.set(p.si, (facets.subs.get(p.si) || 0) + 1);
    if (pass(p, filters, "brand")) facets.brands.set(p.brand, (facets.brands.get(p.brand) || 0) + 1);
    if (pass(p, filters, "price")) { const v = priceOf(p); facets.prices[0] = Math.min(facets.prices[0] || v, v); facets.prices[1] = Math.max(facets.prices[1], v); }
    if (pass(p, filters, "rating")) { const b = Math.floor(p.rat); if (b >= 3) facets.ratings.set(b, (facets.ratings.get(b) || 0) + 1); }
    if (pass(p, filters) && stockOf(p) <= 0) facets.stock++;
    if (pass(p, filters) && (p.flags & 2)) facets.deals++;
  }
  const cmp = {
    relevance: (a, b) => (scores.get(b.i) || 0) - (scores.get(a.i) || 0) || b.interest - a.interest,
    popular: (a, b) => b.interest - a.interest,
    price_asc: (a, b) => priceOf(a) - priceOf(b),
    price_desc: (a, b) => priceOf(b) - priceOf(a),
    rating: (a, b) => b.rat - a.rat || b.rc - a.rc,
    newest: (a, b) => a.created - b.created,
  }[sort] || ((a, b) => b.interest - a.interest);
  matched.sort(cmp);
  const total = matched.length;
  const pages = Math.max(1, Math.ceil(total / per));
  const start = (Math.min(page, pages) - 1) * per;
  return { total, pages, page: Math.min(page, pages), items: matched.slice(start, start + per), facets, scores };
}

export function suggest(q, limit = 6) {
  if (!idx || q.trim().length < 2) return { items: [], total: 0 };
  const r = searchQuery(q);
  return { items: r.ids.slice(0, limit).map(i => product(i)), total: r.ids.length };
}

export const SORTS = [
  ["relevance", "Best match"], ["popular", "Most popular"], ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"], ["rating", "Top rated"], ["newest", "Newest"],
];
