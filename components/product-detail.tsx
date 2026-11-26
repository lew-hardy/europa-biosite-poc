'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { Product, Site } from '../lib/catalog';
import { money } from '../lib/catalog';
import {
  findMatchingVariant,
  initialVariant,
  optionGroups,
  productImages,
  variantOptions,
} from '../lib/product-options';
import AddToCartButton from './add-to-cart-button';

export default function ProductDetail({ product, site }: { product: Product; site: Site }) {
  const images = productImages(product);
  const groups = optionGroups(product.variants);
  const [activeImage, setActiveImage] = useState(0);
  const [selection, setSelection] = useState<Record<string, string>>(
    () => variantOptions(initialVariant(product.variants, site) ?? product.variants[0]),
  );
  const selectedVariant = findMatchingVariant(product.variants, selection);
  const offer = selectedVariant?.offers[site];
  const inStock = (offer?.stock ?? 0) > 0;

  return (
    <article className="mt-6 grid items-start gap-7 xl:grid-cols-[minmax(0,1.15fr)_minmax(380px,0.85fr)]">
      <section aria-label="Product image gallery" className="min-w-0">
        <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          <Image
            src={images[activeImage]}
            alt={product.name + ', synthetic product illustration ' + (activeImage + 1)}
            width={900}
            height={700}
            priority={activeImage === 0}
            unoptimized
            className="h-full w-full object-contain"
          />
          <span className="absolute bottom-4 left-4 rounded-md bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
            Illustrative artwork · not a product photograph
          </span>
        </div>
        {images.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-3" aria-label="Choose product illustration">
            {images.map((src, index) => (
              <button
                type="button"
                key={src}
                aria-label={'Show product illustration ' + (index + 1)}
                aria-pressed={activeImage === index}
                onClick={() => setActiveImage(index)}
                className={'h-24 w-28 overflow-hidden rounded-xl border-2 bg-white p-1 transition-colors ' +
                  (activeImage === index ? 'border-teal-700' : 'border-slate-200 hover:border-teal-400')}
              >
                <Image
                  src={src}
                  alt=""
                  width={140}
                  height={110}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
          {product.category}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          {product.name}
        </h1>
        <p className="mt-2 text-sm font-semibold text-slate-500">{product.supplier}</p>
        <p className="mt-5 leading-relaxed text-slate-600">{product.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
            Host / attribute: {product.attribute}
          </span>
          <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900">
            {product.variants.length} available combinations
          </span>
        </div>

        <div className="mt-8 space-y-6 border-t border-slate-200 pt-6">
          {groups.map((group) => (
            <fieldset key={group.name}>
              <legend className="text-sm font-bold text-slate-900">{group.name}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.values.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selection[group.name] === value}
                    onClick={() => setSelection((current) => ({ ...current, [group.name]: value }))}
                    className={'rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ' +
                      (selection[group.name] === value
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-teal-500 hover:bg-teal-50')}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
        </div>

        <section aria-live="polite" className="mt-8 rounded-xl bg-slate-50 p-5">
          {selectedVariant && offer ? (
            <>
              <p className="text-sm text-slate-500">Price, excluding VAT</p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950">{money(offer.price)}</p>
              <p className="mt-3 break-all font-mono text-xs text-slate-600">
                Catalogue number: {selectedVariant.sku}
              </p>
              <p className={'mt-3 text-sm font-bold ' +
                (inStock ? 'text-emerald-700' : 'text-amber-700')}>
                {inStock
                  ? '● In stock — ' + offer.stock + ' available (demo)'
                  : '○ Currently unavailable'}
              </p>
            </>
          ) : (
            <p className="font-semibold text-amber-800">
              This option combination is not available. Choose another combination.
            </p>
          )}
        </section>

        <div className="mt-5">
          {selectedVariant && offer ? (
            <AddToCartButton
              key={selectedVariant.sku}
              site={site}
              productId={product.id}
              sku={selectedVariant.sku}
              stock={offer.stock}
            />
          ) : (
            <button type="button" disabled
              className="cursor-not-allowed rounded-lg bg-slate-300 px-5 py-3 text-sm font-semibold text-slate-600">
              Combination unavailable
            </button>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Prices and stock are synthetic. Basket pricing and availability are checked again on the server.
          </p>
          <Link href={'/' + site + '/cart'} className="mt-4 inline-block text-sm font-semibold text-teal-800 underline">
            View demo basket
          </Link>
        </div>
      </div>
    </article>
  );
}
