import { NextRequest, NextResponse } from 'next/server';
import { getProduct, isSite } from '../../../../lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const site = request.nextUrl.searchParams.get('site') ?? '';
  if (!isSite(site)) {
    return NextResponse.json({ error: 'A valid site (alpha or beta) is required.' }, { status: 400 });
  }

  const { id } = await params;
  const product = getProduct(site, id);
  if (!product) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }

  return NextResponse.json(product, { headers: { 'Cache-Control': 'no-store' } });
}
