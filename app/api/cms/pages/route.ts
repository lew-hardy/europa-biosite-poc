import { NextRequest, NextResponse } from 'next/server';
import { isSite } from '../../../../lib/catalog';
import { collectionResponse, getMockHomepage } from '../../../../lib/mock-payload';

// Mock Payload-like pages collection. No authentication or editorial writes.
export function GET(request: NextRequest) {
  const site = request.nextUrl.searchParams.get('site') ?? '';
  if (!isSite(site)) {
    return NextResponse.json({ error: 'A valid site (alpha or beta) is required.' }, { status: 400 });
  }

  return NextResponse.json(collectionResponse([getMockHomepage(site)]));
}
