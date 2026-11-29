import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ProductDetail from '../../../../components/product-detail';
import { isSite, sites } from '../../../../lib/catalog';
import { loadProduct } from '../../../../lib/product-api';

type Props = { params: Promise<{ site: string; id: string }>; searchParams: Promise<{ sku?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, id } = await params;
  if (!isSite(site)) return {};
  const product = await loadProduct(site, id);
  return product
    ? { title: product.name + ' | ' + sites[site], description: product.description }
    : {};
}

export default async function Detail({ params, searchParams }: Props) {
  const { site, id } = await params;
  if (!isSite(site)) notFound();
  const product = await loadProduct(site, id);
  if (!product) notFound();
  const { sku } = await searchParams;
  const initialSku = typeof sku === 'string' ? sku : undefined;

  return (
    <div className="mx-auto w-full max-w-7xl">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <Link className="font-semibold text-teal-800 hover:underline" href={'/' + site}>Home</Link>
        <span aria-hidden="true">/</span>
        <Link className="font-semibold text-teal-800 hover:underline" href={'/' + site + '/products'}>
          Products
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-slate-700">{product.name}</span>
      </nav>
      <ProductDetail key={product.id + ':' + (initialSku ?? '')} product={product} site={site} initialSku={initialSku} />
    </div>
  );
}
