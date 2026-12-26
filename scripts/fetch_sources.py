#!/usr/bin/env python3
"""Pull real product data from open sources into data/raw/.

Sources, all usable without a key and licensed for reuse:
  * DummyJSON        - a public demo product API, 194 listings across 24 categories
  * Open Food Facts  - open database of food and household products (ODbL), searched
                       through the project's public search service
  * Open Library     - Internet Archive book catalogue (public metadata), covers from
                       covers.openlibrary.org
Cached: a source that already has a file on disk is not fetched again.
"""
import json, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

RAW = os.path.join(os.path.dirname(__file__), "..", "data", "raw")
UA = "KHAN-portfolio-store/1.0 (catalogue build; contact: ahmedgoucodj@gmail.com)"

def get(url, tries=4, timeout=40):
    for a in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.loads(r.read().decode("utf-8", "replace"))
        except Exception as e:
            print("  retry", a + 1, type(e).__name__, str(e)[:120])
            time.sleep(1.5 * (a + 1))
    return None

def cached(name):
    p = os.path.join(RAW, name)
    if os.path.exists(p):
        return json.load(open(p))
    return None

def save(name, obj):
    json.dump(obj, open(os.path.join(RAW, name), "w"), ensure_ascii=False)
    print("saved", name, len(obj) if hasattr(obj, "__len__") else "")

# ---------------------------------------------------------------- DummyJSON
if not cached("dummyjson.json"):
    d = get("https://dummyjson.com/products?limit=0&skip=0")
    if d:
        save("dummyjson.json", d["products"])
    time.sleep(1)

# ---------------------------------------------------------------- Open Food Facts
OFF_QUERIES = [
    ("coffee", "groceries", "Coffee"), ("tea", "groceries", "Tea"), ("chocolate", "groceries", "Chocolate"),
    ("biscuits", "groceries", "Biscuits & Cookies"), ("breakfast cereals", "groceries", "Cereal"),
    ("olive oil", "groceries", "Oils & Vinegar"), ("pasta", "groceries", "Pasta"), ("rice", "groceries", "Rice & Grains"),
    ("mineral water", "groceries", "Water"), ("orange juice", "groceries", "Juice"), ("yogurt", "groceries", "Dairy"),
    ("cheese", "groceries", "Cheese"), ("honey", "groceries", "Honey & Spreads"), ("canned tomatoes", "groceries", "Tinned Food"),
    ("frozen vegetables", "groceries", "Frozen"), ("snack chips", "groceries", "Snacks"), ("hummus", "groceries", "Dips"),
    ("dates", "groceries", "Dried Fruit & Nuts"), ("spices", "groceries", "Spices"), ("soup", "groceries", "Soup"),
    ("shampoo", "beauty", "Shampoo & Conditioner"), ("toothpaste", "beauty", "Oral Care"),
    ("body lotion", "beauty", "Body Care"), ("face cream", "beauty", "Face Care"), ("sunscreen", "beauty", "Sun Care"),
    ("soap", "beauty", "Soap"), ("deodorant", "beauty", "Deodorant"), ("perfume", "beauty", "Fragrance"),
    ("laundry detergent", "household", "Laundry"), ("dishwashing liquid", "household", "Dishwashing"),
    ("surface cleaner", "household", "Cleaning"), ("toilet paper", "household", "Paper & Tissue"),
    ("kitchen towel", "household", "Paper & Tissue"), ("air freshener", "household", "Air Care"),
    ("baby food", "baby", "Baby Food"), ("baby cereal", "baby", "Baby Food"), ("diapers", "baby", "Nappies"),
    ("cat food", "pets", "Cat Food"), ("dog food", "pets", "Dog Food"), ("cat treats", "pets", "Pet Treats"),
]
OFF_FIELDS = ("code,product_name,product_name_en,brands,brands_tags,categories_tags,image_front_url,image_url,"
              "quantity,nutriscore_grade,nova_group,nutrition_grades,ingredients_text,ingredients_text_en,"
              "allergens_tags,labels_tags,countries_tags,popularity_key,unique_scans_n,serving_size,"
              "energy-kcal_100g,fat_100g,sugars_100g,salt_100g,proteins_100g,fiber_100g,packaging_tags,stores")
def fetch_off(item):
    q, dept, sub = item
    name = "off_" + q.replace(" ", "_") + ".json"
    if cached(name) is not None:
        return
    out = []
    for page in (1, 2):
        url = ("https://search.openfoodfacts.org/search?q=" + urllib.parse.quote(q) +
               f"&page_size=100&page={page}&fields={OFF_FIELDS}")
        d = get(url)
        if not d or not d.get("hits"):
            break
        for h in d["hits"]:
            h["_q"] = q; h["_dept"] = dept; h["_sub"] = sub
            out.append(h)
    save(name, out)

with ThreadPoolExecutor(max_workers=6) as ex:
    list(ex.map(fetch_off, OFF_QUERIES))

# ---------------------------------------------------------------- Open Library
OL_SUBJECTS = [
    ("fiction", "Fiction"), ("mystery", "Mystery & Crime"), ("romance", "Romance"),
    ("science_fiction", "Science Fiction"), ("fantasy", "Fantasy"), ("history", "History"),
    ("biography", "Biography"), ("business", "Business"), ("cooking", "Cooking"),
    ("poetry", "Poetry"), ("juvenile_fiction", "Children's"), ("science", "Science"),
    ("philosophy", "Philosophy"), ("self-help", "Self-help"), ("art", "Art & Design"),
    ("travel", "Travel"), ("psychology", "Psychology"), ("technology", "Technology"),
]
def fetch_ol(item):
    subj, label = item
    name = "ol_" + subj + ".json"
    if cached(name) is not None:
        return
    out = []
    for page in (1, 2, 3):
        url = ("https://openlibrary.org/search.json?q=" + urllib.parse.quote("subject:" + subj) +
               f"&limit=100&page={page}&fields=key,title,subtitle,author_name,first_publish_year,cover_i,"
               "subject,number_of_pages_median,publisher,isbn,language,ratings_average,ratings_count,edition_count")
        d = get(url)
        if not d or not d.get("docs"):
            break
        for doc in d["docs"]:
            doc["_sub"] = label
            out.append(doc)
    save(name, out)

with ThreadPoolExecutor(max_workers=6) as ex:
    list(ex.map(fetch_ol, OL_SUBJECTS))
print("done")
