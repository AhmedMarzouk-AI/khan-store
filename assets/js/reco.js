/* Recommendations that actually compute.
 *
 * 1. Item-to-item: cosine similarity between TF-IDF vectors built from each
 *    product's own text (title, brand, tags, category, top specifications).
 *    Precomputed at build time over the whole catalogue, shipped as reco.json.
 * 2. Personal: a decaying weighted merge of the neighbour lists of what this
 *    session has actually looked at, with a popularity prior so a cold start
 *    still returns something sensible.
 * 3. Co-purchase: pairs that appear together in orders placed on this device,
 *    which is real behaviour once there is any.
 */
import { state, product, bySku, store, stockOf } from "./core.js";

export async function ensureReco() {
  if (state.reco) return state.reco;
  const [reco, rails] = await Promise.all([
    fetch("data/reco.json").then(r => r.json()),
    fetch("data/rails.json").then(r => r.json()),
  ]);
  state.reco = reco; state.rails = rails;
  return reco;
}

const ok = p => p && stockOf(p) > 0;

export function similar(sku, n = 8, exclude = new Set()) {
  const p = bySku(sku);
  if (!p || !state.reco) return [];
  const list = (state.reco.n[p.i] || []).map(i => product(i)).filter(x => ok(x) && !exclude.has(x.sku));
  return list.slice(0, n);
}

export function forYou(n = 10) {
  if (!state.reco) return [];
  const seen = new Set(store.views);
  const scores = new Map();
  store.views.slice(0, 12).forEach((sku, rank) => {
    const p = bySku(sku);
    if (!p) return;
    const decay = Math.pow(0.82, rank);
    (state.reco.n[p.i] || []).forEach((i, pos) => {
      const q = product(i);
      if (!q || seen.has(q.sku) || !ok(q)) return;
      scores.set(q.sku, (scores.get(q.sku) || 0) + decay * (1 - pos / 16));
    });
  });
  for (const order of store.orders) {
    const skus = order.items.map(it => it.sku);
    for (const a of skus) for (const b of skus) {
      if (a !== b && !seen.has(b)) scores.set(b, (scores.get(b) || 0) + 0.9);
    }
  }
  if (scores.size < n) {
    (state.rails?.bestsellers || []).slice(0, 40).forEach((i, rank) => {
      const q = product(i);
      if (!q || seen.has(q.sku) || !ok(q)) return;
      scores.set(q.sku, (scores.get(q.sku) || 0) + 0.12 * (1 - rank / 40));
    });
  }
  return [...scores.entries()].sort((a, b) => b[1] - a[1]).slice(0, n)
    .map(([sku, s]) => ({ ...bySku(sku), why: s }));
}

export function alsoBought(sku, n = 4) {
  const counts = new Map();
  for (const order of store.orders) {
    const skus = order.items.map(it => it.sku);
    if (!skus.includes(sku)) continue;
    for (const s of skus) if (s !== sku) counts.set(s, (counts.get(s) || 0) + 1);
  }
  const real = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n)
    .map(([s]) => bySku(s)).filter(ok);
  if (real.length >= n) return { items: real, source: "orders" };
  const extra = similar(sku, n - real.length, new Set([sku, ...real.map(r => r.sku)]));
  return { items: [...real, ...extra], source: real.length ? "mixed" : "similarity" };
}

export function rail(name) {
  const ids = state.rails?.[name] || [];
  return ids.map(i => product(i)).filter(ok);
}

export const deptRail = slug => rail("dept:" + slug);
