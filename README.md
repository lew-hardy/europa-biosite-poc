# Multi-storefront product discovery — interview proof of concept

A small Next.js App Router / React / TypeScript demonstration using entirely synthetic research product data. Requires Node.js 22. No environment variables or external services.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm test`, `npm run build` and `npm start` to check the production build. Deploy on Vercel using the Next.js preset and default settings.

## Demonstration

- Search `BIO-1000-1`, `Rabbit`, or `antibody`.
- Open `/api/products?site=alpha&q=antibody&page=1` in another tab to inspect the mock JSON API. Open `/api/products/anti-cd3-antibody?site=alpha` for a single product. Omit or invalidate `site` to see HTTP 400; a product not sold on that site returns HTTP 404.
- Filter by category and technical attribute; counts represent logical products, not SKUs.
- Open a product to see its variants and catalogue numbers.
- Switch storefronts to see different prices and catalogue visibility. Anti-CD8 is not sold by Beta; direct access returns 404.
- Pagination and filters use URL parameters; search runs on the server. Product pages have descriptive URLs and metadata. The demo deliberately uses noindex because its data is fictional.

## Decisions and assumptions

- One shared application, with a validated storefront path as a stand-in for production domain mapping. No authentication or customer-specific pricing. GBP prices exclude VAT; stock is illustrative.
- A logical product owns multiple variants. Offers belong to a variant and subsidiary. Search only sees eligible variants and returns one result per product. The mock data uses one technical attribute per product; real attributes require category-specific schemas and units.
- `lib/catalog.ts` is now the mock upstream data source (synthetic products, in-memory filtering). Two Next.js Route Handlers expose it as HTTP/JSON: `/api/products` and `/api/products/[id]`. The storefront Server Components fetch these endpoints through `lib/product-api.ts`, preserving server-rendered pages and SEO metadata. The server client uses `cache: 'no-store'` to avoid stale or cross-storefront pricing in this demonstration. Real production services would replace the mock adapter, rather than relying on a self-request to a Next.js Route Handler.
- The mock API is deliberately small and not a scalability benchmark, and it does not simulate Medusa, Payload, authentication, customer pricing, or the intended product data schema. The logical product versus variant and per-storefront offer separation is illustrative only.
- In production, ingest PIM changes through durable, idempotent jobs; validate product/variant identity, use bulk indexing and retry/dead-letter handling. Search could use one document per logical product with nested variants and subsidiary eligibility, or per-subsidiary projections if isolation and query performance justify it. Benchmark index size, facet accuracy and update cost. Exact catalogue number lookup should use keyword fields, with text search for names and attributes. Use bounded pagination or cursor/search_after for deep results.
- Commerce remains authoritative for prices and stock; index only suitable discovery data. Batch-fetch current offers for displayed results where necessary. Never share subsidiary-specific cache entries across tenants. Personalized prices should not be publicly cached.
- Production product pages could be generated on demand and revalidated on changes; avoid prebuilding 15 million SKUs. Use canonical URLs, segmented sitemaps, structured data and controlled indexing of filtered URLs. Search results are dynamic. Define stale-data and upstream failure policies before launch.
- Deliberately omitted: actual PIM, Elasticsearch, Medusa, Payload, checkout, authentication, live inventory, infrastructure and load testing. No claim that the mock implementation scales to 15 million SKUs.

## API mock deployment note

No extra service is needed on Vercel: both endpoints deploy with Next.js. Server-rendered pages call the mock API over HTTP. If the deployment is protected by Vercel Authentication or a proxy that blocks server-to-server calls, use a public demo deployment or configure `MOCK_API_ORIGIN` to a reachable origin. This self-HTTP approach is intentional for demonstrating the mock contract; a production Next.js frontend would normally call the **external** product API directly (or use a shared server-side data layer) rather than request its own Route Handler.

## Tests

`npm test` checks SKU grouping, subsidiary isolation, pricing, filters, pagination and empty results. Browser and production build checks should also be run before submission.
