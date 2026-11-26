import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Bioscience catalogue demo',
    template: '%s | Catalogue demo',
  },
  description: 'Synthetic multi-storefront product discovery proof of concept',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={[
          'bg-[#f4f7fa] text-[#172c40] font-[Arial,sans-serif]',
          '[&_:focus-visible]:outline-[3px]',
          '[&_:focus-visible]:outline-offset-[3px]',
          '[&_:focus-visible]:outline-[#0d9488]',
        ].join(' ')}
      >
        {children}
      </body>
    </html>
  );
}
