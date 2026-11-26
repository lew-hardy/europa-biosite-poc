import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isSite, sites } from '../../lib/catalog';
import { getHomepageContent } from '../../lib/content-api';

type Props = { params: Promise<{ site: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site } = await params;
  if (!isSite(site)) return {};
  const content = await getHomepageContent(site);
  return {
    title: `${content.hero.title} | ${sites[site]}`,
    description: content.hero.description,
  };
}

export default async function StorefrontHome({ params }: Props) {
  const { site } = await params;
  if (!isSite(site)) notFound();

  const content = await getHomepageContent(site);
  return (
    <>
      <section className="rounded-2xl bg-slate-900 px-7 py-12 text-white md:px-12">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-300">
          {content.hero.eyebrow}
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold md:text-5xl">
          {content.hero.title}
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-200">
          {content.hero.description}
        </p>
        <Link
          href={`/${site}/products`}
          prefetch={false}
          className="mt-7 inline-block rounded bg-teal-500 px-6 py-3 font-semibold text-slate-950"
        >
          {content.hero.ctaLabel}
        </Link>
      </section>

      <section className="mt-9 grid gap-5 md:grid-cols-2" aria-label="Research information">
        {content.sections.map((section) => (
          <article key={section.heading} className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold">{section.heading}</h2>
            <p className="mt-3 text-slate-600">{section.body}</p>
          </article>
        ))}
      </section>
      <p className="mt-7 text-sm text-slate-500">
        Editorial homepage content is simulated from a separate Payload-like JSON collection.
      </p>
    </>
  );
}
