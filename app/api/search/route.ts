import { NextRequest, NextResponse } from 'next/server';
import { isSite, parseSearchExtras } from '../../../lib/catalog';
import { mockElasticsearchSearch } from '../../../lib/mock-elasticsearch';

export const dynamic = 'force-dynamic';

// Simulated Elasticsearch response; no Elasticsearch service is running.
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const site = params.get('site') ?? '';
  if (!isSite(site)) {
    return NextResponse.json({ error: 'A valid site (alpha or beta) is required.' }, { status: 400 });
  }
  const results = mockElasticsearchSearch(
    site,
    params.get('q') ?? '',
    params.get('category') ?? '',
    params.get('attribute') ?? '',
    Number(params.get('page') ?? '1'),
    parseSearchExtras(params),
  );
  return NextResponse.json(results, { headers: { 'Cache-Control': 'no-store' } });
}
