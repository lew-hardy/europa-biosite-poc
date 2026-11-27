'use client';

import Image from 'next/image';
import { useState } from 'react';

export default function ProductImage({ src, alt, priority = false, sizes = '100vw' }: {
  src?: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src) {
    return <span role={alt ? 'img' : undefined} aria-label={alt ? alt + ' — image unavailable' : undefined} className="absolute inset-0 flex items-center justify-center bg-slate-100 p-2 text-center text-xs text-slate-500">Image unavailable</span>;
  }
  return (
    <Image src={src} alt={alt} fill sizes={sizes} priority={priority}
      unoptimized
      onError={() => setFailedSrc(src)}
      className="object-contain p-3" />
  );
}
