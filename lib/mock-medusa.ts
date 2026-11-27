import mockConfig from '../data/mock-medusa/config.json' with { type: 'json' };
import { getProduct, isSite } from './catalog.ts';
import type { Site } from './catalog.ts';

// This is an illustrative, stateless Medusa-like commerce service.
// It is NOT the Medusa Store API, and does not store orders or take payments.
export type CartSelection = { product_id: string; variant_sku: string; quantity: number };
export type CartRequest = { site: Site; items: CartSelection[] };
export type CartLine = {
  id: string;
  product_id: string;
  product_title: string;
  title: string;
  variant_id: string;
  variant_sku: string;
  variant_title: string;
  quantity: number;
  available_stock: number;
  unit_price: number;
  subtotal: number;
  tax_total: number;
  total: number;
};
export type MockCart = {
  id: string;
  site: Site;
  currency_code: string;
  region_id: string;
  items: CartLine[];
  // Familiar Medusa cart total fields, in major currency units.
  item_subtotal: number;
  item_tax_total: number;
  item_total: number;
  subtotal: number;
  shipping_subtotal: number;
  shipping_tax_total: number;
  shipping_total: number;
  tax_total: number;
  total: number;
  tax_rate_percent: number;
  shipping_method: string;
  payment_method: string;
};
export class MockCommerceError extends Error {
  public status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
    this.name = 'MockCommerceError';
  }
}
// Both GBP and EUR use two decimal minor units.
const major = (minor: number) => minor / 100;
const minor = (amount: number) => Math.round(amount * 100);

export function parseCartRequest(payload: unknown): CartRequest {
  if (!payload || typeof payload !== 'object') {
    throw new MockCommerceError('A cart object is required.');
  }
  const body = payload as Record<string, unknown>;
  if (typeof body.site !== 'string' || !isSite(body.site)) {
    throw new MockCommerceError('A valid storefront is required.');
  }
  if (!Array.isArray(body.items) || body.items.length > 20) {
    throw new MockCommerceError('The basket must contain at most 20 selections.');
  }
  const used = new Set<string>();
  const items: CartSelection[] = body.items.map((raw: unknown) => {
    if (!raw || typeof raw !== 'object') {
      throw new MockCommerceError('Each basket item must be an object.');
    }
    const entry = raw as Record<string, unknown>;
    if (
      typeof entry.product_id !== 'string' ||
      typeof entry.variant_sku !== 'string' ||
      !entry.product_id ||
      !entry.variant_sku ||
      !Number.isSafeInteger(entry.quantity) ||
      (entry.quantity as number) < 1 ||
      (entry.quantity as number) > 25
    ) {
      throw new MockCommerceError('Each selection needs a product, SKU and quantity from 1 to 25.');
    }
    const key = entry.product_id + ':' + entry.variant_sku;
    if (used.has(key)) throw new MockCommerceError('Duplicate basket selection: ' + entry.variant_sku);
    used.add(key);
    return {
      product_id: entry.product_id,
      variant_sku: entry.variant_sku,
      quantity: entry.quantity as number,
    };
  });
  return { site: body.site, items };
}

export function previewMockCart(payload: unknown): MockCart {
  const { site, items } = parseCartRequest(payload);
  const config = mockConfig.regions[site];
  const lines: CartLine[] = items.map((item) => {
    const product = getProduct(site, item.product_id);
    const variant = product?.variants.find((candidate) => candidate.sku === item.variant_sku);
    const offer = variant?.offers[site];
    if (!product || !variant || !offer) {
      throw new MockCommerceError('This SKU is not available on the selected storefront: ' + item.variant_sku, 404);
    }
    if (offer.stock < item.quantity) {
      throw new MockCommerceError(
        'Not enough stock for ' + item.variant_sku + ' (available: ' + offer.stock + ').',
        409,
      );
    }
    return {
      id: item.product_id + ':' + item.variant_sku,
      product_id: product.id,
      product_title: product.name,
      title: product.name,
      // An illustrative Medusa-style ID; a real Medusa ID is not the SKU.
      variant_id: 'variant_demo_' + variant.sku.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
      variant_sku: variant.sku,
      // Preserve all selected option dimensions in the simulated basket.
      variant_title: variant.options
        ? Object.values(variant.options).join(' · ')
        : variant.size,
      quantity: item.quantity,
      available_stock: offer.stock,
      unit_price: offer.price,
      subtotal: major(minor(offer.price) * item.quantity),
      tax_total: major(Math.round(minor(offer.price) * item.quantity * mockConfig.tax_rate_percent / 100)),
      total: major(minor(offer.price) * item.quantity
        + Math.round(minor(offer.price) * item.quantity * mockConfig.tax_rate_percent / 100)),
    };
  });
  const subtotalMinor = lines.reduce((sum, line) => sum + minor(line.subtotal), 0);
  const shippingMinor = lines.length && subtotalMinor < minor(config.free_shipping_from)
    ? minor(config.shipping_price) : 0;
  const itemTaxMinor = lines.reduce((sum, line) => sum + minor(line.tax_total), 0);
  const shippingTaxMinor = Math.round(shippingMinor * mockConfig.tax_rate_percent / 100);
  const taxMinor = itemTaxMinor + shippingTaxMinor;
  return {
    id: 'cart_demo_' + site,
    site,
    currency_code: config.currency_code,
    region_id: config.region_id,
    items: lines,
    item_subtotal: major(subtotalMinor),
    item_tax_total: major(itemTaxMinor),
    item_total: major(subtotalMinor + itemTaxMinor),
    subtotal: major(subtotalMinor),
    shipping_subtotal: major(shippingMinor),
    shipping_tax_total: major(shippingTaxMinor),
    shipping_total: major(shippingMinor),
    tax_total: major(taxMinor),
    total: major(subtotalMinor + shippingMinor + taxMinor),
    tax_rate_percent: mockConfig.tax_rate_percent,
    shipping_method: config.shipping_method,
    payment_method: config.payment_method,
  };
}

/**
 * Minimal Medusa-style completion result. The real Store API uses a
 * type-discriminated "order" or "cart" result after its checkout workflow.
 * This helper only produces ephemeral JSON; it cannot place a real order.
 */
export function completeMockCart(payload: unknown, orderId: string) {
  const cart = previewMockCart(payload);
  if (!cart.items.length) throw new MockCommerceError('A basket cannot be empty.');
  return {
    simulated: true as const,
    type: 'order' as const,
    order: {
      id: orderId,
      simulated: true as const,
      status: 'demo_only' as const,
      payment_status: 'not_charged' as const,
      currency_code: cart.currency_code,
      total: cart.total,
      cart,
    },
  };
}
