import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isSite, sites } from '../../lib/catalog';

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ site: string }>;
}) {
  const { site } = await params;
  if (!isSite(site)) notFound();

  return (
    <>
      <header className={site === 'beta' ? 'bg-indigo-950 text-white' : 'bg-slate-900 text-white'}>
        <div className="flex w-full flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8 2xl:px-10">
          <Link className="text-xl font-bold" href={'/' + site}>
            {sites[site]}
          </Link>
          <form action={'/' + site + '/products'} role="search" className="flex min-w-[240px] flex-1 items-stretch overflow-hidden rounded-lg bg-white text-slate-900 shadow-sm md:max-w-2xl">
            <label htmlFor="header-product-search" className="sr-only">Search products by name, catalogue number or attribute</label>
            <input id="header-product-search" name="q" type="search" placeholder="Search products, catalogue numbers or attributes" className="min-w-0 flex-1 px-4 py-3 text-sm outline-none" />
            <button type="submit" className="cursor-pointer bg-teal-500 px-5 py-3 font-semibold text-slate-950 hover:bg-teal-400">Search</button>
          </form>
          <nav aria-label="Storefront navigation" className="flex gap-5 text-sm font-semibold">
            <Link href={'/' + site} className="hover:underline">Home</Link>
            <Link href={'/' + site + '/products'} prefetch={false} className="hover:underline">Products</Link>
            <Link href={'/' + site + '/cart'} className="hover:underline">Basket (demo)</Link>
          </nav>
          <div className="flex items-center gap-2 text-xs"><span>Storefront:</span><Link className="rounded border border-white/40 px-2 py-1 hover:bg-white/20" href="/alpha">Cambridge</Link><Link className="rounded border border-white/40 px-2 py-1 hover:bg-white/20" href="/beta">Nordic</Link></div>
        </div>
      </header>
      <main className="w-full min-w-0 px-4 py-8 sm:px-6 lg:px-8 lg:py-10 2xl:px-10">{children}</main>
      <footer className="w-full px-4 py-8 text-sm text-slate-500 sm:px-6 lg:px-8 2xl:px-10">
        Technical proof of concept · Synthetic data · No live orders or payments
      </footer>
    </>
  );
}
