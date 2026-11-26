import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { MockCommerceError, previewMockCart } from '../../../../lib/mock-medusa';

export const dynamic = 'force-dynamic';

// This intentionally DOES NOT create an order in a database or capture a payment.
export async function POST(request: Request) {
  try {
    const payload: unknown = await request.json();
    const cart = previewMockCart(payload);
    if (!cart.items.length) throw new MockCommerceError('A basket cannot be empty.');
    return NextResponse.json({
      simulated: true,
      type: 'order', // Medusa's completion response discriminant; no real order is placed.
      order: {
        id: 'demo_order_' + randomUUID(),
        simulated: true,
        status: 'demo_only',
        payment_status: 'not_charged',
        currency_code: cart.currency_code,
        total: cart.total,
        cart,
      },
    }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    const status = error instanceof MockCommerceError ? error.status : 400;
    const message = error instanceof MockCommerceError ? error.message : 'Invalid JSON request.';
    return NextResponse.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
  }
}
