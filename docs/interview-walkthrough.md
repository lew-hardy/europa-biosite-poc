# Interview walkthrough: the composable storefront

**Goal:** demonstrate how one Next.js frontend could serve multiple scientific brands while keeping product data, search, editorial content and commerce separate. **All products, brands, prices, suppliers and transactions in this demo are fictional.**

## Explain it in one minute

> "This is a Next.js storefront built around four independently replaceable integrations. A central product API is the source of product details and site-specific offers. An Elasticsearch-style search service returns product IDs and facet counts, and the product adapter retrieves the detailed records. Payload supplies homepage and category editorial content, while a Medusa-inspired service recalculates baskets, availability and example checkout totals. For this interview demo the services are small JSON-backed simulations in one deployment. I kept the integration boundaries clear so each can later be mapped to the actual API."

## What to show

1. Open `/alpha/products`. Select category, supplier, price and availability filters. Explain that **Elasticsearch returns search hits and facet counts**, not the authoritative product prices.
2. Open a product and compare the same SKU on `/alpha` and `/beta`. Explain the **central product record / site-specific offer** distinction.
3. Open `/alpha`. Highlight that homepage text comes from the **separate CMS fixture**, not the product catalogue.
4. Add an in-stock variant to `/alpha/cart`. Change its quantity and simulate checkout. Explain **server-side price and stock revalidation**, browser-local cart selections and why no real payment or order exists.
5. If asked for JSON, show `/api/cms/pages?site=alpha`, `/api/search?site=alpha&q=antibody` and the commerce example in the README.

## The four mocks and their real replacements

| Concern | What exists today | What would change in production |
| --- | --- | --- |
| Product API | `data/mock-products.json` with logical products, SKUs and site-specific offers | Map the **actual central product API** in `lib/product-api.ts`; add authentication, batch fetching and availability/pricing contracts |
| Elasticsearch | In-memory search returning IDs, scores and category/supplier facets | Configure a **real index, mappings, ingestion, bulk updates and measured query performance**; preserve the search adapter boundary |
| Payload CMS | Read-only fixture documents and a Payload-style `docs` / pagination envelope | Replace the CMS adapter with **Payload's collections REST API or Local API**; configure collections, access controls, rich text and any publishing workflow |
| Medusa | Stateless basket calculation with Medusa-like field names and an ephemeral `type: "order"` completion result | Use the **real Medusa V2 Store API or JS SDK**; create a persisted cart, map SKU to real `variant_id`, set region/shipping/payment, and complete checkout securely |

## Why a few fields now look familiar

**Payload:** The mock pages and categories contain `id`, `createdAt`, `updatedAt` and editable content fields. The read endpoints wrap docs with `totalDocs`, `limit`, `page`, `pagingCounter`, `hasPrevPage`, `hasNextPage`, `prevPage` and `nextPage`. Real collections determine the actual document fields; real pagination is dynamic. Reference: [Payload pagination](https://payloadcms.com/docs/queries/pagination).

**Medusa:** The basket includes `variant_id`, `quantity`, `unit_price`, `item_subtotal`, `item_total`, `shipping_total`, `tax_total` and `total`. A simulated checkout returns `type: "order"` and an `order` object. The `variant_demo_...` IDs are **illustrative**, not real Medusa IDs. Our `/api/commerce/carts/preview` and `/api/commerce/orders` endpoints are **custom demo APIs**: they are not drop-in Store API replacements. References: [Medusa line items](https://docs.medusajs.com/resources/storefront-development/cart/manage-items) and [cart completion](https://docs.medusajs.com/resources/storefront-development/checkout/complete-cart).

## Questions to expect

**Why not install all four real services?** The task is to demonstrate boundaries and storefront behaviour, not a production infrastructure rollout. A small mock keeps the POC reviewable; integrating real services would be separate work.

**Will this handle 15 million products?** No performance claim is made. The 12-record fixture shows the *user experience and contracts*, not scaling. At that size, I'd plan indexed facet fields, bulk incremental updates, pagination strategy, caching scoped by storefront, and real query/load testing.

**Can we replace a mock without changing the UI?** That's the goal of the adapters, but the real APIs will have different contracts. We'd implement the translation, test it and handle authentication and failures. It is **not** a plug-and-play swap.

**Is checkout real?** No. Browser localStorage only stores demo selections. The server validates each selected SKU and recalculates totals on request. No credentials, customer information, payment authorisation, stock reservation or saved order is involved.

**Why is the model split into logical products and variants?** Search and category browsing benefit from one result per logical product, while variants and per-storefront offers carry purchasable SKUs, prices and stock. The real data model should be validated against the actual PIM and commerce contracts.

**Are the Payload and Medusa JSON files exact API replicas?** No. They're synthetic fixtures and selected API-shaped responses designed to make the architecture understandable. For production, inspect the installed versions and actual collection/product schemas before implementing adapters.
