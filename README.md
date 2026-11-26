# Multi-storefront product discovery — interview proof of concept

A small Next.js App Router / React / TypeScript demonstration using entirely synthetic research product data. Requires Node.js 22. No environment variables or external services.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm test`, `npm run build` and `npm start` to check the production build. Deploy on Vercel using the Next.js preset and default settings.

## Demonstration

- Search `BIO-1000-1`, `Rabbit`, or `antibody` (the same results come from the shared data layer as the mock API).
- Open `/api/search?site=alpha&q=antibody&page=1` to see simulated Elasticsearch-style JSON (`hits` and `aggregations`). The data layer uses those search IDs to load the actual products from the mock catalogue. Open `/api/products?site=alpha&q=antibody&page=1` to inspect the mock JSON product API. Open `/api/products/anti-cd3-antibody?site=alpha` for a single product. Omit or invalidate `site` to see HTTP 400; a product not sold on that site returns HTTP 404.
- Filter by category and technical attribute; counts represent logical products, not SKUs.
- Open a product to see its variants and catalogue numbers.
- Switch storefronts to see different prices and catalogue visibility. Anti-CD8 is not sold by Beta; direct access returns 404.
- Pagination and filters use URL parameters; search runs on the server. Product pages have descriptive URLs and metadata. The demo deliberately uses noindex because its data is fictional.

## Decisions and assumptions

- One shared application, with a validated storefront path as a stand-in for production domain mapping. No authentication or customer-specific pricing. GBP prices exclude VAT; stock is illustrative.
- A logical product owns multiple variants. Offers belong to a variant and subsidiary. Search only sees eligible variants and returns one result per product. The mock data uses one technical attribute per product; real attributes require category-specific schemas and units.
- `data/mock-products.json` contains 12 synthetic products with 24 variants. `lib/catalog.ts` acts as the mock central product system and performs in-memory filtering. Two Next.js Route Handlers expose it as HTTP/JSON: `/api/products` and `/api/products/[id]`.
- Storefront Server Components use the async adapter `lib/product-api.ts` for search and product details. In mock mode the adapter calls `lib/mock-elasticsearch.ts` to obtain matching IDs and facet counts, then hydrates the IDs using the mock product data source. The `/api/search` Route Handler exposes an Elasticsearch-style JSON response without running or connecting to Elasticsearch. No calls to the app's own Route Handlers are made by Server Components. When a separately hosted API that follows this demo contract is available, set `UPSTREAM_PRODUCT_API_URL=https://example.com/api` and the adapter fetches `/products` and `/products/[id]` from that origin instead. A real Europa Biosite API might have a different contract and would need a mapping adapter. The API returns per-site filtered offers, not all raw supplier records.
- The mock API and simulated search are deliberately small and not scalability benchmarks. Search is still performed using in-memory filtering from the existing catalogue; there is no real Elasticsearch index, indexing pipeline, HTTP Elasticsearch query or measured ranking performance. It does not simulate Medusa, Payload, authentication, customer pricing, or the intended product data schema. The logical product versus variant and per-storefront offer separation is illustrative only.
- In production, ingest PIM changes through durable, idempotent jobs; validate product/variant identity, use bulk indexing and retry/dead-letter handling. Search could use one document per logical product with nested variants and subsidiary eligibility, or per-subsidiary projections if isolation and query performance justify it. Benchmark index size, facet accuracy and update cost. Exact catalogue number lookup should use keyword fields, with text search for names and attributes. Use bounded pagination or cursor/search_after for deep results.
- Commerce remains authoritative for prices and stock; index only suitable discovery data. Batch-fetch current offers for displayed results where necessary. Never share subsidiary-specific cache entries across tenants. Personalized prices should not be publicly cached.
- Production product pages could be generated on demand and revalidated on changes; avoid prebuilding 15 million SKUs. Use canonical URLs, segmented sitemaps, structured data and controlled indexing of filtered URLs. Search results are dynamic. Define stale-data and upstream failure policies before launch.
- Deliberately omitted: actual PIM, real Elasticsearch, Medusa, Payload, checkout, authentication, live inventory, infrastructure and load testing. No claim that the mock implementation scales to 15 million SKUs.

## API mock deployment note

No extra service or environment variable is needed on Vercel: the JSON endpoints run in Next.js, and the pages use the same mock source through a server-side adapter. Server Components deliberately **do not fetch their own Route Handlers**. To demonstrate a genuine HTTP dependency, run the API separately and supply its base address with `UPSTREAM_PRODUCT_API_URL` as described above. Do not point this variable at the same Next.js deployment in production.

## Tests

`npm test` checks SKU grouping, subsidiary isolation, pricing, filters, pagination, empty results, simulated Elasticsearch hits and facet buckets. Browser and production build checks should also be run before submission.
