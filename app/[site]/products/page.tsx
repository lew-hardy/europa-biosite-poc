import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isSite, money } from '../../../lib/catalog';
import { getCategoryContent } from '../../../lib/content-api';
import { listProducts } from '../../../lib/product-api';

type Query = Record<string, string | string[] | undefined>;

function first(value: Query[string]): string {
  return typeof value === 'string' ? value : '';
}

export default async function Listing({
  params,
  searchParams,
}: {
  params: Promise<{ site: string }>;
  searchParams: Promise<Query>;
}) {
  const { site } = await params;
  if (!isSite(site)) notFound();

  const query = await searchParams;
  const q = first(query.q);
  const category = first(query.category);
  const attribute = first(query.attribute);
  const page = Number(first(query.page) || 1);
  const base = `/${site}/products`;

  // Product discovery and editorial content come from different adapters.
  const [result, editorial] = await Promise.all([
    listProducts(site, { q, category, attribute, page }),
    category ? getCategoryContent(site, category) : Promise.resolve(undefined),
  ]);

  const pageHref = (nextPage: number) =>
    `${base}?${new URLSearchParams({
      q,
      category,
      attribute,
      page: String(nextPage),
    })}`;

  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
        Research catalogue
      </p>
      <h1 className="mt-2 text-4xl font-bold">Find research products</h1>
      <p className="mt-3 text-slate-600">
        Search by product name, catalogue number or technical attribute.
      </p>

      {editorial && (
        <aside className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-5">
          <h2 className="text-xl font-bold">{editorial.title}</h2>
          <p className="mt-2 text-slate-700">{editorial.description}</p>
        </aside>
      )}

      <form
        action={base}
        className="mt-7 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-4"
      >
        <label className="md:col-span-2 text-sm font-semibold">
          Search
          <input
            name="q"
            defaultValue={q}
            placeholder="e.g. BIO-1000-1 or Rabbit"
            className="mt-2 w-full rounded border border-slate-300 p-3 font-normal"
          />
        </label>
        <label className="text-sm font-semibold">
          Category
          <select
            name="category"
            defaultValue={category}
            className="mt-2 w-full rounded border border-slate-300 p-3 font-normal"
          >
            <option value="">All categories</option>
            {category && !result.categories.some(([name]) => name === category) && (
              <option value={category}>{category} (0)</option>
            )}
            {result.categories.map(([name, count]) => (
              <option key={name} value={name}>{name} ({count})</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Technical attribute
          <select
            name="attribute"
            defaultValue={attribute}
            className="mt-2 w-full rounded border border-slate-300 p-3 font-normal"
          >
            <option value="">All attributes</option>
            {attribute && !result.attributes.some(([name]) => name === attribute) && (
              <option value={attribute}>{attribute} (0)</option>
            )}
            {result.attributes.map(([name, count]) => (
              <option key={name} value={name}>{name} ({count})</option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-4 md:col-span-4">
          <button className="rounded bg-teal-700 px-6 py-3 font-semibold text-white">
            Search products
          </button>
          <Link href={base} className="text-sm underline">Clear filters</Link>
        </div>
      </form>

      <p className="my-6 font-semibold">{result.total} logical products found</p>

      <div className="grid gap-4 sm:grid-cols-2">
        {result.items.map((product) => (
          <article
            key={product.id}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <p className="text-xs font-semibold uppercase text-teal-700">
              {product.category}
            </p>
            <h2 className="mt-2 text-xl font-bold">
              <Link className="hover:underline" href={`${base}/${product.id}`}>
                {product.name}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {product.attribute} · {product.variants.length} variants
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {product.variants.map((variant) => variant.sku).join(' · ')}
            </p>
            <div className="mt-5 flex items-center justify-between gap-2">
              <span className="font-semibold">
                From {money(Math.min(
                  ...product.variants.map((variant) => variant.offers[site]!.price),
                ))}
              </span>
              <Link
                className="rounded border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800"
                href={`${base}/${product.id}`}
              >
                View product
              </Link>
            </div>
          </article>
        ))}
      </div>

      {!result.total && (
        <p className="rounded bg-white p-6">
          No matching products. Try clearing filters or searching a different catalogue number.
        </p>
      )}

      {result.pages > 1 && (
        <nav aria-label="Pagination" className="mt-7 flex items-center gap-4">
          {result.page > 1 && (
            <Link className="underline" href={pageHref(result.page - 1)}>Previous</Link>
          )}
          <span>Page {result.page} of {result.pages}</span>
          {result.page < result.pages && (
            <Link className="underline" href={pageHref(result.page + 1)}>Next</Link>
          )}
        </nav>
      )}
    </>
  );
}
