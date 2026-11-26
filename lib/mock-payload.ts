import type { Site } from './catalog.ts';
import homepages from '../data/mock-payload/pages.json' with { type: 'json' };
import categoryPages from '../data/mock-payload/category-pages.json' with { type: 'json' };

// Synthetic Payload-like content. No Payload server or admin panel is running.
export type HomePageContent = {
  id: string;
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

// A minimal response envelope resembling Payload's collection REST responses.
export function collectionResponse<T>(docs: T[]) {
  return {
    docs,
    totalDocs: docs.length,
    limit: 10,
    totalPages: 1,
    page: 1,
    hasPrevPage: false,
    hasNextPage: false,
  };
}
