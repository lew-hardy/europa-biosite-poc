import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { completeMockCart, MockCommerceError } from '../../../../lib/mock-medusa';

export const dynamic = 'force-dynamic';

// Similar top-level response to a Medusa cart completion, but this custom
// route stores nothing and intentionally never authorizes or captures payment.
export async function POST(request: Request) {
  try {
    const payload: unknown = await request.json();
    return NextResponse.json(
      completeMockCart(payload, 'demo_order_' + randomUUID()),
      { status: 201, headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    const status = error instanceof MockCommerceError ? error.status : 400;
    const message = error instanceof MockCommerceError ? error.message : 'Invalid JSON request.';
    return NextResponse.json(
      { error: message },
      { status, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
