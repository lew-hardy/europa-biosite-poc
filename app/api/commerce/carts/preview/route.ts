import { NextResponse } from 'next/server';
import { MockCommerceError, previewMockCart } from '../../../../../lib/mock-medusa';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const payload: unknown = await request.json();
    return NextResponse.json(
      { simulated: true, cart: previewMockCart(payload) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    const status = error instanceof MockCommerceError ? error.status : 400;
    const message = error instanceof MockCommerceError ? error.message : 'Invalid JSON request.';
    return NextResponse.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
  }
}
