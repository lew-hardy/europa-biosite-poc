import { cache } from 'react';
import {
  getProduct as getMockProduct,
  search as searchMockProducts,
} from './catalog';
import type { Product, SearchExtras, Site } from './catalog';
import { mockElasticsearchSearch } from './mock-elasticsearch';

export type ProductSearchResults = ReturnType<typeof searchMockProducts>;
export type ProductSearchOptions = SearchExtras & {
  q?: string;
  category?: string;
  attribute?: string;
  page?: number;
};

// Swappable server-side data adapter. Server Components do not fetch their own
// Route Handlers; the JSON routes are for external integration demonstration.
function upstreamEndpoint(path: string, params: URLSearchParams): URL | undefined {
  const base = process.env.UPSTREAM_PRODUCT_API_URL;
  if (!base) return undefined;
  const url = new URL(path, `${base.replace(/\/+$/, '')}/`);
  url.search = params.toString();
  return url;
}

export async function listProducts(
  site: Site,
  options: ProductSearchOptions = {},
): Promise<ProductSearchResults> {
  const { q = '', category = '', attribute = '', page = 1, ...extras } = options;
  const params = new URLSearchParams({
    site, q, category, attribute, page: String(page),
    supplier: extras.supplier ?? '',
    stock: extras.inStockOnly ? 'in' : '',
    minPrice: extras.minPrice === undefined ? '' : String(extras.minPrice),
    maxPrice: extras.maxPrice === undefined ? '' : String(extras.maxPrice),
    sort: extras.sort ?? 'relevance',
  });
  const url = upstreamEndpoint('products', params);

  if (!url) {
    const found = mockElasticsearchSearch(site, q, category, attribute, page, extras);
    const items = found.hits.hits
      .map((hit) => getMockProduct(site, hit._id))
      .filter((product): product is Product => product !== undefined);
    return {
      items,
      total: found.hits.total.value,
      pages: found.pagination.pages,
      page: found.pagination.page,
      pageSize: found.pagination.pageSize,
      priceRange: found.aggregations.starting_price_stats,
      categories: found.aggregations.categories.buckets.map(
        ({ key, doc_count }): [string, number] => [key, doc_count],
      ),
      attributes: found.aggregations.attributes.buckets.map(
        ({ key, doc_count }): [string, number] => [key, doc_count],
      ),
      suppliers: found.aggregations.suppliers.buckets.map(
        ({ key, doc_count }): [string, number] => [key, doc_count],
      ),
    };
  }

  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Product API returned ${response.status} while searching.`);
  return (await response.json()) as ProductSearchResults;
}

export const loadProduct = cache(async (site: Site, id: string): Promise<Product | undefined> => {
  const url = upstreamEndpoint(`products/${encodeURIComponent(id)}`, new URLSearchParams({ site }));
  if (!url) return getMockProduct(site, id);
  const response = await fetch(url, { cache: 'no-store' });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`Product API returned ${response.status} for ${id}.`);
  return (await response.json()) as Product;
});
