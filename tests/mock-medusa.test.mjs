import test from 'node:test';
import assert from 'node:assert/strict';
import { previewMockCart, completeMockCart, MockCommerceError } from '../lib/mock-medusa.ts';

const item = (product_id, variant_sku, quantity = 1) => ({ product_id, variant_sku, quantity });

test('commerce totals come from the authoritative site-specific offers', () => {
  const alpha = previewMockCart({
    site: 'alpha',
    items: [item('anti-cd3-antibody', 'BIO-1000-2', 2)],
  });
  const beta = previewMockCart({
    site: 'beta',
    items: [item('anti-cd3-antibody', 'BIO-1000-2', 2)],
  });
  assert.equal(alpha.subtotal, 150);
  assert.equal(alpha.shipping_total, 0);
  assert.equal(alpha.tax_total, 30);
  assert.equal(alpha.total, 180);
  assert.equal(beta.subtotal, 190.24);
  assert.equal(beta.shipping_total, 12);
  assert.equal(beta.tax_total, 40.45);
  assert.equal(beta.total, 242.69);
});

test('shipping applies to small baskets, and empty cart has zero totals', () => {
  const cart = previewMockCart({
    site: 'alpha',
    items: [item('anti-cd4-antibody', 'BIO-1001-1')],
  });
  assert.equal(cart.subtotal, 53);
  assert.equal(cart.shipping_total, 7.5);
  assert.equal(cart.tax_total, 12.1);
  assert.equal(cart.total, 72.6);
  assert.equal(previewMockCart({ site: 'alpha', items: [] }).total, 0);
});

test('commerce rejects out-of-stock, cross-storefront, unknown and invalid selections', () => {
  assert.throws(() => previewMockCart({
    site: 'alpha', items: [item('anti-cd3-antibody', 'BIO-1000-1')],
  }), (error) => error instanceof MockCommerceError && error.status === 409);
  assert.throws(() => previewMockCart({
    site: 'beta', items: [item('anti-cd8-antibody', 'BIO-1003-1')],
  }), (error) => error instanceof MockCommerceError && error.status === 404);
  assert.throws(() => previewMockCart({
    site: 'alpha', items: [item('anti-cd4-antibody', 'BIO-1001-1', -1)],
  }), MockCommerceError);
  assert.throws(() => previewMockCart({
    site: 'alpha', items: [item('anti-cd4-antibody', 'BIO-1001-1', 14)],
  }), (error) => error instanceof MockCommerceError && error.status === 409);
  assert.throws(() => previewMockCart({
    site: 'alpha', items: [item('anti-cd4-antibody', 'BIO-1001-1'), item('anti-cd4-antibody', 'BIO-1001-1')],
  }), MockCommerceError);
});

test('client-supplied price and offers cannot override canonical commerce totals', () => {
  const cart = previewMockCart({
    site: 'alpha',
    items: [{ ...item('anti-cd4-antibody', 'BIO-1001-1'), price: 0, offers: { alpha: { price: 0 } } }],
  });
  assert.equal(cart.items[0].unit_price, 53);
});

test('cart response exposes Medusa-style variant IDs and item totals', () => {
  const cart = previewMockCart({
    site: 'alpha',
    items: [item('anti-cd4-antibody', 'BIO-1001-1', 2)],
  });
  assert.equal(cart.items[0].variant_id, 'variant_demo_bio_1001_1');
  assert.equal(cart.items[0].title, 'Anti-CD4 antibody');
  assert.equal(cart.items[0].variant_sku, 'BIO-1001-1');
  assert.equal(cart.item_subtotal, 106);
  assert.equal(cart.item_tax_total, 21.2);
  assert.equal(cart.item_total, 127.2);
  assert.equal(cart.shipping_subtotal, 7.5);
  assert.equal(cart.shipping_tax_total, 1.5);
  assert.equal(cart.tax_total, 22.7);
  assert.equal(cart.total, 136.2);
});

test('checkout returns a Medusa-style discriminated order result, but no persisted order', () => {
  const result = completeMockCart({
    site: 'alpha',
    items: [item('anti-cd3-antibody', 'BIO-1000-2', 2)],
  }, 'demo_order_test');
  assert.equal(result.type, 'order');
  assert.equal(result.simulated, true);
  assert.equal(result.order.id, 'demo_order_test');
  assert.equal(result.order.payment_status, 'not_charged');
  assert.equal(result.order.total, result.order.cart.total);
  assert.throws(() => completeMockCart({ site: 'alpha', items: [] }, 'empty'), MockCommerceError);
});
