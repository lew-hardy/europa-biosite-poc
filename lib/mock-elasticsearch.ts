import { search as searchCatalogue } from './catalog.ts';
import type { Site } from './catalog.ts';

// An Elasticsearch-style mock. It searches the synthetic catalogue in memory,
// so the JSON shape is realistic but indexing, performance and ranking are not.
export function mockElasticsearchSearch(
  site: Site,
  q = '',
  category = '',
  attribute = '',
  page = 1,
) {
  const result = searchCatalogue(site, q, category, attribute, page);
  const exactSku = q.trim().toLowerCase();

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
          skus: product.variants.map((variant) => variant.sku),
        },
      })),
    },
    aggregations: {
      categories: { buckets: result.categories.map(([key, doc_count]) => ({ key, doc_count })) },
      attributes: { buckets: result.attributes.map(([key, doc_count]) => ({ key, doc_count })) },
    },
    pagination: { page: result.page, pages: result.pages },
  };
}
