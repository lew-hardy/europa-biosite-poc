import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { catalogue, getProduct } from '../lib/catalog.ts';
import {
  findMatchingVariant,
  initialVariant,
  variantBySku,
  optionGroups,
  productImages,
  variantOptions,
} from '../lib/product-options.ts';
import { previewMockCart, MockCommerceError } from '../lib/mock-medusa.ts';

const demonstration = getProduct('alpha', 'anti-cd19-demo-antibody');

test('a six-combination product offers two independent selector dimensions', () => {
  assert.ok(demonstration);
  assert.equal(demonstration.variants.length, 6);
  assert.deepEqual(optionGroups(demonstration.variants), [
    { name: 'Conjugation', values: ['Unconjugated', 'FITC', 'PE'] },
    { name: 'Pack size', values: ['50 µg', '100 µg'] },
  ]);
  const chosen = findMatchingVariant(demonstration.variants, {
    Conjugation: 'FITC',
    'Pack size': '100 µg',
  });
  assert.equal(chosen?.sku, 'BIO-1020-F100');
  assert.equal(chosen?.offers.alpha.stock, 0);
  assert.equal(findMatchingVariant(demonstration.variants, {
    Conjugation: 'APC', 'Pack size': '100 µg',
  }), undefined);
});

test('stock and prices depend on both selected variant and storefront', () => {
  const alpha = getProduct('alpha', 'anti-cd19-demo-antibody');
  const beta = getProduct('beta', 'anti-cd19-demo-antibody');
  assert.equal(alpha.variants.length, beta.variants.length);
  const selected = { Conjugation: 'PE', 'Pack size': '100 µg' };
  assert.equal(findMatchingVariant(alpha.variants, selected).offers.alpha.price, 152);
  assert.equal(findMatchingVariant(beta.variants, selected).offers.beta.price, 189.08);
  assert.equal(initialVariant(alpha.variants, 'alpha').sku, 'BIO-1020-U50');
  assert.equal(alpha.variants[0].offers.beta, undefined);
});

test('simple legacy variants remain selectable by pack size', () => {
  const product = getProduct('alpha', 'anti-cd3-antibody');
  assert.deepEqual(optionGroups(product.variants), [
    { name: 'Pack size', values: ['Small', 'Large'] },
  ]);
  assert.deepEqual(variantOptions(product.variants[0]), { 'Pack size': 'Small' });
  assert.equal(initialVariant(product.variants, 'alpha').sku, 'BIO-1000-2');
});

test('product images resolve to local illustrative assets', () => {
  assert.equal(productImages(demonstration).length, 3);
  for (const product of catalogue('alpha')) {
    const paths = productImages(product);
    assert.ok(paths.length);
    assert.ok(paths.every((path) => /^\/mock-products\/[a-z0-9-]+\.svg$/.test(path)));
    for (const path of paths) assert.ok(existsSync(new URL('../public' + path, import.meta.url)), path);
  }
});

test('cart validates the chosen multi-option SKU against stock and price', () => {
  const cart = previewMockCart({
    site: 'alpha',
    items: [{ product_id: demonstration.id, variant_sku: 'BIO-1020-F50', quantity: 2, price: 0 }],
  });
  assert.equal(cart.items[0].variant_title, 'FITC · 50 µg');
  assert.equal(cart.items[0].unit_price, 92);
  assert.equal(cart.items[0].subtotal, 184);
  assert.throws(() => previewMockCart({
    site: 'alpha',
    items: [{ product_id: demonstration.id, variant_sku: 'BIO-1020-F100', quantity: 1 }],
  }), (error) => error instanceof MockCommerceError && error.status === 409);
});

 test('exact catalogue number selects the matching variant even when out of stock', () => {
  const product = getProduct('alpha', 'anti-cd19-demo-antibody');
  const selected = initialVariant(product.variants, 'alpha', ' bio-1020-f100 ');
  assert.equal(selected.sku, 'BIO-1020-F100');
  assert.equal(selected.offers.alpha.stock, 0);
  assert.equal(variantBySku(product.variants, 'alpha', 'unknown'), undefined);
  assert.equal(variantBySku(product.variants, 'beta', selected.sku), undefined);
  assert.equal(initialVariant(product.variants, 'alpha', 'unknown').sku, initialVariant(product.variants, 'alpha').sku);
});
