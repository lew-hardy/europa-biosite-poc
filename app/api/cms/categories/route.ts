import { NextRequest, NextResponse } from 'next/server';
import { isSite } from '../../../../lib/catalog';
import { collectionResponse, getMockCategoryPage } from '../../../../lib/mock-payload';

// Mock Payload-like category editorial content; no product prices or search here.
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const site = params.get('site') ?? '';
  if (!isSite(site)) {
    return NextResponse.json({ error: 'A valid site (alpha or beta) is required.' }, { status: 400 });
  }

  const category = params.get('category') ?? '';
  if (!category) {
    return NextResponse.json({ error: 'A category is required.' }, { status: 400 });
  }
  const page = getMockCategoryPage(site, category);
  return NextResponse.json(collectionResponse(page ? [page] : []));
}
