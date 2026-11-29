import mockProducts from '../data/mock-products.json' with { type: 'json' };

export const sites = { alpha: 'Cambridge Bioscience', beta: 'Nordic BioSite' } as const;
export type Site = keyof typeof sites;
export const siteCurrencies: Record<Site, 'GBP' | 'EUR'> = { alpha: 'GBP', beta: 'EUR' };
export const currencySymbol = (site: Site) => site === 'alpha' ? '£' : '€';
export function isSite(value: string): value is Site { return Object.hasOwn(sites, value); }
export type Offer = { price: number; stock: number };
// Simple products use `size`; products with multiple selectable dimensions can add `options`.
export type Variant = {
  sku: string;
  size: string;
  options?: Record<string, string>;
  offers: Partial<Record<Site, Offer>>;
};
export type Product = {
  id: string;
  name: string;
  category: string;
  attribute: string;
  supplier: string;
  description: string;
  images?: string[];
  variants: Variant[];
};
export type SortOption = 'relevance' | 'name' | 'price-low' | 'price-high';
export type SearchExtras = {
  supplier?: string;
  inStockOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOption;
};

// All supplier identities are synthetic and represent a few example facets,
// not the 450 real suppliers or the production 15-million-product index.
const products: Product[] = mockProducts as Product[];

export function catalogue(site: Site): Product[] {
  return products
    .map((product) => ({
      ...product,
      variants: product.variants
        .filter((variant) => variant.offers[site])
        .map((variant) => ({ ...variant, offers: { [site]: variant.offers[site] } })),
    }))
    .filter((product) => product.variants.length > 0);
}

export function getProduct(site: Site, id: string): Product | undefined {
  return catalogue(site).find((product) => product.id === id);
}

export function startingPrice(site: Site, product: Product): number {
  return Math.min(...product.variants.map((variant) => variant.offers[site]!.price));
}

export function parseSearchExtras(params: URLSearchParams): SearchExtras {
  const amount = (key: string): number | undefined => {
    const value = params.get(key);
    if (!value?.trim()) return undefined;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : undefined;
  };
  const sort = params.get('sort') ?? '';
  return {
    supplier: params.get('supplier') ?? '',
    inStockOnly: params.get('stock') === 'in',
    minPrice: amount('minPrice'),
    maxPrice: amount('maxPrice'),
    sort: sort === 'name' || sort === 'price-low' || sort === 'price-high' ? sort : 'relevance',
  };
}

export function search(
  site: Site,
  q: string,
  category: string,
  attribute: string,
  page: number,
  extras: SearchExtras = {},
) {
  const query = q.trim().toLowerCase();
  const minPrice = extras.minPrice;
  const maxPrice = extras.maxPrice;
  const supplier = extras.supplier ?? '';
  const inStockOnly = extras.inStockOnly ?? false;
  const sort = extras.sort ?? 'relevance';

  const matching = catalogue(site).filter((product) => {
    const fields = [
      product.name,
      product.category,
      product.attribute,
      product.supplier,
      ...product.variants.map((variant) => variant.sku),
    ];
    if (!fields.some((field) => field.toLowerCase().includes(query))) return false;
    if (inStockOnly && !product.variants.some((variant) => variant.offers[site]!.stock > 0)) {
      return false;
    }
    const price = startingPrice(site, product);
    return (minPrice === undefined || price >= minPrice)
      && (maxPrice === undefined || price <= maxPrice);
  });

  const facet = (items: Product[], key: 'category' | 'attribute' | 'supplier'): [string, number][] =>
    Object.entries(items.reduce<Record<string, number>>((counts, product) => {
      counts[product[key]] = (counts[product[key]] ?? 0) + 1;
      return counts;
    }, {})).sort(([a], [b]) => a.localeCompare(b));

  const filtered = matching
    .filter((product) =>
      (!category || product.category === category)
      && (!attribute || product.attribute === attribute)
      && (!supplier || product.supplier === supplier))
    .sort((a, b) => {
      if (sort === 'price-low') return startingPrice(site, a) - startingPrice(site, b) || a.name.localeCompare(b.name);
      if (sort === 'price-high') return startingPrice(site, b) - startingPrice(site, a) || a.name.localeCompare(b.name);
      if (sort === 'name') return a.name.localeCompare(b.name);
      const exact = (product: Product) =>
        Number(Boolean(query) && product.variants.some((variant) => variant.sku.toLowerCase() === query));
      return exact(b) - exact(a) || a.name.localeCompare(b.name);
    });

  const priceRange = filtered.reduce<{ min: number | null; max: number | null }>((range, product) => {
    const price = startingPrice(site, product);
    return { min: range.min === null ? price : Math.min(range.min, price), max: range.max === null ? price : Math.max(range.max, price) };
  }, { min: null, max: null });

  const pageSize = 8;
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(pages, Math.max(1, Number.isSafeInteger(page) ? page : 1));
  return {
    items: filtered.slice((current - 1) * pageSize, current * pageSize),
    total,
    pages,
    page: current,
    pageSize,
    priceRange,
    categories: facet(matching.filter((product) =>
      (!attribute || product.attribute === attribute) && (!supplier || product.supplier === supplier)), 'category'),
    attributes: facet(matching.filter((product) =>
      (!category || product.category === category) && (!supplier || product.supplier === supplier)), 'attribute'),
    suppliers: facet(matching.filter((product) =>
      (!category || product.category === category) && (!attribute || product.attribute === attribute)), 'supplier'),
  };
}

export const money = (value: number, site: Site = 'alpha') =>
  new Intl.NumberFormat(site === 'beta' ? 'en-IE' : 'en-GB', { style: 'currency', currency: siteCurrencies[site] }).format(value);
