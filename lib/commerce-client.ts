import type { Site } from './catalog';
import type { CartSelection, MockCart } from './mock-medusa';

// Browser-side adapter. Later this can target secure Next.js proxy routes
// that call real Medusa; no Medusa keys are needed for this JSON demo.
async function postCommerce<T>(path: string, site: Site, items: CartSelection[]): Promise<T> {
  const response = await fetch('/api/commerce/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ site, items }),
    cache: 'no-store',
  });
  const data = await response.json() as { error?: string };
  if (!response.ok) throw new Error(data.error ?? 'The simulated commerce service failed.');
  return data as T;
}

export const previewCart = (site: Site, items: CartSelection[]) =>
  postCommerce<{ simulated: true; cart: MockCart }>('carts/preview', site, items);

export type DemoOrder = {
  id: string;
  simulated: true;
  status: 'demo_only';
  payment_status: 'not_charged';
  currency_code: string;
  total: number;
  cart: MockCart;
};
export const simulateOrder = (site: Site, items: CartSelection[]) =>
  postCommerce<{ simulated: true; type: 'order'; order: DemoOrder }>('orders', site, items);
