'use client';

import Link from 'next/link';
import { CartSkeleton } from './loading-skeletons';
import { useEffect, useState } from 'react';
import { money } from '../lib/catalog';
import type { Site } from '../lib/catalog';
import { readBrowserCart, saveBrowserCart } from '../lib/browser-cart';
import { previewCart, simulateOrder } from '../lib/commerce-client';
import type { DemoOrder } from '../lib/commerce-client';
import type { CartSelection, MockCart } from '../lib/mock-medusa';

export default function DemoCart({ site }: { site: Site }) {
  const [items, setItems] = useState<CartSelection[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<MockCart | null>(null);
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setItems(readBrowserCart(site));
    setHydrated(true);
  }, [site]);

  useEffect(() => {
    if (!hydrated) return;
    saveBrowserCart(site, items);
    let cancelled = false;
    if (!items.length) {
      setCart(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    previewCart(site, items)
      .then((result) => { if (!cancelled) setCart(result.cart); })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setCart(null);
          setError(reason instanceof Error ? reason.message : 'Unable to preview basket.');
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [site, items, hydrated]);

  function updateQuantity(line: CartSelection, quantity: number) {
    setOrder(null);
    setItems((existing) => existing
      .map((entry) => entry.product_id === line.product_id && entry.variant_sku === line.variant_sku
        ? { ...entry, quantity } : entry)
      .filter((entry) => entry.quantity > 0));
  }

  async function checkout() {
    if (!cart || !items.length || processing || loading) return;
    setProcessing(true);
    setError('');
    try {
      const result = await simulateOrder(site, items);
      setOrder(result.order);
      setItems([]);
      saveBrowserCart(site, []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Demo checkout failed.');
    } finally {
      setProcessing(false);
    }
  }

  if (!hydrated) return <CartSkeleton />;

  if (order) return (
    <section className="mt-6 rounded-xl border border-teal-200 bg-white p-7">
      <h2 className="text-2xl font-bold">Demo checkout completed</h2>
      <p className="mt-3 text-slate-700">
        This is a simulated response only. No order was saved and no payment was taken.
      </p>
      <p className="mt-4 break-all font-mono text-sm">{order.id}</p>
      <p className="mt-2 font-bold">Illustrative total: {money(order.cart.total, site)}</p>
      <Link href={'/' + site + '/products'} className="mt-6 inline-block text-teal-800 underline">
        Continue browsing
      </Link>
    </section>
  );

  return (
    <section className="mt-6">
      <p className="mb-5 text-sm text-slate-600">
        Basket selections are saved only in this browser. Prices, VAT and delivery are
        illustrative; the server validates each SKU against its storefront offers.
      </p>
      {!items.length && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          Your demo basket is empty. <Link className="text-teal-800 underline" href={'/' + site + '/products'}>
            Browse products
          </Link>
        </div>
      )}
      {loading && <CartSkeleton />}
      {error && <p role="alert" className="my-4 rounded border border-red-200 bg-red-50 p-4 text-red-800">{error}</p>}
      {cart && !loading && (
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100"><tr>
                <th className="p-4">Product and variant</th>
                <th className="p-4">Unit price</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Line total</th>
              </tr></thead>
              <tbody>
                {cart.items.map((line) => (
                  <tr key={line.id} className="border-t border-slate-200">
                    <td className="p-4">
                      <Link href={'/' + site + '/products/' + line.product_id} className="font-semibold text-teal-800 underline">
                        {line.product_title}
                      </Link>
                      <span className="mt-1 block text-xs text-slate-500">
                        {line.variant_title} · {line.variant_sku}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(line, 0)}
                        className="mt-2 text-xs text-red-700 underline"
                      >Remove</button>
                    </td>
                    <td className="p-4">{money(line.unit_price, site)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={'Decrease quantity for ' + line.variant_sku}
                          onClick={() => updateQuantity(line, line.quantity - 1)}
                          className="rounded border px-2 py-1"
                        >−</button>
                        <span>{line.quantity}</span>
                        <button
                          type="button"
                          aria-label={'Increase quantity for ' + line.variant_sku}
                          disabled={line.quantity >= Math.min(line.available_stock, 25)}
                          onClick={() => updateQuantity(line, line.quantity + 1)}
                          className="rounded border px-2 py-1 disabled:opacity-40"
                        >+</button>
                      </div>
                    </td>
                    <td className="p-4 font-semibold">{money(line.subtotal, site)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold">Mock Medusa summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt>Subtotal, excl. VAT</dt><dd>{money(cart.subtotal, site)}</dd></div>
              <div className="flex justify-between gap-3"><dt>{cart.shipping_method}</dt><dd>{money(cart.shipping_total, site)}</dd></div>
              <div className="flex justify-between gap-3"><dt>VAT ({cart.tax_rate_percent}% demo)</dt><dd>{money(cart.tax_total, site)}</dd></div>
              <div className="flex justify-between gap-3 border-t pt-3 font-bold"><dt>Illustrative total</dt><dd>{money(cart.total, site)}</dd></div>
            </dl>
            <p className="mt-4 text-xs text-slate-500">Payment method: {cart.payment_method}</p>
            <button
              type="button"
              disabled={processing}
              onClick={checkout}
              className="mt-5 w-full rounded bg-teal-700 px-4 py-3 font-semibold text-white disabled:opacity-50"
            >
              {processing ? 'Simulating…' : 'Simulate checkout (no payment)'}
            </button>
            <p className="mt-3 text-xs text-slate-500">Creates a demo JSON response, not a real order.</p>
          </aside>
        </div>
      )}
      <Link href={'/' + site + '/products'} className="mt-6 inline-block text-sm text-teal-800 underline">
        Continue shopping
      </Link>
    </section>
  );
}
