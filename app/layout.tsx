import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata={title:{default:'Bioscience catalogue demo',template:'%s | Catalogue demo'},description:'Synthetic multi-storefront product discovery proof of concept',robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
