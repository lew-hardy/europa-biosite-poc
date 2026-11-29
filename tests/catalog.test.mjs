import test from 'node:test';
import assert from 'node:assert/strict';
import { search, getProduct, catalogue, parseSearchExtras } from '../lib/catalog.ts';

test('SKU lookup groups variants', () => {
  const result = search('alpha', 'BIO-1000-1', '', '', 1);
  assert.equal(result.total, 1);
  assert.equal(result.items[0].variants.length, 2);
});

test('subsidiary offers are isolated', () => {
  assert.equal(getProduct('alpha', 'anti-cd3-antibody').variants[0].offers.beta, undefined);
  assert.notEqual(
    getProduct('alpha', 'anti-cd3-antibody').variants[0].offers.alpha.price,
    getProduct('beta', 'anti-cd3-antibody').variants[0].offers.beta.price,
  );
  assert.equal(getProduct('beta', 'anti-cd8-antibody'), undefined);
});

test('facets and pagination', () => {
  assert.equal(search('alpha', '', 'Antibodies', 'Rabbit', 1).total, catalogue('alpha').filter(p => p.category === 'Antibodies' && p.attribute === 'Rabbit').length);
  const a = search('alpha', '', '', '', 1);
  const b = search('alpha', '', '', '', 2);
  assert.equal(a.items.length, 8);
  assert.equal(a.pageSize, 8);
  assert.ok(b.items.every((product) => !a.items.some((previous) => previous.id === product.id)));
  assert.ok(a.suppliers.length >= 3);
});

test('supplier filters and facets count logical products', () => {
  const result = search('alpha', '', 'Antibodies', '', 1, { supplier: 'Northstar Bio' });
  assert.equal(result.total, catalogue('alpha').filter(p => p.category === 'Antibodies' && p.supplier === 'Northstar Bio').length);
  assert.ok(result.total > 1);
  assert.ok(result.items.every(p => p.supplier === 'Northstar Bio'));
  assert.ok(result.suppliers.some(([name]) => name === 'HelixLab Research'));
});

test('stock availability and price filters can be combined', () => {
  const result = search('alpha', '', '', '', 1, {
    inStockOnly: true, minPrice: 60, maxPrice: 100,
  });
  assert.ok(result.total > 0);
  for (const product of result.items) {
    const offers = product.variants.map((variant) => variant.offers.alpha);
    assert.ok(offers.some((offer) => offer.stock > 0));
    const price = Math.min(...offers.map((offer) => offer.price));
    assert.ok(price >= 60 && price <= 100);
  }
});

test('price sorting and fallback values', () => {
  const low = search('alpha', '', '', '', 1, { sort: 'price-low' });
  const high = search('alpha', '', '', '', 1, { sort: 'price-high' });
  assert.ok(low.items[0].variants.some((variant) => variant.offers.alpha.price <= 45));
  assert.ok(high.items[0].variants.some((variant) => variant.offers.alpha.price >= 125));
  assert.equal(search('alpha', 'not-a-product', '', '', 1).total, 0);
  assert.equal(search('alpha', '', '', '', NaN).page, 1);
  assert.ok(catalogue('alpha').length > 6);
});

test('invalid URL price and sorting options do not activate filters', () => {
  const extras = parseSearchExtras(new URLSearchParams('minPrice=-20&maxPrice=abc&sort=invalid&stock=in'));
  assert.equal(extras.minPrice, undefined);
  assert.equal(extras.maxPrice, undefined);
  assert.equal(extras.sort, 'relevance');
  assert.equal(extras.inStockOnly, true);
});

test('suppliers and prices are scoped to the chosen storefront', () => {
  assert.equal(search('beta', 'BIO-1003-1', '', '', 1).total, 0);
  assert.equal(search('alpha', 'BIO-1003-1', '', '', 1).total, 1);
});

test('expanded catalogue supports multiple pages and unique product and variant IDs', () => {
  for (const site of ['alpha', 'beta']) {
    const products = catalogue(site);
    assert.ok(products.length >= 40);
    assert.equal(new Set(products.map(p => p.id)).size, products.length);
    const skus = products.flatMap(p => p.variants.map(v => v.sku));
    assert.equal(new Set(skus).size, skus.length);
    assert.ok(search(site, '', '', '', 1).pages >= 5);
  }
});

test('price range reflects all matching products, not just the current page', () => {
  for (const site of ['alpha', 'beta']) {
    const products = catalogue(site).filter(p => p.category === 'Antibodies');
    const prices = products.map(p => Math.min(...p.variants.map(v => v.offers[site].price)));
    const expected = { min: Math.min(...prices), max: Math.max(...prices) };
    assert.deepEqual(search(site, '', 'Antibodies', '', 1).priceRange, expected);
    assert.deepEqual(search(site, '', 'Antibodies', '', 2).priceRange, expected);
    assert.deepEqual(search(site, 'not-a-product', '', '', 1).priceRange, { min: null, max: null });
  }
});
