import type { Site } from './catalog.ts';
import homepages from '../data/mock-payload/pages.json' with { type: 'json' };
import categoryPages from '../data/mock-payload/category-pages.json' with { type: 'json' };

// Synthetic Payload-like content. No Payload server or admin panel is running.
export type HomePageContent = {
  id: string;
  createdAt: string;
  updatedAt: string;
  site: Site;
  slug: string;
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
  };
  sections: { heading: string; body: string }[];
};

export type CategoryPageContent = {
  id: string;
  createdAt: string;
  updatedAt: string;
  site: Site;
  slug: string;
  category: string;
  title: string;
  description: string;
};

export function getMockHomepage(site: Site): HomePageContent {
  return homepages[site] as HomePageContent;
}

export function getMockCategoryPage(
  site: Site,
  category: string,
): CategoryPageContent | undefined {
  return (categoryPages as CategoryPageContent[]).find(
    (page) => page.site === site && page.category === category,
  );
}

// Minimal subset of a Payload find() response. In a real CMS the fields
// and timestamps come from its configured collections and the pagination
// metadata is computed by Payload, not hard-coded for our one-document demo.
export function collectionResponse<T>(docs: T[]) {
  return {
    docs,
    totalDocs: docs.length,
    limit: 10,
    totalPages: 1,
    page: 1,
    pagingCounter: docs.length ? 1 : 0,
    hasPrevPage: false,
    hasNextPage: false,
    prevPage: null,
    nextPage: null,
  };
}
