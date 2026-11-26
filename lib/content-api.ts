import type { Site } from './catalog';
import {
  getMockHomepage,
  getMockCategoryPage,
} from './mock-payload';
import type { HomePageContent, CategoryPageContent } from './mock-payload';

// Data Access Layer for editorial content only, independent of product/search.
function cmsUrl(path: string, site: Site, category?: string): URL | undefined {
  const base = process.env.UPSTREAM_CMS_API_URL;
  if (!base) return undefined;

  // This mock API uses simple filters. Real Payload filters would be mapped here.
  const url = new URL(path, `${base.replace(/\/+$/, '')}/`);
  url.searchParams.set('site', site);
  if (category) url.searchParams.set('category', category);
  return url;
}

type Collection<T> = { docs: T[] };

export async function getHomepageContent(site: Site): Promise<HomePageContent> {
  const url = cmsUrl('pages', site);
  if (!url) return getMockHomepage(site);

  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`CMS pages request failed (${response.status}).`);
  const data = (await response.json()) as Collection<HomePageContent>;
  if (!data.docs[0]) throw new Error('No homepage content was returned by CMS.');
  return data.docs[0];
}

export async function getCategoryContent(
  site: Site,
  category: string,
): Promise<CategoryPageContent | undefined> {
  const url = cmsUrl('categories', site, category);
  if (!url) return getMockCategoryPage(site, category);

  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`CMS categories request failed (${response.status}).`);
  const data = (await response.json()) as Collection<CategoryPageContent>;
  return data.docs[0];
}
