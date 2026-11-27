import { NextRequest, NextResponse } from 'next/server';
import config from '../../../../data/mock-medusa/config.json' with { type: 'json' };
import { isSite } from '../../../../lib/catalog';

export function GET(request: NextRequest) {
  const site = request.nextUrl.searchParams.get('site') ?? '';
  if (!isSite(site)) {
    return NextResponse.json({ error: 'A valid site (alpha or beta) is required.' }, { status: 400 });
  }
  return NextResponse.json({
    simulated: true,
    currency_code: config.regions[site].currency_code,
    tax_rate_percent: config.tax_rate_percent,
    region: config.regions[site],
  }, { headers: { 'Cache-Control': 'no-store' } });
}
