'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Site } from '../lib/catalog';
import { addBrowserItem } from '../lib/browser-cart';

type Props = { site: Site; productId: string; sku: string; stock: number };

export default function AddToCartButton({ site, productId, sku, stock }: Props) {
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  function add() {
    try {
      addBrowserItem(site, { product_id: productId, variant_sku: sku, quantity: 1 }, stock);
      setIsError(false);
      setMessage('Added to demo basket.');
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : 'Unable to update basket.');
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={stock < 1}
        onClick={add}
        className="rounded bg-teal-700 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {stock < 1 ? 'Unavailable' : 'Add to basket'}
      </button>
      <Link href={'/' + site + '/cart'} className="text-xs font-semibold text-teal-800 underline">
        Basket
      </Link>
      {message && (
        <span role="status" className={'text-xs ' + (isError ? 'text-red-700' : 'text-teal-800')}>
          {message}
        </span>
      )}
    </div>
  );
}
