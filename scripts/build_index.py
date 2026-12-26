#!/usr/bin/env python3
"""Ship files + search index + recommendation graph for the real-product catalogue."""
import json, math, os, re
from collections import defaultdict
import numpy as np

HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, "..", "data")
products = json.load(open(os.path.join(OUT, "_products.json")))
details = json.load(open(os.path.join(OUT, "_details.json")))
meta_in = json.load(open(os.path.join(OUT, "depts.json")))

STOP = set("a an and the for with of in on to from by or at as is it its this that these those your you our "
           "we all no not per x mm cm kg ml l g w h v en el la le de di".split())
def toks(s):
    out = []
    for t in re.split(r"[^0-9a-z\u0600-\u06ff]+", str(s).lower()):
        if not t or t in STOP or len(t) > 26:
            continue
        if len(t) > 3 and t.endswith("ies"): t = t[:-3] + "y"
        elif len(t) > 4 and t.endswith("es") and not t.endswith("ses"): t = t[:-2]
        elif len(t) > 3 and t.endswith("s") and not t.endswith("ss"): t = t[:-1]
        out.append(t)
    return out

depts = meta_in["depts"]
subs = meta_in["subs"]
brands = sorted({p[2] for p in products})

rows, texts = [], []
for p in products:
    sku, title, brand, di, si, price, was, rat, rc, img, flags, interest, created, stock = p
    d = details[sku]
    rows.append([sku, title, brand, di, si, price, was, rat, rc, img, flags,
                 round(interest, 1), created, stock])
    spec_terms = " ".join(v for _, v in d["s"][:5])
    texts.append(toks(" ".join([title, brand, d["t"], subs[si]["name"], depts[di]["name"], spec_terms])))

catalog = {"v": 2, "depts": depts, "subs": subs, "brands": brands, "rows": rows,
           "built": "2026-12-26", "sources": meta_in["sources"]}
json.dump(catalog, open(os.path.join(OUT, "catalog.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("catalog.json", round(os.path.getsize(os.path.join(OUT, "catalog.json")) / 1024), "KB")

os.makedirs(os.path.join(OUT, "products"), exist_ok=True)
for f in os.listdir(os.path.join(OUT, "products")):
    os.remove(os.path.join(OUT, "products", f))
by_dept = defaultdict(dict)
for p in products:
    by_dept[depts[p[3]]["slug"]][p[0]] = details[p[0]]
for slug, chunk in by_dept.items():
    json.dump(chunk, open(os.path.join(OUT, "products", slug + ".json"), "w"), ensure_ascii=False, separators=(",", ":"))
tot = sum(os.path.getsize(os.path.join(OUT, "products", f)) for f in os.listdir(os.path.join(OUT, "products")))
print("detail files:", len(by_dept), round(tot / 1024), "KB")

df = defaultdict(int)
for t in texts:
    for term in set(t):
        df[term] += 1
avgdl = sum(len(t) for t in texts) / len(texts)
title_terms = [set(toks(r[1])) for r in rows]
extra = [[i, " ".join(sorted(set(t) - title_terms[i])[:42])] for i, t in enumerate(texts)]
json.dump({"n": len(texts), "avgdl": round(avgdl, 2), "df": dict(sorted(df.items())), "docs": extra},
          open(os.path.join(OUT, "search.json"), "w"), separators=(",", ":"))
print("search.json", round(os.path.getsize(os.path.join(OUT, "search.json")) / 1024), "KB terms", len(df))

vocab_all = {t: i for i, t in enumerate(sorted(df))}
neigh = [None] * len(products)
grouped = defaultdict(list)
for i in range(len(products)):
    grouped[products[i][3]].append(i)
for di, idxs in grouped.items():
    tf = np.zeros((len(idxs), len(vocab_all)), dtype=np.float32)
    for r, i in enumerate(idxs):
        c = defaultdict(int)
        for term in texts[i]:
            c[term] += 1
        for term, n in c.items():
            tf[r, vocab_all[term]] = 1.0 + math.log(n)
    idf = np.array([math.log((len(products) + 1) / (df[t] + 1)) + 1 for t in vocab_all], dtype=np.float32)
    m = tf * idf
    n = np.linalg.norm(m, axis=1, keepdims=True)
    n[n == 0] = 1
    m /= n
    sim = m @ m.T
    np.fill_diagonal(sim, -1)
    k = min(14, len(idxs) - 1)
    top = np.argpartition(-sim, kth=k - 1, axis=1)[:, :k]
    for r, i in enumerate(idxs):
        order = top[r][np.argsort(-sim[r, top[r]])]
        neigh[i] = [idxs[j] for j in order if sim[r, j] > 0.02]
json.dump({"v": 2, "n": neigh}, open(os.path.join(OUT, "reco.json"), "w"), separators=(",", ":"))
print("reco.json", round(os.path.getsize(os.path.join(OUT, "reco.json")) / 1024), "KB")

rails = {}
rails["bestsellers"] = sorted(range(len(products)), key=lambda i: -products[i][11])[:20]
rails["deals"] = sorted([i for i, p in enumerate(products) if p[10] & 2], key=lambda i: -products[i][11])[:20]
rails["new"] = sorted([i for i, p in enumerate(products) if p[10] & 1], key=lambda i: -products[i][11])[:20]
rails["top_rated"] = sorted([i for i, p in enumerate(products) if p[7] >= 42 and p[8] > 3], key=lambda i: -products[i][7])[:20]
for d in depts:
    di = depts.index(d)
    rails["dept:" + d["slug"]] = sorted([i for i, p in enumerate(products) if p[3] == di], key=lambda i: -products[i][11])[:16]
json.dump(rails, open(os.path.join(OUT, "rails.json"), "w"), separators=(",", ":"))
print("rails ok; counts per dept:", {d["slug"]: len(rails["dept:" + d["slug"]]) for d in depts[:4]})
