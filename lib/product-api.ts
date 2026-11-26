import { cache } from 'react';
import { headers } from 'next/headers';
import type { Product, Site } from './catalog';

export type ProductSearchResults = ReturnType<typeof import('./catalog').search>;
export type ProductSearchOptions = {
  q?: string;
  category?: string;
  attribute?: string;
  page?: number;
};

// Server-side API client. All storefront pages use this boundary, not the mock catalogue.
async function apiOrigin(): Promise<string> {
  if (process.env.MOCK_API_ORIGIN) {
    return new URL(process.env.MOCK_API_ORIGIN).origin;
  }
  const requestHeaders = await headers();
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
  if (!host) throw new Error('Cannot determine the mock API host.');
  const forwarded = requestHeaders.get('x-forwarded-proto');
  const protocol = forwarded === 'http' || forwarded === 'https'
    ? forwarded
    : process.env.VERCEL ? 'https' : 'http';
  return `${protocol}://${host}`;
}

async function apiUrl(path: string, params: URLSearchParams): Promise<URL> {
  const url = new URL(path, await apiOrigin());
  url.search = params.toString();
  return url;
}

export async function listProducts(
  site: Site,
  options: ProductSearchOptions = {},
): Promise<ProductSearchResults> {
  const url = await apiUrl('/api/products', new URLSearchParams({
    site,
    q: options.q ?? '',
    category: options.category ?? '',
    attribute: options.attribute ?? '',
    page: String(options.page ?? 1),
  }));
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Product API returned ${response.status} while searching.`);
  return (await response.json()) as ProductSearchResults;
}

export const loadProduct = cache(async (site: Site, id: string): Promise<Product | undefined> => {
  const url = await apiUrl(`/api/products/${encodeURIComponent(id)}`, new URLSearchParams({ site }));
  const response = await fetch(url, { cache: 'no-store' });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`Product API returned ${response.status} for ${id}.`);
  return (await response.json()) as Product;
});
