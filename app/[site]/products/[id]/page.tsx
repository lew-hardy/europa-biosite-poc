import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import AddToCartButton from '../../../../components/add-to-cart-button';
import { isSite, money, sites } from '../../../../lib/catalog';
import { loadProduct } from '../../../../lib/product-api';

type Props = { params: Promise<{ site: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, id } = await params;
  if (!isSite(site)) return {};
  const product = await loadProduct(site, id);
  return product
    ? { title: product.name + ' | ' + sites[site], description: product.description }
    : {};
}

export default async function Detail({ params }: Props) {
  const { site, id } = await params;
  if (!isSite(site)) notFound();
  const product = await loadProduct(site, id);
  if (!product) notFound();

  return (
    <>
      <Link href={'/' + site + '/products'} className="text-sm text-teal-800 underline">
        Back to catalogue
      </Link>
      <article className="mt-6 rounded-xl border border-slate-200 bg-white p-7">
        <p className="text-sm font-semibold text-teal-700">{product.category}</p>
        <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>
        <p className="mt-4 text-slate-600">{product.description}</p>
        <p className="mt-3">Technical attribute: {product.attribute}</p>
        <h2 className="mt-8 text-xl font-bold">Available variants</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                {['Catalogue number', 'Pack size', 'Price (excl. VAT)', 'Availability', 'Demo basket']
                  .map((heading) => <th key={heading} className="p-3">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {product.variants.map((variant) => {
                const offer = variant.offers[site]!;
                return (
                  <tr key={variant.sku} className="border-b border-slate-200">
                    <td className="p-3 font-mono">{variant.sku}</td>
                    <td className="p-3">{variant.size}</td>
                    <td className="p-3">{money(offer.price)}</td>
                    <td className="p-3">{offer.stock > 0 ? 'In stock' : 'Out of stock'}</td>
                    <td className="p-3">
                      <AddToCartButton
                        site={site}
                        productId={product.id}
                        sku={variant.sku}
                        stock={offer.stock}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}
