# KHAN store API

A Cloudflare Worker with a D1 (SQLite) database that holds the store's orders,
order statuses and inventory, so nothing about a sale lives in the browser.

## What it owns

| Table | Holds |
| --- | --- |
| `stock` | one row per SKU: current quantity, updated at |
| `orders` | order id, time, status, customer, address, delivery, totals |
| `order_items` | the lines of each order |

## Endpoints

| Method | Path | Auth | What it does |
| --- | --- | --- | --- |
| GET | `/health` | none | liveness, row counts |
| GET | `/api/stock?skus=a,b` | none | current stock for the given SKUs (all if omitted) |
| POST | `/api/orders` | none | validates the order, checks stock, decrements and inserts in one D1 batch (a single transaction), returns the order id |
| GET | `/api/orders?email=` | none | a customer's orders |
| GET | `/api/orders?` | admin key | every order |
| GET | `/api/orders/:id` | none | one order with its lines |
| POST | `/api/orders/:id/status` | admin key | moves the status placed → packed → shipped → delivered |
| POST | `/api/stock/:sku` | admin key | sets a SKU's stock |
| POST | `/api/seed` | admin key | loads `{rows:[[sku,qty],...]}` into `stock` |
| GET | `/api/admin/summary` | admin key | order count, revenue, AOV, by-status, low stock, top items |

The admin key is the Worker secret `ADMIN_KEY`, sent as the `x-admin-key`
header. It is never in the repository or the page source: the store admin
screen asks for it and keeps it in session storage.

CORS is limited to the Pages origin and localhost.

## Deploy

```bash
npx wrangler d1 create khan-store            # copy database_id into wrangler.toml
npx wrangler d1 execute khan-store --remote --file schema.sql
npx wrangler secret put ADMIN_KEY            # paste a long random string
npx wrangler deploy
curl -X POST https://khan-store-api.<subdomain>.workers.dev/api/seed   -H "x-admin-key: $ADMIN_KEY" -H "content-type: application/json" --data @seed.json
```

Then point the storefront at it by setting `window.KHAN_API = { base: "https://..." }`
in `index.html`. With that unset or unreachable, the storefront keeps working and
falls back to storing orders in the browser.
