import { NextRequest, NextResponse } from 'next/server';
import { isSite, parseSearchExtras, search } from '../../../lib/catalog';

export const dynamic = 'force-dynamic';

// Mock central product API. A real source would live outside Next.js.
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const site = params.get('site') ?? '';
  if (!isSite(site)) {
    return NextResponse.json({ error: 'A valid site (alpha or beta) is required.' }, { status: 400 });
  }
  const result = search(
    site,
    params.get('q') ?? '',
    params.get('category') ?? '',
    params.get('attribute') ?? '',
    Number(params.get('page') ?? '1'),
    parseSearchExtras(params),
  );
  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
