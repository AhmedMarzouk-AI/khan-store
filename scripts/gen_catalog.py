#!/usr/bin/env python3
"""Build the KHAN catalogue, search index and recommendation graph.

Everything here is generated from scripts/vocab.py with a fixed seed, so the
same bytes come out on every run:  python3 scripts/gen_catalog.py
"""
import json, math, random, hashlib, os, sys
from collections import defaultdict
sys.path.insert(0, os.path.dirname(__file__))
import vocab

SEED = 20261226
OUT = os.path.join(os.path.dirname(__file__), "..", "data")
rng = random.Random(SEED)

# ---------------------------------------------------------------- vocabulary
rows = [l.strip() for l in vocab.DEPARTMENTS.strip().splitlines() if l.strip()]
SUBS = defaultdict(list)   # sub -> [(noun, object, price)]
for line in rows:
    parts = [p.strip() for p in line.split("|")]
    if len(parts) != 4:
        continue
    sub, noun, obj, price = parts
    SUBS[sub].append((noun, obj, int(price)))

DEPT_OF_SUB = {}
for slug, (name, tag, subs) in vocab.DEPT_MAP.items():
    for s in subs:
        DEPT_OF_SUB[s] = slug

TAGS = {
 "earbuds": "earphones in-ear earbuds true wireless tws", "headphones": "headphone over-ear anc noise cancelling",
 "speaker": "bluetooth speaker soundbar audio", "watch": "smartwatch fitness tracker wearable band",
 "camera": "camera mirrorless dslr video vlog", "webcam": "webcam web cam streaming",
 "laptop": "laptop notebook computer ultrabook gaming", "monitor": "monitor screen display",
 "keyboard": "keyboard mechanical typing", "phone": "phone smartphone mobile handset",
 "charger": "charger power adapter powerbank battery", "cable": "cable cord usb hdmi",
 "chair": "chair seat stool seating", "table": "table desk furniture", "shelf": "shelf shelving bookcase storage rack",
 "bed": "bed frame mattress base", "bedding": "bedding duvet sheets pillow linen", "lamp": "lamp light lighting bulb",
 "mirror": "mirror glass decor", "vase": "vase decor ceramic", "frame": "frame picture photo decor",
 "clock": "clock wall time decor", "basket": "basket storage organiser", "box": "box storage container",
 "pan": "pan frying cookware skillet", "pot": "pot casserole dutch oven air fryer", "tin": "tin baking loaf",
 "mat": "mat yoga resistance band", "bowl": "bowl mixing serving", "blender": "blender mixer smoothie",
 "kettle": "kettle water boiler", "toaster": "toaster bread", "plate": "plate dinner set cutlery tableware",
 "mug": "mug cup ceramic", "knife": "knife blade chef cutlery", "board": "board chopping cutting",
 "shirt": "shirt oxford linen top", "tshirt": "tshirt tee top cotton", "sweater": "sweater knit hoodie jumper",
 "jacket": "jacket coat outerwear shell", "trousers": "trousers pants jeans chinos shorts joggers",
 "cap": "cap hat beanie", "glasses": "glasses sunglasses eyewear", "sneaker": "sneakers shoes trainers runners",
 "boot": "boots leather footwear", "bag": "bag tote backpack handbag",
 "book": "book novel paperback hardcover read", "dumbbell": "dumbbell weights gym strength",
 "kettlebell": "kettlebell weights gym", "ball": "ball football basketball volleyball",
 "plush": "plush teddy soft toy", "puzzle": "puzzle jigsaw", "blocks": "blocks building bricks lego",
 "bottle": "bottle serum oil shampoo liquid", "jar": "jar food pantry", "tube": "tube cream gel",
 "petbowl": "pet food dog cat", "bone": "dog chew leash collar", "notebook": "notebook journal notepad",
 "pen": "pen pens stationery", "paperstack": "paper sheets stationery", "tools": "tool power tools",
 "drill": "drill driver power tool", "wrench": "wrench spanner pliers screwdriver",
 "hammer": "hammer mallet", "screws": "screws fixings anchors", "helmet": "helmet hard hat safety",
 "gloves": "gloves work hands", "plantpot": "pot planter plant", "seedpacket": "seeds seed packet grow",
 "wateringcan": "watering can garden", "hose": "hose pipe irrigation", "trowel": "trowel fork garden tool",
 "lantern": "lantern light torch", "poles": "parasol umbrella poles", "electronics": "electronic gadget device",
}

DESC = {
 "electronics": "{noun} from {brand}, built for people who use it every day. {hook} The {line} line is the one we sell most of, and it is the one we would buy again.",
 "computers": "{noun} from {brand}, made to disappear into a working day. {hook} Ships with a {warranty} warranty and a keyboard that does not flex.",
 "mobiles": "{noun} from {brand} in the {line} finish. {hook} The kind of object you stop thinking about after a week, which is the point.",
 "home": "{noun} from {brand}, in the {line} range. {hook} Solid where it matters, quiet everywhere else, and it survives a move.",
 "kitchen": "{noun} from {brand}. {hook} Built for a working kitchen: it heats evenly, it cleans up, and it does not need babysitting.",
 "clothing": "{noun} from {brand}, cut in the {line} fit. {hook} Washed before it ships, so it fits the same after the first wash.",
 "shoes": "{noun} from {brand}. {hook} Broken in after a week of real walking, with a sole that still has life at the end of the season.",
 "books": "{noun} from {brand}. {hook} Printed on paper that takes a pencil, in a binding that opens flat.",
 "sports": "{noun} from {brand}. {hook} Tested at the weights and speeds it is sold for, not the ones in the brochure.",
 "toys": "{noun} from {brand}. {hook} Built to survive being used properly, by children who do not read instructions.",
 "beauty": "{noun} from {brand}. {hook} Short ingredient list, no fragrance where it does not belong, and a pump that gives the same dose every time.",
 "groceries": "{noun} from {brand}. {hook} Sourced in small lots, packed in a resealable jar, and dated on the base.",
 "tools": "{noun} from {brand}. {hook} The tolerances are the reason it costs what it costs: no wobble at the chuck, no slip at the jaw.",
 "garden": "{noun} from {brand}. {hook} Made for a balcony as much as a garden, and it does not rust after one season outside.",
 "pets": "{noun} from {brand}. {hook} Sized for real animals, washed easily, and it does not smell after a month.",
 "office": "{noun} from {brand}. {hook} The unglamorous thing on the desk that you only notice when it is missing.",
 "automotive": "{noun} from {brand}. {hook} Kept in the boot for the day it is needed, and it works when the car has been sitting in the sun.",
}

HOOKS = [
 "Reviewed {rc} times and still holding a {rating} average.",
 "It is the {rank} most ordered item in {dept} this month.",
 "One of the {n} pieces we keep in stock all year, not a seasonal line.",
 "Stocked in {n} variants so you can buy the size you actually need.",
 "We have sold this in Tanta, Cairo and Alexandria without a single return for the wrong reason.",
 "The specification sheet is on this page in full, with nothing rounded up.",
]

AUTHORS = ["Nour H.", "Youssef A.", "Mariam S.", "Omar K.", "Salma R.", "Hassan M.", "Dina F.",
           "Karim T.", "Aya B.", "Mostafa E.", "Laila N.", "Tarek I.", "Hana G.", "Ziad W."]

REVIEW_BITS = [
 ("Does exactly what it says", "Arrived in two days, packed well. {n} weeks in and it is doing the job with no fuss."),
 ("Better than the price suggests", "I expected less at this price. The finish is the part that surprised me."),
 ("Good, with one caveat", "Works well. The only thing I would change is the packaging, which was more plastic than needed."),
 ("Second one I bought", "Bought the first for myself and the second as a gift. Same quality both times."),
 ("Solid everyday buy", "Not exciting, just correct. That is what I wanted."),
 ("Worth it on offer", "At the sale price it is an easy yes. At full price I would still think about it for a day."),
 ("Exactly as pictured", "The colour is the colour in the photo, which is not always true on this site."),
 ("Fast delivery", "Ordered before 2pm and it came the next morning in Cairo."),
]

def nice(price):
    """Round to a retail-looking price ending in 9 or 0."""
    p = int(round(price / 10.0)) * 10
    return p - 1 if p % 100 >= 50 else p + 9 if p % 10 else p

def slugify(s):
    return "".join(c.lower() if c.isalnum() else "-" for c in s).strip("-").replace("--", "-")

# ---------------------------------------------------------------- catalogue
photo_src = json.load(open(os.path.join(OUT, "photos-src.json")))
by_object = defaultdict(list)
for key, meta in photo_src.items():
    if meta["object"].startswith("dept_"):
        continue
    by_object[meta["object"]].append(key)
for k in by_object:
    by_object[k].sort()

products, details = [], {}
photo_used = {}
dept_counts = defaultdict(int)
SKU = 100000

TOTAL_TARGET = 6300
nouns = [(sub, noun, obj, price) for sub in SUBS for (noun, obj, price) in SUBS[sub]]
per_noun = max(6, round(TOTAL_TARGET / len(nouns)))
print(f"{len(nouns)} nouns, ~{per_noun} products each")

for sub, noun, obj, base in nouns:
    dept = DEPT_OF_SUB[sub]
    brands = vocab.BRANDS[dept]
    lines = vocab.LINES[dept]
    colors = vocab.COLORS.get(dept, vocab.COLORS["default"])
    specs_pool = vocab.SPECS.get(obj, vocab.GENERIC_SPECS)
    photos = by_object.get(obj) or by_object.get("electronics") or ["electronics-1"]
    n_here = per_noun + rng.choice([-3, -2, -1, 0, 1, 2, 3])
    seen_titles = set()
    for i in range(n_here):
        brand = brands[i % len(brands)] if i < len(brands) else rng.choice(brands)
        line = rng.choice(lines)
        tier = rng.choices([0.55, 0.8, 1.0, 1.45, 2.2, 3.1], weights=[18, 26, 26, 18, 8, 4])[0]
        price = max(29, nice(base * tier * rng.uniform(0.92, 1.12)))
        if price < 100:
            price = max(29, price)
        # title
        pat = rng.random()
        if pat < 0.34:
            title = f"{brand} {line} {noun}"
        elif pat < 0.62:
            title = f"{brand} {noun}"
        elif pat < 0.82:
            title = f"{brand} {line} {noun} {rng.choice(['II', 'Pro', 'Mini', 'Plus', 'Max', 'Lite'])}"
        else:
            title = f"{brand} {noun} — {rng.choice(['Studio Edition', 'Everyday', 'Signature', 'Workshop', 'Classic'])}"
        key = title.lower()
        if key in seen_titles:
            title = f"{title} {rng.choice(['2026', 'Series 2', 'Series 3', 'V2'])}"
            key = title.lower()
        if key in seen_titles:
            continue
        seen_titles.add(key)
        SKU += rng.randint(7, 91)
        sku = f"KHN-{dept[:3].upper()}-{SKU}"
        photo = photos[hashlib.sha1(sku.encode()).digest()[0] % len(photos)]
        photo_used[photo] = photo_src[photo]
        rating = min(5.0, max(3.3, rng.gauss(4.42, 0.34)))
        reviews = int(max(0, rng.lognormvariate(3.1, 1.15)))
        was = 0
        is_deal = rng.random() < 0.34
        if is_deal:
            was = nice(price * rng.uniform(1.15, 1.55))
        created = rng.randint(0, 420)
        pop = round(rng.paretovariate(1.4) * (1 + reviews / 40.0), 2)
        stock = rng.choice([0, 3, 6, 12, 18, 25, 40, 60, 120]) if rng.random() < 0.5 else rng.randint(4, 90)
        flags = 0
        if created <= 45: flags |= 1
        if is_deal: flags |= 2
        if pop > 6.5: flags |= 4
        if stock == 0: flags |= 32
        elif stock <= 5: flags |= 16
        # variants
        variants = []
        if rng.random() < 0.52:
            kind = "Colour" if obj not in ("clothing", "sneaker", "boot") else "Size"
            if dept in ("clothing", "shoes"):
                kind = rng.choice(["Size", "Colour"])
            opts = rng.sample(colors, k=min(len(colors), rng.choice([2, 3, 4])))
            variants.append({"kind": kind, "opts": [[o, 0 if rng.random() < 0.7 else nice(price * 0.08), rng.randint(0, 30)] for o in opts]})
            flags |= 8
            if dept == "clothing" or dept == "shoes":
                sizes = vocab.SIZE_SETS.get("clothing" if dept == "clothing" else "shoes")
                variants.append({"kind": "Size", "opts": [[s, 0, rng.randint(0, 20)] for s in sizes]})
        spec_rows = []
        for label, values in specs_pool:
            spec_rows.append([label, rng.choice(values)])
        for label, values in vocab.GENERIC_SPECS:
            if len(spec_rows) >= 8: break
            if any(r[0] == label for r in spec_rows): continue
            spec_rows.append([label, rng.choice(values)])
        spec_rows.append(["SKU", sku])
        spec_rows.append(["Sold by", "KHAN Retail, Tanta"])
        dept_name = vocab.DEPT_MAP[dept][0]
        hook = rng.choice(HOOKS).format(rc=reviews, rating=f"{rating:.1f}", rank=rng.choice(["second", "third", "fourth", "fifth"]),
                                        dept=dept_name.lower(), n=rng.choice([4, 6, 8, 12]))
        desc = DESC[dept].format(noun=noun.lower(), brand=brand, hook=hook, line=line, warranty=rng.choice(["two-year", "three-year", "one-year"]))
        bullets = [
            f"{rng.choice(['Finished in', 'Made in', 'Assembled in'])} {rng.choice(['Egypt', 'Portugal', 'Turkey', 'Vietnam'])} and checked in Tanta before dispatch",
            f"{spec_rows[0][0]}: {spec_rows[0][1]} · {spec_rows[1][0]}: {spec_rows[1][1]}",
            rng.choice(["Free delivery over EGP 1,500", "Delivery in 2–4 days across Egypt", "Next-day dispatch if ordered before 2pm"]),
            rng.choice(["30-day returns, no questions", "14-day return window on this line", "Returns accepted within 30 days"]),
            f"Stocked in {len(variants[0]['opts']) if variants else 1} {'variant' if not variants else 'variants'}",
        ]
        revs = []
        for j in range(min(3, max(1, reviews // 12))):
            rt, rb = rng.choice(REVIEW_BITS)
            revs.append([rng.choice(AUTHORS), round(min(5, max(3, rating + rng.choice([-1, 0, 0, 1]))), 1),
                         f"{(created + rng.randint(1, 200)) // 30} months ago", rt, rb.format(n=rng.randint(1, 9))])
        products.append([sku, title, brands.index(brand), list(vocab.DEPT_MAP).index(dept),
                         vocab.DEPT_MAP[dept][2].index(sub), price, was, round(rating * 10), reviews,
                         photo, flags, pop, created])
        details[sku] = {"d": desc, "b": bullets, "s": spec_rows, "v": variants, "r": revs,
                        "t": TAGS.get(obj, ""), "o": noun, "st": stock}
        dept_counts[dept] += 1

print("products:", len(products))
print(json.dumps({k: v for k, v in sorted(dept_counts.items(), key=lambda x: -x[1])}, indent=0))
json.dump(products, open(os.path.join(OUT, "_products.json"), "w"), ensure_ascii=False)
json.dump(details, open(os.path.join(OUT, "_details.json"), "w"), ensure_ascii=False)
json.dump(photo_used, open(os.path.join(OUT, "photos.json"), "w"), ensure_ascii=False)
