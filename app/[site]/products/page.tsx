import { Suspense } from 'react';
import { ProductListingSkeleton } from '../../../components/loading-skeletons';
import type { Site } from '../../../lib/catalog';
import ProductImage from '../../../components/product-image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isSite, money, currencySymbol, parseSearchExtras, startingPrice } from '../../../lib/catalog';
import { getCategoryContent } from '../../../lib/content-api';
import { listProducts } from '../../../lib/product-api';
import { productImages, variantBySku } from '../../../lib/product-options';

type Query = Record<string, string | string[] | undefined>;

function first(value: Query[string]): string {
  return typeof value === 'string' ? value : '';
}

function FilterChoices({
  name,
  title,
  current,
  choices,
  allLabel,
  filterHref,
}: {
  name: 'category' | 'attribute' | 'supplier';
  title: string;
  current: string;
  choices: [string, number][];
  allLabel: string;
  filterHref: (name: string, value: string) => string;
}) {
  const options = current && !choices.some(([label]) => label === current)
    ? [...choices, [current, 0] as [string, number]]
    : choices;

  return (
    <fieldset className="border-t border-slate-200 py-5">
      <legend className="sr-only">{title}</legend>
      <h3 className="mb-3 font-bold text-slate-900">{title}</h3>
      <div className="space-y-3">
        <Link href={filterHref(name, '')} aria-current={!current ? 'true' : undefined}
          className="flex cursor-pointer items-center gap-3 text-sm">
          <span aria-hidden="true" className={'h-4 w-4 shrink-0 rounded-full border ' + (!current ? 'border-[5px] border-teal-700' : 'border-slate-400')} />
          <span>All {allLabel}</span>
        </Link>
        {options.map(([label, count]) => (
          <Link key={label} href={filterHref(name, label)} aria-current={current === label ? 'true' : undefined}
            className="flex cursor-pointer items-center gap-3 text-sm">
            <span aria-hidden="true" className={'h-4 w-4 shrink-0 rounded-full border ' + (current === label ? 'border-[5px] border-teal-700' : 'border-slate-400')} />
            <span className="min-w-0 flex-1 text-slate-700">{label}</span>
            <span className="tabular-nums text-slate-400">{count}</span>
          </Link>
        ))}
      </div>
    </fieldset>
  );
}

const sortNames: Record<string, string> = {
  relevance: 'Relevance',
  name: 'Name: A to Z',
  'price-low': 'Price: low to high',
  'price-high': 'Price: high to low',
};

export const dynamic = 'force-dynamic';

export default async function Listing({
  params,
  searchParams,
}: {
  params: Promise<{ site: string }>;
  searchParams: Promise<Query>;
}) {
  const { site } = await params;
  if (!isSite(site)) notFound();

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 flex gap-2 text-sm text-slate-500">
        <Link href={'/' + site} className="hover:text-teal-800 hover:underline">Home</Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-slate-700">All products</span>
      </nav>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
            Product discovery
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">
            Research products
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Find reagents, antibodies and laboratory essentials. Use the filters to narrow
            the sample catalogue by category, supplier, technical property, price and availability.
          </p>
        </div>
        <div className="rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800">
          Synthetic catalogue demo
        </div>
      </div>

      <Suspense key={JSON.stringify(await searchParams)} fallback={<ProductListingSkeleton />}>
        <CatalogueResults site={site} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CatalogueResults({ site, searchParams }: { site: Site; searchParams: Promise<Query> }) {
  const query = await searchParams;
  const filters = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === 'string') filters.set(key, value);
  }

  const q = first(query.q);
  const category = first(query.category);
  const attribute = first(query.attribute);
  const page = Number(first(query.page) || '1');
  const extras = parseSearchExtras(filters);
  const supplier = extras.supplier ?? '';
  const sort = extras.sort ?? 'relevance';
  const base = '/' + site + '/products';

  // Search facets and editorial copy originate from separate data adapters.
  const [result, editorial] = await Promise.all([
    listProducts(site, { q, category, attribute, page, ...extras }),
    category ? getCategoryContent(site, category) : Promise.resolve(undefined),
  ]);

  const filterHref = (name: string, value: string) => {
    const params = new URLSearchParams(filters);
    params.delete('page');
    if (value) params.set(name, value); else params.delete(name);
    return base + '?' + params.toString();
  };
  const pageHref = (nextPage: number) => {
    const params = new URLSearchParams(filters);
    params.set('page', String(nextPage));
    return base + '?' + params.toString();
  };
  const start = result.total ? (result.page - 1) * result.pageSize + 1 : 0;
  const end = Math.min(result.page * result.pageSize, result.total);
  // Keep pagination bounded even when a real index returns millions of pages.
  const pageCount = Math.min(5, result.pages);
  const firstPage = Math.max(1, Math.min(result.page - 2, result.pages - pageCount + 1));
  const pageNumbers = Array.from({ length: pageCount }, (_, index) => firstPage + index);
  const activeFilters = [
    category,
    supplier,
    attribute,
    extras.inStockOnly ? 'In stock' : '',
    extras.minPrice !== undefined ? 'From ' + money(extras.minPrice, site) : '',
    extras.maxPrice !== undefined ? 'Up to ' + money(extras.maxPrice, site) : '',
  ].filter(Boolean);

  return (
    <>
      {editorial && (
        <aside className="mb-7 rounded-2xl border border-teal-100 bg-teal-50 p-5">
          <h2 className="text-xl font-bold text-slate-900">{editorial.title}</h2>
          <p className="mt-2 text-sm text-slate-700">{editorial.description}</p>
        </aside>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[265px_minmax(0,1fr)] 2xl:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <details open className="group">
            <summary className="cursor-pointer list-none border-b border-slate-200 px-5 py-4 text-lg font-bold text-slate-950">
              Filters <span aria-hidden="true" className="float-right text-teal-700">⌄</span>
            </summary>
            <form action={base} className="px-5 pb-5">
              <input type="hidden" name="sort" value={sort} />
              <input type="hidden" name="q" value={q} />
              <input type="hidden" name="category" value={category} />
              <input type="hidden" name="supplier" value={supplier} />
              <input type="hidden" name="attribute" value={attribute} />
              <FilterChoices name="category" title="Category" current={category}
                choices={result.categories} allLabel="categories" filterHref={filterHref} />
              <FilterChoices name="supplier" title="Supplier" current={supplier}
                choices={result.suppliers} allLabel="suppliers" filterHref={filterHref} />
              <FilterChoices name="attribute" title="Technical attribute" current={attribute}
                choices={result.attributes} allLabel="attributes" filterHref={filterHref} />

              <fieldset className="border-t border-slate-200 py-5">
                <legend className="mb-3 font-bold text-slate-900">Availability</legend>
                <input type="hidden" name="stock" value={extras.inStockOnly ? 'in' : ''} />
                <Link href={filterHref('stock', extras.inStockOnly ? '' : 'in')}
                  aria-current={extras.inStockOnly ? 'true' : undefined}
                  className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                  <span aria-hidden="true" className={'flex h-4 w-4 items-center justify-center rounded border ' + (extras.inStockOnly ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-400')}>{extras.inStockOnly ? '✓' : ''}</span>
                  In-stock products only
                </Link>
              </fieldset>

              <fieldset className="border-t border-slate-200 py-5">
                <legend className="mb-3 font-bold text-slate-900">Starting price (excl. VAT)</legend>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-medium text-slate-600">
                    Minimum {currencySymbol(site)}
                    <input type="number" name="minPrice" min="0" step="0.01"
                      defaultValue={extras.minPrice ?? ''} placeholder={String(result.priceRange?.min ?? 0)}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm" />
                  </label>
                  <label className="text-xs font-medium text-slate-600">
                    Maximum {currencySymbol(site)}
                    <input type="number" name="maxPrice" min="0" step="0.01"
                      defaultValue={extras.maxPrice ?? ''} placeholder={result.priceRange?.max == null ? "Any" : String(result.priceRange.max)}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm" />
                  </label>
                </div>
              </fieldset>
              <button type="submit"
                className="w-full rounded-lg bg-teal-700 px-4 py-3 text-sm font-bold text-white hover:bg-teal-800">
                Apply price range
              </button>
              <Link href={base} className="mt-4 block text-center text-sm font-semibold text-teal-800 underline">
                Clear all filters
              </Link>
            </form>
          </details>
        </aside>

        <section aria-label="Product results" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4">
            <div>
              <p className="font-bold text-slate-900">
                {result.total} {result.total === 1 ? 'product' : 'products'} found
              </p>
              <p className="text-xs text-slate-500">
                Showing {start}–{end} · Small example dataset, not a scale benchmark
              </p>
            </div>
            <form action={base} className="flex flex-wrap items-center gap-2">
              {q && <input type="hidden" name="q" value={q} />}
              {category && <input type="hidden" name="category" value={category} />}
              {supplier && <input type="hidden" name="supplier" value={supplier} />}
              {attribute && <input type="hidden" name="attribute" value={attribute} />}
              {extras.inStockOnly && <input type="hidden" name="stock" value="in" />}
              {extras.minPrice !== undefined && <input type="hidden" name="minPrice" value={extras.minPrice} />}
              {extras.maxPrice !== undefined && <input type="hidden" name="maxPrice" value={extras.maxPrice} />}
              <label htmlFor="catalogue-sort" className="text-sm text-slate-600">Sort by</label>
              <div className="relative">
                <select id="catalogue-sort" name="sort" defaultValue={sort}
                  className="cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-9 text-sm">
                  {Object.entries(sortNames).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                  strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-700">
                  <path d="m6 8 4 4 4-4" />
                </svg>
              </div>
              <button type="submit"
                className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">
                Sort
              </button>
            </form>
          </div>

          {activeFilters.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Active filters:</span>
              {activeFilters.map((label) => (
                <span key={label} className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 font-medium text-teal-900">
                  {label}
                </span>
              ))}
              <Link className="ml-1 font-semibold text-teal-800 underline" href={base}>Clear all</Link>
            </div>
          )}

          {result.total === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <p className="text-4xl" aria-hidden="true">⌕</p>
              <h2 className="mt-3 text-xl font-bold">No matching products</h2>
              <p className="mt-2 text-slate-600">Try broadening the price range or clearing a filter.</p>
              <Link href={base} className="mt-5 inline-block rounded bg-teal-700 px-5 py-3 text-sm font-semibold text-white">
                View all products
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 min-[1900px]:grid-cols-5">
              {result.items.map((product) => {
                const price = startingPrice(site, product);
                const inStock = product.variants.some((variant) => variant.offers[site]!.stock > 0);
                const matchedVariant = variantBySku(product.variants, site, q);
                const href = base + '/' + product.id + (matchedVariant ? '?sku=' + encodeURIComponent(matchedVariant.sku) : '');
                return (
                  <article key={product.id}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                    <Link href={href}
                      className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-teal-50"
                      aria-label={'View ' + product.name}>
                      <ProductImage src={productImages(product)[0]} alt={product.name + ' — synthetic illustration'} sizes="(min-width: 1536px) 25vw, (min-width: 640px) 50vw, 100vw" />
                      <span className="absolute bottom-3 left-3 rounded-md bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Illustrative artwork
                      </span>
                    </Link>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                        {product.category}
                      </p>
                      <h2 className="mt-2 text-lg font-bold leading-snug text-slate-900 group-hover:text-teal-800">
                        <Link href={href}>{product.name}</Link>
                      </h2>
                      <p className="mt-2 text-xs text-slate-500">{product.supplier}</p>
                      <p className="mt-3 text-sm text-slate-600">
                        {product.attribute} · {product.variants.length} variants
                      </p>
                      <p className="mt-2 font-mono text-xs text-slate-500">
                        Ref: {matchedVariant?.sku ?? product.variants[0]?.sku}
                      </p>
                      <div className="mt-auto pt-5">
                        <p className={'mb-2 text-xs font-bold ' + (inStock ? 'text-emerald-700' : 'text-amber-700')}>
                          {inStock ? '● Available to order' : '○ Currently out of stock'}
                        </p>
                        <div className="flex flex-wrap items-end justify-between gap-2">
                          <div>
                            <p className="text-xs text-slate-500">From, excl. VAT</p>
                            <p className="text-xl font-extrabold tracking-tight text-slate-950">{money(price, site)}</p>
                          </div>
                          <Link href={href}
                            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800">
                            View options
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {result.pages > 1 && (
            <nav aria-label="Catalogue pagination" className="mt-7 flex flex-wrap items-center justify-center gap-2">
              {result.page > 1 && (
                <Link className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-teal-700"
                  href={pageHref(result.page - 1)}>Previous</Link>
              )}
              {pageNumbers.map((number) => (
                <Link key={number} href={pageHref(number)} aria-current={number === result.page ? 'page' : undefined}
                  className={'rounded-lg border px-4 py-2 text-sm font-semibold ' + (
                    number === result.page
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-teal-700'
                  )}>
                  {number}
                </Link>
              ))}
              {result.page < result.pages && (
                <Link className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-teal-700"
                  href={pageHref(result.page + 1)}>Next</Link>
              )}
            </nav>
          )}
          <p className="mt-6 text-center text-xs text-slate-500">
            Filters and supplier names are mocked. Production would run faceted queries against a real search index.
          </p>
        </section>
      </div>
    </>
  );
}
