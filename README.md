# Product discovery at scale — Next.js proof of concept

A Next.js App Router, React and TypeScript proof of concept for product discovery across subsidiary storefronts. All catalogue data, suppliers, prices and illustrations are synthetic.

**Live demo:** [Cambridge storefront](https://europa-biosite-poc.vercel.app/alpha) · [Nordic storefront](https://europa-biosite-poc.vercel.app/beta)

## Project scope

The application demonstrates product discovery, faceted search and product detail pages using simulated search, commerce and CMS services. Two storefronts illustrate subsidiary-specific pricing, availability and currencies. The proposed production architecture targets approximately 15 million SKUs; the working example is intentionally small and is not a production-ready implementation.

## Run locally

Requires Node.js 22. No environment variables or external services are required.

```sh
npm ci
npm run dev
```

Open http://localhost:3000/alpha. Run `npm test`, `npm run typecheck` and `npm run build` to validate the project. GitHub Actions runs these checks on pushes and pull requests.

## Features

- Search by name, technical attribute or catalogue number (try `BIO-1020-F100`). Exact SKU results link to the parent product with the matching variant selected.
- Filter by category, supplier, technical attribute, availability and starting price; sort and paginate (eight products per page).
- Open a product, select its variants and view the relevant price and stock.
- Cambridge (`/alpha`) uses GBP and Nordic (`/beta`) uses EUR, with storefront-specific offers. Price filters use the selected storefront's currency, excluding VAT.
- Editorial CMS content, basket and simulated checkout. No real orders or payments.

## Mock services and assumptions

| Service | Implementation | Example endpoint |
| --- | --- | --- |
| Product catalogue | `data/mock-products.json`, `lib/catalog.ts` | `/api/products?site=alpha` |
| Elasticsearch-style search | `lib/mock-elasticsearch.ts` | `/api/search?site=alpha&q=antibody` |
| Payload-style CMS | `lib/mock-payload.ts` | `/api/cms/pages?site=alpha` |
| Medusa-inspired commerce | `lib/mock-medusa.ts` | `/api/commerce/config?site=alpha` |

Server Components use shared data adapters rather than HTTP requests to their own Route Handlers. The mock search returns IDs and facets; the product adapter hydrates results from the catalogue. The mocks are not drop-in implementations of real service APIs.

The small in-memory dataset contains 48 logical products and 109 variants; it is not a scalability benchmark. Site paths stand in for domain mapping. Basket selections use browser localStorage, while server-side preview and checkout validate SKU, stock and price. Tax and shipping are illustrative. Product pages have individual metadata but the demo deliberately uses noindex. Loading skeletons remain available without artificial latency.

## Proposed production architecture

The proposal below separates the **system of record**, **search index**, **content**, and **commerce**. It is a target design for roughly 15 million SKUs, not a claim about the performance of this small mock catalogue.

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
