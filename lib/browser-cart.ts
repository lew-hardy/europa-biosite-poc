import type { Site } from './catalog';
import type { CartSelection } from './mock-medusa';

// Demo only: browser-local selections, never used as the authority for price or stock.
const key = (site: Site) => 'europa-demo-cart:' + site;

export function readBrowserCart(site: Site): CartSelection[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key(site)) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CartSelection =>
      item !== null && typeof item === 'object' &&
      typeof item.product_id === 'string' &&
      typeof item.variant_sku === 'string' &&
      Number.isSafeInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 25
    ).slice(0, 20);
  } catch {
    return [];
  }
}

export function saveBrowserCart(site: Site, items: CartSelection[]): void {
  localStorage.setItem(key(site), JSON.stringify(items));
}

export function addBrowserItem(site: Site, selection: CartSelection, stock: number): void {
  const items = readBrowserCart(site);
  const found = items.find((item) =>
    item.product_id === selection.product_id && item.variant_sku === selection.variant_sku
  );
  if (found) {
    if (found.quantity >= Math.min(stock, 25)) throw new Error('Maximum available quantity already in basket.');
    found.quantity += 1;
  } else {
    if (items.length >= 20) throw new Error('The demo basket is limited to 20 selections.');
    if (stock < 1) throw new Error('This variant is out of stock.');
    items.push(selection);
  }
  saveBrowserCart(site, items);
}
