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
      <header className="bg-slate-900 text-white">
        <div className="flex w-full flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8 2xl:px-10">
          <Link className="text-xl font-bold" href={'/' + site}>
            {sites[site]}
          </Link>
          <nav aria-label="Storefront navigation" className="flex gap-5 text-sm font-semibold">
            <Link href={'/' + site} className="hover:underline">Home</Link>
            <Link href={'/' + site + '/products'} prefetch={false} className="hover:underline">Products</Link>
            <Link href={'/' + site + '/cart'} className="hover:underline">Basket (demo)</Link>
          </nav>
        </div>
      </header>
      <main className="w-full min-w-0 px-4 py-8 sm:px-6 lg:px-8 lg:py-10 2xl:px-10">{children}</main>
      <footer className="w-full px-4 py-8 text-sm text-slate-500 sm:px-6 lg:px-8 2xl:px-10">
        Technical proof of concept · Synthetic data · No live orders or payments
      </footer>
    </>
  );
}
