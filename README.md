# KHAN

A storefront built as a working application: 6,670 real products from three open catalogues, BM25
search computed in the browser, recommendations computed from the catalogue's own text, bag,
checkout, order history and a store admin.

Live: https://ahmedmarzouk-ai.github.io/khan-store/

## What is real

- Catalogue: 6,670 products across 14 departments from Open Library, Open Food Facts and DummyJSON.
  Real titles, brands, authors, pack sizes, ingredients, allergens, nutrition grades, page counts,
  and images hotlinked from the source.
- Search: BM25 over 24,800 terms with term frequency, IDF, length normalisation, title and brand
  boosts, prefix matching, one-edit spelling fallback, and live facet counts.
- Recommendations: item-to-item cosine similarity over TF-IDF vectors built from each product's own
  text, precomputed for all 6,670 items; a personal rail merged from what the visitor opened; and
  co-purchase pairs from orders actually placed on the device.
- Bag, checkout with address validation and two delivery speeds, order numbers with a status
  timeline, order history, and an admin with KPIs, order pipeline, inline price and stock editing
  and search analytics.

## What is not real

- Payment is disabled. Where stock comes from is undecided, so checkout records an order request and
  stops. No card field exists and no card data is collected.
- Prices for books and food are indicative: those catalogues carry no price. DummyJSON prices are
  the source's own, converted at 48.5 EGP/USD.
- Stock counts are placeholders. No supplier feed is connected.
- Everything runs client-side: bag, orders and history live in the visitor's browser.

## Build

    python3 scripts/fetch_sources.py
    python3 scripts/build_catalog.py
    python3 scripts/build_index.py

No runtime dependencies: plain ES modules, no framework, no bundler.
