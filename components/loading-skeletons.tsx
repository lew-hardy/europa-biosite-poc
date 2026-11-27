// Reusable Tailwind-only placeholders for route transitions and initial cart hydration.
// Decorative shapes are hidden from assistive technology; the loading text is announced.

function Placeholder({ className = '' }: { className?: string }) {
  return <div className={'rounded-lg bg-slate-200 ' + className} />;
}

function SkeletonSurface({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section role="status" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        {children}
      </div>
    </section>
  );
}

export function HomepageSkeleton() {
  return (
    <SkeletonSurface label="Loading storefront">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12">
        <Placeholder className="h-4 w-32" />
        <Placeholder className="mt-5 h-11 w-full max-w-lg" />
        <Placeholder className="mt-4 h-5 w-full max-w-2xl" />
        <Placeholder className="mt-2 h-5 w-3/4 max-w-xl" />
        <Placeholder className="mt-8 h-11 w-44" />
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-6">
            <Placeholder className="h-6 w-3/4" />
            <Placeholder className="mt-5 h-4 w-full" />
            <Placeholder className="mt-2 h-4 w-5/6" />
          </div>
        ))}
      </div>
    </SkeletonSurface>
  );
}

export function ProductListingSkeleton() {
  return (
    <SkeletonSurface label="Loading product catalogue">
      <Placeholder className="h-5 w-40" />
      <Placeholder className="mt-7 h-10 w-72 max-w-full" />
      <Placeholder className="mt-3 h-5 w-full max-w-xl" />
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[265px_minmax(0,1fr)] 2xl:grid-cols-[290px_minmax(0,1fr)]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Placeholder className="h-7 w-28" />
          <Placeholder className="mt-7 h-10 w-full" />
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="mt-7 border-t border-slate-100 pt-5">
              <Placeholder className="h-5 w-2/3" />
              <Placeholder className="mt-4 h-4 w-full" />
              <Placeholder className="mt-3 h-4 w-4/5" />
              <Placeholder className="mt-3 h-4 w-3/5" />
            </div>
          ))}
        </div>
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <Placeholder className="h-5 w-36" />
            <Placeholder className="h-10 w-36" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 min-[1900px]:grid-cols-5">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <Placeholder className="aspect-[4/3] rounded-none" />
                <div className="p-5">
                  <Placeholder className="h-3 w-24" />
                  <Placeholder className="mt-4 h-6 w-full" />
                  <Placeholder className="mt-2 h-5 w-3/4" />
                  <Placeholder className="mt-6 h-4 w-1/2" />
                  <Placeholder className="mt-6 h-8 w-28" />
                  <Placeholder className="mt-4 h-10 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonSurface>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl">
    <SkeletonSurface label="Loading product details">
      <Placeholder className="h-5 w-48" />
      <div className="mt-6 grid items-start gap-7 lg:grid-cols-2">
        <div>
          <Placeholder className="aspect-[4/3] max-h-[520px] w-full rounded-2xl" />
          <div className="mt-4 flex gap-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Placeholder key={i} className="h-24 w-24 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <Placeholder className="h-4 w-28" />
          <Placeholder className="mt-4 h-9 w-full" />
          <Placeholder className="mt-3 h-5 w-40" />
          <Placeholder className="mt-7 h-4 w-full" />
          <Placeholder className="mt-2 h-4 w-5/6" />
          <Placeholder className="mt-9 h-5 w-28" />
          <div className="mt-3 flex flex-wrap gap-2">
            <Placeholder className="h-11 w-32" />
            <Placeholder className="h-11 w-32" />
            <Placeholder className="h-11 w-24" />
          </div>
          <Placeholder className="mt-7 h-5 w-24" />
          <div className="mt-3 flex gap-2">
            <Placeholder className="h-11 w-28" />
            <Placeholder className="h-11 w-28" />
          </div>
          <Placeholder className="mt-8 h-32 w-full rounded-xl" />
          <Placeholder className="mt-5 h-11 w-40" />
        </div>
      </div>
    </SkeletonSurface>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <SkeletonSurface label="Loading basket">
      <Placeholder className="h-5 w-full max-w-md" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5">
          <Placeholder className="h-8 w-full" />
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="mt-5 flex items-center gap-4 border-t border-slate-100 pt-5">
              <Placeholder className="h-16 w-16 shrink-0" />
              <div className="flex-1">
                <Placeholder className="h-5 w-4/5" />
                <Placeholder className="mt-3 h-4 w-2/5" />
              </div>
              <Placeholder className="h-7 w-20" />
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <Placeholder className="h-7 w-3/4" />
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="mt-5 flex justify-between gap-4">
              <Placeholder className="h-4 w-1/2" />
              <Placeholder className="h-4 w-1/4" />
            </div>
          ))}
          <Placeholder className="mt-8 h-12 w-full" />
        </div>
      </div>
    </SkeletonSurface>
  );
}
