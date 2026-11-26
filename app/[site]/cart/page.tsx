import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import DemoCart from '../../../components/demo-cart';
import { isSite, sites } from '../../../lib/catalog';

type Props = { params: Promise<{ site: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site } = await params;
  return isSite(site) ? { title: 'Demo basket | ' + sites[site] } : {};
}

export default async function CartPage({ params }: Props) {
  const { site } = await params;
  if (!isSite(site)) notFound();
  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">Mock Medusa commerce</p>
      <h1 className="mt-2 text-4xl font-bold">Basket and checkout</h1>
      <DemoCart site={site} />
    </>
  );
}
