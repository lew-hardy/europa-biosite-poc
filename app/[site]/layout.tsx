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
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link className="text-xl font-bold" href={'/' + site}>
            {sites[site]}
          </Link>
          <nav aria-label="Storefront navigation" className="flex gap-5 text-sm font-semibold">
            <Link href={'/' + site} className="hover:underline">Home</Link>
            <Link href={'/' + site + '/products'} className="hover:underline">Products</Link>
            <Link href={'/' + site + '/cart'} className="hover:underline">Basket (demo)</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
      <footer className="mx-auto max-w-6xl px-6 py-8 text-sm text-slate-500">
        Interview proof of concept · Synthetic data · No live orders or payments
      </footer>
    </>
  );
}
