// app/loading.tsx
// Industry-standard shimmer skeleton — shapes match the real page layout.
// Shown automatically by Next.js while page.tsx is streaming.

export default function Loading() {
  return (
    <div className="w-full overflow-hidden">

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div className="relative w-full h-[45vh] md:h-screen skeleton overflow-hidden">

        {/* Left text block — mirrors real hero heading + CTA */}
        {/* <div className="absolute left-6 sm:left-14 top-1/2 -translate-y-1/2 flex flex-col gap-3">
          <div className="skeleton-inner w-[180px] sm:w-[260px] h-5 sm:h-7 rounded" />
          <div className="skeleton-inner w-[140px] sm:w-[220px] h-5 sm:h-7 rounded" />
          <div className="skeleton-inner w-[100px] sm:w-[160px] h-5 sm:h-7 rounded" />
          <div className="skeleton-inner w-[80px] sm:w-[110px] h-9 sm:h-11 rounded-lg mt-2" />
        </div> */}

        {/* Left arrow */}
        <div className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 skeleton-inner w-10 h-10 sm:w-12 sm:h-12 rounded-full" />

        {/* Right arrow */}
        <div className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 skeleton-inner w-10 h-10 sm:w-12 sm:h-12 rounded-full" />

        {/* Dot indicators */}
        <div className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 flex gap-2 items-center">
          <div className="skeleton-inner h-2 rounded-sm" style={{ width: "28px" }} />
          <div className="skeleton-inner w-2 h-2 rounded-full" />
          <div className="skeleton-inner w-2 h-2 rounded-full" />
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 skeleton-inner" />
      </div>

      {/* ── Category circles ─────────────────────────────────────────────── */}
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-5 overflow-hidden">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 flex flex-col items-center gap-2">
              <div className="skeleton w-16 h-16 sm:w-20 sm:h-20 rounded-full" />
              <div className="skeleton w-12 h-2.5 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* ── Product carousel ─────────────────────────────────────────────── */}
      <ProductRowSkeleton />

      {/* ── Exclusive / full-width banner ────────────────────────────────── */}
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-6">
        <div className="skeleton w-full h-[140px] sm:h-[200px]" />
      </div>

      {/* ── Best categories — 2×2 grid ───────────────────────────────────── */}
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-6">
        <div className="skeleton w-44 h-4 mb-6 rounded" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[3/4]" />
          ))}
        </div>
      </div>

      {/* ── Product carousel ─────────────────────────────────────────────── */}
      <ProductRowSkeleton />

      {/* ── Best categories mens ─────────────────────────────────────────── */}
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-6">
        <div className="skeleton w-44 h-4 mb-6 rounded" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[3/4]" />
          ))}
        </div>
      </div>

      {/* ── Video banner ─────────────────────────────────────────────────── */}
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-6">
        <div className="skeleton w-full h-[180px] sm:h-[260px]" />
      </div>

      {/* ── Handicraft carousel ──────────────────────────────────────────── */}
      <ProductRowSkeleton />

    </div>
  );
}

function ProductRowSkeleton() {
  return (
    <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-6">
      <div className="skeleton w-52 h-4 mb-6 rounded" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex-shrink-0 flex flex-col gap-2.5 w-[160px] sm:w-[200px]">
            <div className="skeleton w-full aspect-[3/4]" />
            <div className="skeleton w-4/5 h-3 rounded" />
            <div className="skeleton w-2/5 h-3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}