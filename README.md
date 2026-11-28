# Product discovery at scale — Next.js technical proof of concept

A small Next.js App Router / React / TypeScript demo using entirely synthetic research products. Requires Node.js 22. No environment variables or external services by default.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. Use `npm test`, `npm run typecheck`, and `npm run build` to check changes. Deploy to Vercel using default Next.js settings.

## Demonstration

1. Visit `/alpha` for the primary Cambridge Bioscience example. `/beta` is an optional second-brand demonstration, not part of the required single-subsidiary example.
2. Search products, browse category descriptions, and open a product with variant SKUs and site-specific pricing.
3. Select an in-stock variant and click **Add to basket**. Visit `/alpha/cart` or `/beta/cart`.
4. Increase/decrease quantities, see stock validation and recalculated illustrative prices, VAT and delivery, then click **Simulate checkout**. The demo returns a made-up order ID **without** saving an order, collecting customer details or taking payment.
5. Open JSON endpoints to explain the independent services:
   - Central product catalogue: `/api/products?site=alpha&q=antibody`
   - Elasticsearch-style search: `/api/search?site=alpha&q=antibody`
   - Payload-style CMS: `/api/cms/pages?site=alpha` and `/api/cms/categories?site=alpha&category=Antibodies`
   - Commerce config: `/api/commerce/config?site=alpha`
   - Commerce cart preview: `POST /api/commerce/carts/preview`
   - Commerce checkout simulation: `POST /api/commerce/orders`

To call either commerce POST endpoint, send `Content-Type: application/json` and this body (use an in-stock SKU):

```json
{
  "site": "alpha",
  "items": [
    { "product_id": "anti-cd3-antibody", "variant_sku": "BIO-1000-2", "quantity": 2 }
  ]
}
```

The storefront uses the same commerce endpoints. Selections are stored per-site in browser localStorage; nothing is persisted on the server.

## Scope relative to the interview brief

The brief calls for (1) a proposed architecture for discovery and product detail pages at roughly 15 million products, (2) one small Next.js working example, and (3) discussion of trade-offs. The implemented Cambridge product discovery flow is the working example. Basket/checkout, simulated CMS/commerce endpoints and the Nordic storefront are extra demonstrations, **not** claimed requirements. The architecture below is a *proposal*, not an implemented 15-million-product platform. The discussion topics to prepare include deliberately omitted features, scale, buy versus build, production readiness and first-three-month priorities.

## Architecture

| Concern | Mock data and logic | Frontend adapter | JSON endpoint |
| --- | --- | --- | --- |
| Central product source | `data/mock-products.json`, `lib/catalog.ts` | `lib/product-api.ts` | `/api/products`, `/api/products/[id]` |
| Elasticsearch-like discovery | `lib/mock-elasticsearch.ts` | `lib/product-api.ts` | `/api/search` |
| Payload-like CMS content | `data/mock-payload/*.json`, `lib/mock-payload.ts` | `lib/content-api.ts` | `/api/cms/*` |
| Medusa-inspired commerce | `data/mock-medusa/config.json`, `lib/mock-medusa.ts` | `lib/commerce-client.ts`, `lib/browser-cart.ts` | `/api/commerce/*` |

The existing product pages use the server-side Product Data Access Layer. Server Components use shared source modules rather than fetching their own Route Handlers. The CMS layer supplies *editorial content only*; the product API owns product records; Elasticsearch mock handles discovery; the commerce mock uses site-eligible variant offers for basket calculations. This prevents duplication and keeps replacement boundaries visible.

The mock Medusa module is **inspired by** Medusa's concepts of carts, line items, regions, shipping, payment and checkout, but **does not reproduce the Medusa V2 Store API wire contract**. The mock is stateless because Vercel instances do not reliably share in-process memory. The browser stores selections; the server recalculates price and checks stock for every preview and simulated checkout. Unknown SKUs, cross-site items, unavailable stock, duplicate SKUs and invalid quantities are rejected. User-submitted prices are ignored. An order response is ephemeral and does not represent a transaction.

## Scope and boundaries

- All data is made up. Thirteen logical products contain 30 variants with subsidiary-specific offers. Cambridge prices are GBP and Nordic prices are EUR, displayed exclusive of VAT; stock values are illustrative. The demo applies a simplistic 20% tax to items and delivery, plus JSON-configured flat shipping / free-shipping threshold. Neither constitutes a production tax or shipping calculation.
- Site paths `/alpha` and `/beta` stand in for domain mapping; the technical brief requires only one subsidiary example, so `/alpha` is the main demonstration. Alpha and Beta have distinct offers and content. Products not offered by a site are not accessible there. Search and catalogue details are API-driven. Search currently filters an in-memory dataset and is not backed by Elasticsearch.
- The Payload mock is read-only JSON with no editor, workflow, authentication or CMS server. The Medusa mock has no database, real carts or orders, checkout addresses, payment capture, fulfillment, live inventory or authentication.
- To integrate real services, map each adapter to Europa Biosite's central product API, real Elasticsearch, Payload and Medusa V2 separately. Real Medusa would generally run as its own service, with region, publishable API key, variant IDs and Medusa SDK / Store API contracts handled securely rather than directly exposing server secrets to the browser.
- For the intended 15-million-product catalogue, plan durable and idempotent PIM integration, robust indexing and performance tests, batching and bounded pagination, tenant-specific pricing/stock availability, suitable caches and failure policies. Do not imply this small demo benchmarks that scale.
- Product pages currently use `lib/product-api.ts` to hydrate mock search IDs. `UPSTREAM_PRODUCT_API_URL` can direct product access to a separately hosted API matching the demo contract. `UPSTREAM_CMS_API_URL` can direct CMS reads to a matching external CMS mock; real API schemas will require adapters.
- Product URLs and metadata are illustrative and use `noindex` because the content is fictional. No production SEO or commerce setup has been completed.

## Tests

`npm test` covers product isolation, pricing, search and category facets, Payload fixtures and commerce subtotal/shipping/tax calculations, plus out-of-stock and cross-site validation. Always run TypeScript and the production build too.

## E-commerce-style faceted product discovery

The product listing at `/alpha/products` and `/beta/products` now has a mobile-friendly filter panel and a shopping-style product grid. The controls are **functional on the 13-product synthetic dataset**, using URL parameters and the existing mock search adapter:

- Category, technical attribute and **supplier** facet counts, with eight products per page.
- Minimum and maximum **starting price** (GBP, excluding VAT), and in-stock-only results.
- Sort by relevance, product name, cheapest first or most expensive first.
- Bounded numbered pagination that preserves selected filters.
- Cards showing category, a non-photographic illustration, supplier, catalogue number, starting price, stock status and a link to choose a variant.

A few **fictional suppliers** were added to `data/mock-products.json`; they are not Europa Biosite's actual suppliers. The `/api/search` route emits simulated Elasticsearch `aggregations.suppliers` buckets, while `/api/products` accepts the same filter query parameters. The product adapter continues to hydrate search IDs from the catalogue source, retaining the independent commerce, CMS and search concerns.

Try `/api/search?site=alpha&category=Antibodies&supplier=Northstar%20Bio&stock=in&sort=price-low` or `/api/products?site=alpha&minPrice=50&maxPrice=100`.

**At production scale:** these requests would need indexed facet fields, supplier eligibility, category-specific attribute schemas, multi-select filter semantics where appropriate, performant price/stock projections, deep pagination strategy and measured latency. This UI does not prove performance with 15 million products; its purpose is to demonstrate usable faceted discovery and clear replacement boundaries.

### Wide-screen layout

The shared storefront shell now uses the available browser width with responsive horizontal gutters instead of a fixed 1152px container. On the catalogue the filter sidebar remains at a readable width, while the product grid increases from two columns on small screens to three, four and up to five columns on extra-wide displays. The mock returns eight products per page so wider screens can show multiple rows while preserving pagination in the small sample. This is a presentation change, not a performance benchmark; a real search backend would still deliver bounded result pages.

## Proposed production architecture (not implemented in this demo)

The proposal below separates the **system of record**, **search index**, **content**, and **commerce**. It is a target design for roughly 15 million products, not a claim about the performance of this small mock catalogue.

```mermaid
flowchart TD
    A["Supplier feeds (~450 suppliers)"] --> B["Central PIM / product system of record"]
    B --> C["Validation, normalisation and change events"]
    C --> D["Durable queue and retry / dead-letter handling"]
    D --> E["Indexing workers: bulk upsert, versioning and delete"]
    E --> F[("Elasticsearch: product and facet projections")]
    B --> G["Product detail API"]
    H["Subsidiary offers: visibility, currency, price, stock"] --> E
    H --> I["Commerce service (Medusa or equivalent)"]
    J["Payload CMS: editorial content"] --> K["Next.js storefront / server rendering"]
    F --> L["Search API: query, facets, bounded pagination"]
    L --> K
    G --> K
    I --> K
    M["CDN / cache with invalidation"] <--> K
    K --> N["Search / listing / product detail pages"]
```

**Request path.** Next.js renders the selected subsidiary's pages. Search and facets come from Elasticsearch projections via a bounded search API. Product details are hydrated from the canonical product API; editorial content comes from Payload; authoritative price, availability and checkout validation belong to commerce/offer services. The storefront must not trust browser-submitted prices.

**Indexing and freshness.** Normalise supplier/PIM updates, use stable product and variant IDs, queue idempotent versioned index updates, batch writes, and handle deletes. Track index lag and reconcile the index with the source of record. Subsidiary visibility and searchable price/stock projections must be scoped to the requesting subsidiary; define acceptable staleness explicitly.

**Variants and discovery.** Index one logical product for result counts and facet aggregation, with variant-level SKU/technical fields available for matching. Preserve the matched variant so a catalogue-number search can lead to the correct option on the product page. Avoid counting variants as separate products unless that is an explicit business requirement.

**Caching, SEO and performance.** Cache editorial and safe public product data with bounded TTLs and event-driven invalidation; isolate subsidiary-specific offers to prevent price leakage. Use server-rendered product metadata, canonical URLs, structured data, sitemap rules and appropriate robots directives in production. Measure p95 search/PDP latency, index freshness, cache hit rates and load behaviour with realistic data before setting service-level targets. Prefer cursor/search_after pagination for deep result sets instead of unrestricted offsets.

**Failure handling.** Retain the last healthy search index during reindexing, retry transient ingestion failures with backoff and dead-letter queues, monitor missing supplier feeds, and define user-facing degraded states for unavailable search, CMS or commerce. Never silently present stale stock or accept checkout based on cached prices.

**Trade-offs.** Elasticsearch offers relevant full-text search and faceting but adds operational and indexing complexity; a managed search service is an alternative. Keeping PIM as the system of record avoids dual writes, while search projections trade perfect freshness for speed. Caching improves response time but needs explicit invalidation. One shared codebase reduces duplication across subsidiaries, but tenant isolation must be tested. Real Medusa/Payload integrations require adapters and operational services; the mock JSON endpoints are not compatible production substitutes.

## Product galleries and variant dimensions

Product cards and detail pages use local, clearly labelled **synthetic SVG illustrations** in `public/mock-products`, not images of real research products. The detail page offers a thumbnail gallery and an interactive selector.

`Product.variants[].options` is optional. Existing products continue to use `size` as their single **Pack size** selection. The added fictional `anti-cd19-demo-antibody` product contains six SKUs across **Conjugation** and **Pack size**; selecting a combination resolves a real record from the mock product data and updates the SKU, storefront price and stock indication. The add-to-basket control passes that specific SKU to the existing server-validated commerce mock. No price is trusted from the browser.

The selector's pure matching helpers live in `lib/product-options.ts`; `tests/product-options.test.mjs` checks combinations, legacy sizes, storefront isolation, asset references and basket validation. The images and product specifications are fictitious.

## Loading states

Next.js route-level `loading.tsx` components provide accessible, Tailwind-only skeletons for the storefront, catalogue, product details and basket; the basket client component also uses the placeholder while browser selections and server-side totals are loading. Animations use `motion-safe:animate-pulse` and respect reduced-motion preferences.

**Demonstration-specific latency:** the products listing intentionally pauses for **1.1 seconds** on each server render so visitors can see its skeleton. The storefront's Products navigation and homepage catalogue link disable prefetch to make that transition visible. This delay is not representative of actual search/API latency and should be removed before production use. Other pages and the APIs have no artificial delay.
