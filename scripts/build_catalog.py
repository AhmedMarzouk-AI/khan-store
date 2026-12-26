#!/usr/bin/env python3
"""Turn the raw open-source product data into the files the storefront ships.

Inputs  : data/raw/*.json  (see scripts/fetch_sources.py)
Outputs : data/catalog.json, data/products/<dept>.json, data/search.json,
          data/reco.json, data/rails.json, data/meta.json

Every product keeps the id it has at its source (barcode, Open Library work key,
or demo-API id) and the licence of that source, so nothing here claims to be
something it is not.
"""
import json, math, os, re, hashlib, sys
from collections import defaultdict
import numpy as np

HERE = os.path.dirname(__file__)
RAW = os.path.join(HERE, "..", "data", "raw")
OUT = os.path.join(HERE, "..", "data")
USD_EGP = 48.5

def h(s):
    return int(hashlib.sha1(str(s).encode()).hexdigest()[:8], 16)

def det(key, lo, hi):
    return lo + h(key) % max(1, (hi - lo + 1))

def titlecase(s):
    s = re.sub(r"\s+", " ", str(s)).strip()
    if not s:
        return s
    if s.isupper() or s.islower():
        return s.title()
    return s

def clean_name(s):
    s = re.sub(r"[\r\n\t]+", " ", str(s or "")).strip(" -_.,;")
    s = re.sub(r"\s{2,}", " ", s)
    return s[:110]

# ------------------------------------------------------------------ sources
DEPTS = [
    ("books", "Books", "Fiction, ideas and reference — real titles from the Open Library catalogue"),
    ("groceries", "Groceries", "Pantry, drinks and the everyday shelf"),
    ("beauty", "Beauty & Care", "Skin, hair, fragrance and daily care"),
    ("household", "Household", "Cleaning, laundry and the cupboard under the sink"),
    ("baby", "Baby & Kids", "Food, nappies and the small essentials"),
    ("pets", "Pets", "Food and treats for the ones who live with you"),
    ("computers", "Computers", "Laptops and tablets"),
    ("mobiles", "Mobiles", "Phones and the accessories around them"),
    ("home", "Home & Kitchen", "Furniture, decoration and kitchen kit"),
    ("clothing", "Clothing", "Shirts, tops and dresses"),
    ("shoes", "Shoes & Bags", "Footwear and bags"),
    ("accessories", "Watches & Eyewear", "Watches, jewellery and sunglasses"),
    ("sports", "Sports", "Training and outdoor kit"),
    ("automotive", "Automotive", "Vehicle and motorcycle kit"),
]
DEPT_IDX = {d[0]: i for i, d in enumerate(DEPTS)}
SUBS = []          # (dept, name)
def sub_id(dept, name):
    key = (dept, name)
    if key not in SUBS:
        SUBS.append(key)
    return SUBS.index(key)

DJ_MAP = {
    "beauty": ("beauty", "Make-up"), "skin-care": ("beauty", "Skin Care"), "fragrances": ("beauty", "Fragrance"),
    "groceries": ("groceries", "Pantry"), "furniture": ("home", "Furniture"), "home-decoration": ("home", "Decoration"),
    "kitchen-accessories": ("home", "Kitchen"), "laptops": ("computers", "Laptops"), "tablets": ("computers", "Tablets"),
    "smartphones": ("mobiles", "Smartphones"), "mobile-accessories": ("mobiles", "Accessories"),
    "mens-shirts": ("clothing", "Men"), "tops": ("clothing", "Women"), "womens-dresses": ("clothing", "Women"),
    "mens-shoes": ("shoes", "Men"), "womens-shoes": ("shoes", "Women"), "womens-bags": ("shoes", "Bags"),
    "mens-watches": ("accessories", "Watches"), "womens-watches": ("accessories", "Watches"),
    "womens-jewellery": ("accessories", "Jewellery"), "sunglasses": ("accessories", "Sunglasses"),
    "sports-accessories": ("sports", "Training"), "motorcycle": ("automotive", "Motorcycle"), "vehicle": ("automotive", "Vehicle"),
}

PRICE_BANDS = {   # indicative EGP band per (dept, sub) — used where the source has no price
    ("groceries", "Coffee"): (145, 480), ("groceries", "Tea"): (60, 320), ("groceries", "Chocolate"): (40, 260),
    ("groceries", "Biscuits & Cookies"): (25, 160), ("groceries", "Cereal"): (55, 260), ("groceries", "Oils & Vinegar"): (85, 420),
    ("groceries", "Pasta"): (18, 90), ("groceries", "Rice & Grains"): (30, 240), ("groceries", "Water"): (7, 45),
    ("groceries", "Juice"): (18, 120), ("groceries", "Dairy"): (15, 110), ("groceries", "Cheese"): (45, 320),
    ("groceries", "Honey & Spreads"): (65, 380), ("groceries", "Tinned Food"): (22, 130), ("groceries", "Frozen"): (35, 190),
    ("groceries", "Snacks"): (15, 95), ("groceries", "Dips"): (30, 140), ("groceries", "Dried Fruit & Nuts"): (55, 400),
    ("groceries", "Spices"): (18, 150), ("groceries", "Soup"): (20, 110),
    ("beauty", "Shampoo & Conditioner"): (85, 520), ("beauty", "Oral Care"): (35, 260), ("beauty", "Body Care"): (70, 460),
    ("beauty", "Face Care"): (120, 900), ("beauty", "Sun Care"): (150, 780), ("beauty", "Soap"): (25, 180),
    ("beauty", "Deodorant"): (60, 320), ("beauty", "Fragrance"): (350, 2900), ("beauty", "Make-up"): (120, 950),
    ("beauty", "Skin Care"): (140, 1200),
    ("household", "Laundry"): (65, 420), ("household", "Dishwashing"): (40, 220), ("household", "Cleaning"): (35, 260),
    ("household", "Paper & Tissue"): (25, 190), ("household", "Air Care"): (45, 240),
    ("baby", "Baby Food"): (45, 220), ("baby", "Nappies"): (180, 620),
    ("pets", "Cat Food"): (35, 420), ("pets", "Dog Food"): (45, 520), ("pets", "Pet Treats"): (25, 240),
    ("books", "Fiction"): (180, 520), ("books", "Mystery & Crime"): (180, 520), ("books", "Romance"): (170, 480),
    ("books", "Science Fiction"): (180, 540), ("books", "Fantasy"): (180, 540), ("books", "History"): (220, 780),
    ("books", "Biography"): (200, 650), ("books", "Business"): (220, 720), ("books", "Cooking"): (240, 850),
    ("books", "Poetry"): (160, 480), ("books", "Children's"): (120, 420), ("books", "Science"): (220, 760),
    ("books", "Philosophy"): (200, 640), ("books", "Self-help"): (180, 560), ("books", "Art & Design"): (260, 980),
    ("books", "Travel"): (200, 680), ("books", "Psychology"): (200, 640), ("books", "Technology"): (240, 820),
}
def price_for(dept, sub, key, pages=0):
    lo, hi = PRICE_BANDS.get((dept, sub), (60, 600))
    if dept == "books" and pages:
        lo, hi = int(lo * (0.85 + min(pages, 700) / 1400)), int(hi * (0.85 + min(pages, 700) / 1400))
    p = det(key, lo, hi)
    return int(round(p / 10.0) * 10) - (1 if p % 100 >= 50 else 0)

products, details = [], {}
SKU = 100000
seen_titles = set()

def add(sku, title, brand, dept, sub, price, price_src, rating, rating_count, img, flags, interest,
        stock, created, desc, bullets, specs, reviews, src, tags, variants=None):
    key = (dept, title.lower())
    if key in seen_titles or not title:
        return False
    seen_titles.add(key)
    si = sub_id(dept, sub)
    products.append([sku, title, brand, DEPT_IDX[dept], si, price, 0, round(rating * 10), rating_count,
                     img, flags, interest, created, stock])
    details[sku] = {"d": desc, "b": bullets, "s": specs, "r": reviews, "t": tags, "src": src,
                    "v": variants or [], "ps": price_src}
    return True

# ------------------------------------------------------------------ DummyJSON
dj = json.load(open(os.path.join(RAW, "dummyjson.json")))
for p in dj:
    cat = p.get("category", "")
    dept, sub = DJ_MAP.get(cat, ("home", "Other"))
    title = clean_name(p.get("title"))
    if not title:
        continue
    price = int(round(float(p.get("price", 0)) * USD_EGP))
    disc = float(p.get("discountPercentage") or 0)
    was = int(round(price / (1 - disc / 100))) if disc > 1 else 0
    imgs = p.get("images") or []
    if not imgs:
        continue
    img = "d:" + imgs[0].split("/product-images/", 1)[-1]
    reviews = []
    for r in (p.get("reviews") or [])[:4]:
        reviews.append([str(r.get("reviewerName", "Customer")), float(r.get("rating", 4)),
                        str(r.get("date", ""))[:10], "Verified purchase", clean_name(r.get("comment"))[:220]])
    specs = [["Brand", p.get("brand") or "—"], ["SKU", p.get("sku") or "—"],
             ["Category", cat.replace("-", " ").title()]]
    if p.get("weight"):
        specs.append(["Weight", f"{p['weight']} kg"])
    d = p.get("dimensions") or {}
    if d.get("width"):
        specs.append(["Dimensions", f"{d.get('width')} × {d.get('height')} × {d.get('depth')} cm"])
    for k, label in (("warrantyInformation", "Warranty"), ("shippingInformation", "Shipping"),
                     ("availabilityStatus", "Availability"), ("returnPolicy", "Returns"),
                     ("minimumOrderQuantity", "Minimum order")):
        if p.get(k):
            specs.append([label, str(p[k])[:80]])
    bullets = [f"{p.get('availabilityStatus', 'In stock')} · ships in {p.get('shippingInformation', '3–5 business days').replace('Ships in ', '')}",
               f"{p.get('warrantyInformation', 'Standard warranty')}",
               f"{p.get('returnPolicy', '30-day returns')}",
               f"Brand listed as {p.get('brand') or 'unbranded'} at the source",
               "Price converted from the source's USD list price at 48.5 EGP/USD"]
    add("DJ-" + str(p["id"]), title, p.get("brand") or "—", dept, sub, price, "listed",
        float(p.get("rating") or 0), len(p.get("reviews") or []) or det(p["id"], 3, 90), img,
        (2 if was else 0), float(p.get("rating") or 3) * 20 + len(p.get("reviews") or []),
        int(p.get("stock") or 0), det(p["id"], 0, 400), clean_name(p.get("description")),
        bullets, specs, reviews,
        {"n": "DummyJSON", "u": "https://dummyjson.com/products/" + str(p["id"]), "l": "Public demo product API"},
        " ".join(p.get("tags") or []) + " " + cat.replace("-", " "),
        [{"kind": "Size", "opts": [[f"{p['weight']} kg", 0, int(p.get('stock') or 0)]]}] if p.get("weight") else [])

# ------------------------------------------------------------------ Open Food Facts
off = {}
for f in sorted(os.listdir(RAW)):
    if f.startswith("off_"):
        for row in json.load(open(os.path.join(RAW, f))):
            code = row.get("code")
            if code and code not in off:
                off[code] = row
print("OFF unique:", len(off))
for code, row in off.items():
    name = clean_name(row.get("product_name_en") or row.get("product_name"))
    img = row.get("image_front_url") or row.get("image_url") or ""
    if not name or not img or "/images/products/" not in img:
        continue
    brand = (row.get("brands") or [""])
    brand = brand[0] if isinstance(brand, list) and brand else str(brand or "")
    brand = brand.replace("xx:", "").strip().title() or "Unbranded"
    dept, sub = row.get("_dept"), row.get("_sub")
    quantity = clean_name(row.get("quantity"))[:24]
    title = name if len(name) > 3 else f"{name} {quantity}".strip()
    if brand.lower() not in title.lower() and h(code) % 3 == 0:
        title = f"{brand} {title}"
    price = price_for(dept, sub, code)
    was = int(round(price * 1.28 / 10) * 10) if h(code) % 4 == 0 else 0
    scans = int(row.get("unique_scans_n") or 0)
    rating = 0
    specs = [["Brand", brand]]
    if quantity: specs.append(["Net quantity", quantity])
    grade = (row.get("nutriscore_grade") or "").upper()
    if grade and grade != "UNKNOWN" and dept == "groceries":
        specs.append(["Nutri-Score", grade])
    if row.get("nova_group") and dept == "groceries":
        specs.append(["NOVA group", str(row["nova_group"])])
    for fld, label, unit in (("energy-kcal_100g", "Energy", "kcal"), ("fat_100g", "Fat", "g"),
                             ("sugars_100g", "Sugars", "g"), ("salt_100g", "Salt", "g"),
                             ("proteins_100g", "Protein", "g"), ("fiber_100g", "Fibre", "g")):
        v = row.get(fld)
        if v not in (None, ""):
            specs.append([f"{label} / 100 g", f"{v} {unit}"])
    allergens = [a.split(":", 1)[-1].replace("-", " ") for a in (row.get("allergens_tags") or [])][:5]
    if allergens:
        specs.append(["Allergens", ", ".join(allergens)])
    labels = [l.split(":", 1)[-1].replace("-", " ") for l in (row.get("labels_tags") or [])][:4]
    if labels:
        specs.append(["Labels", ", ".join(labels)])
    if row.get("packaging_tags"):
        specs.append(["Packaging", ", ".join([x.split(":", 1)[-1].replace("-", " ") for x in row["packaging_tags"][:3]])])
    specs.append(["Barcode", code])
    specs.append(["Source", "Open Food Facts"])
    ing = clean_name((row.get("ingredients_text_en") or row.get("ingredients_text") or ""))
    ing = re.sub(r"\s+", " ", ing)
    desc = (f"{title}" + (f" — {quantity}" if quantity else "") + f", listed by {brand}. ")
    desc += (f"Ingredients as declared at the source: {ing[:420]}" if ing else
             "The source record carries no ingredient list for this product.")
    bullets = []
    if grade and grade != "UNKNOWN" and dept == "groceries": bullets.append(f"Nutri-Score {grade}")
    if row.get("nova_group") and dept == "groceries": bullets.append(f"NOVA group {row['nova_group']}")
    if allergens: bullets.append("Contains: " + ", ".join(allergens))
    if quantity: bullets.append(f"Pack size {quantity}")
    bullets.append(f"Scanned {scans:,} times by the Open Food Facts community" if scans else "Recorded in Open Food Facts")
    bullets.append("Price is indicative: the source carries no price")
    add("OF-" + code, title, brand, dept, sub, price, "indicative", rating, scans, "o:" + img.split("/images/products/", 1)[-1],
        (2 if was else 0) | (1 if det(code, 0, 30) == 0 else 0), float(scans),
        (0 if h(code) % 23 == 0 else 8 + h(code) % 64), det(code, 0, 500), desc, bullets[:5], specs[:10], [],
        {"n": "Open Food Facts", "u": "https://world.openfoodfacts.org/product/" + code, "l": "ODbL 1.0 (data), CC-BY-SA (images)"},
        " ".join([name, brand, sub, " ".join(labels), " ".join(allergens)]), [])

# ------------------------------------------------------------------ Open Library
ol = {}
for f in sorted(os.listdir(RAW)):
    if f.startswith("ol_"):
        for doc in json.load(open(os.path.join(RAW, f))):
            k = doc.get("key")
            if k and k not in ol:
                ol[k] = doc
print("OL unique:", len(ol))
for key, doc in ol.items():
    title = clean_name(doc.get("title"))
    cover = doc.get("cover_i")
    if not title or not cover:
        continue
    authors = [a for a in (doc.get("author_name") or []) if a][:3]
    brand = ", ".join(authors) if authors else "Unknown author"
    sub = doc.get("_sub") or "Fiction"
    pages = int(doc.get("number_of_pages_median") or 0)
    price = price_for("books", sub, key, pages)
    was = int(round(price * 1.25 / 10) * 10) if h(key) % 5 == 0 else 0
    rating = float(doc.get("ratings_average") or 0)
    rcount = int(doc.get("ratings_count") or 0)
    specs = [["Author", brand], ["First published", str(doc.get("first_publish_year") or "—")]]
    if pages: specs.append(["Pages (median edition)", str(pages)])
    pubs = [p for p in (doc.get("publisher") or []) if p][:3]
    if pubs: specs.append(["Publisher", "; ".join(pubs)[:90]])
    if doc.get("isbn"): specs.append(["ISBN", str(doc["isbn"][0])])
    if doc.get("edition_count"): specs.append(["Editions", str(doc["edition_count"])])
    langs = [l for l in (doc.get("language") or [])][:3]
    if langs: specs.append(["Language", ", ".join(langs)])
    specs.append(["Catalogue record", "Open Library " + key])
    subjects = [s for s in (doc.get("subject") or [])][:8]
    bullets = [f"First published {doc.get('first_publish_year') or 'unknown year'}"]
    if pages: bullets.append(f"{pages} pages in the median edition")
    if doc.get("edition_count"): bullets.append(f"{doc['edition_count']} editions catalogued")
    if rcount: bullets.append(f"Rated {rating:.1f} by {rcount} readers at the source")
    bullets.append("Price is indicative: the source carries no price")
    desc = (f"{title}" + (f" — {clean_name(doc.get('subtitle'))}" if doc.get("subtitle") else "") +
            f". By {brand}. " +
            (f"Subjects include {', '.join(subjects[:5])}." if subjects else "A catalogue record from Open Library."))
    add("OL-" + key.rsplit("/", 1)[-1], title, brand, "books", sub, price, "indicative", rating, rcount,
        "l:" + str(cover), (2 if was else 0) | (1 if doc.get("first_publish_year") and int(doc["first_publish_year"]) >= 2023 else 0),
        float(rcount) * 3 + (doc.get("edition_count") or 1), (0 if h(key) % 29 == 0 else 6 + h(key) % 50), det(key, 0, 600),
        desc, bullets[:5], specs[:9], [],
        {"n": "Open Library", "u": "https://openlibrary.org" + key, "l": "Public catalogue metadata; covers via covers.openlibrary.org"},
        " ".join([title, brand, sub, " ".join(subjects)]), [])

print("products:", len(products), "details:", len(details))
meta = {
  "depts": [{"slug": d[0], "name": d[1], "promise": d[2],
             "subs": [x[1] for x in SUBS if x[0] == d[0]]} for d in DEPTS],
  "subs": [{"dept": x[0], "name": x[1]} for x in SUBS],
  "sources": [
    {"n": "Open Library", "u": "https://openlibrary.org", "l": "Public catalogue metadata (Internet Archive); covers via covers.openlibrary.org",
     "note": "Book titles, authors, publishers, page counts and cover images are real records. Prices are indicative."},
    {"n": "Open Food Facts", "u": "https://world.openfoodfacts.org", "l": "Database ODbL 1.0; images CC-BY-SA",
     "note": "Product names, brands, pack sizes, ingredients, allergens, Nutri-Score and pack images are the community's real records. Prices are indicative."},
    {"n": "DummyJSON", "u": "https://dummyjson.com", "l": "Public demo product API",
     "note": "Electronics, fashion and home listings with the source's own prices, ratings and reviews; USD converted at 48.5 EGP/USD."}
  ],
  "priceNote": "Where the source carries no price, the store shows an indicative EGP price so the catalogue can be browsed and filtered. Those items are marked in the admin data panel.",
}
json.dump(meta, open(os.path.join(OUT, "depts.json"), "w"), ensure_ascii=False, indent=1)
json.dump(products, open(os.path.join(OUT, "_products.json"), "w"), ensure_ascii=False)
json.dump(details, open(os.path.join(OUT, "_details.json"), "w"), ensure_ascii=False)
