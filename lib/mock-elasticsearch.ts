import { search as searchCatalogue } from './catalog.ts';
import type { SearchExtras, Site } from './catalog.ts';

// Elasticsearch-shaped response from a tiny in-memory synthetic catalogue.
// This is not an index or a load/performance simulation.
export function mockElasticsearchSearch(
  site: Site,
  q = '',
  category = '',
  attribute = '',
  page = 1,
  extras: SearchExtras = {},
) {
  const result = searchCatalogue(site, q, category, attribute, page, extras);
  const exactSku = q.trim().toLowerCase();
  const buckets = (entries: [string, number][]) =>
    ({ buckets: entries.map(([key, doc_count]) => ({ key, doc_count })) });

  return {
    simulated: true,
    hits: {
      total: { value: result.total, relation: 'eq' as const },
      hits: result.items.map((product) => ({
        _index: 'mock-products',
        _id: product.id,
        _score: exactSku && product.variants.some((variant) =>
          variant.sku.toLowerCase() === exactSku) ? 10 : 1,
        _source: {
          name: product.name,
          category: product.category,
          attribute: product.attribute,
          supplier: product.supplier,
          skus: product.variants.map((variant) => variant.sku),
        },
      })),
    },
    aggregations: {
      starting_price_stats: { min: result.priceRange.min, max: result.priceRange.max },
      categories: buckets(result.categories),
      attributes: buckets(result.attributes),
      suppliers: buckets(result.suppliers),
    },
    pagination: { page: result.page, pages: result.pages, pageSize: result.pageSize },
  };
}
