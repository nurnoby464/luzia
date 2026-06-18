// app/components/ProductPageSkeleton.tsx
export default function ProductPageSkeleton() {
  return (
    <div className="min-h-screen bg-white pt-[90px]">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-10">
        <div className="flex gap-10 flex-col md:flex-row animate-pulse">
          {/* Left: thumbnails + main image */}
          <div className="flex gap-3 flex-1">
            <div className="flex flex-col gap-2 w-[90px]">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="w-[85px] h-[105px] bg-[#f0ede8] rounded-sm"
                />
              ))}
            </div>
            <div className="flex-1 bg-[#f0ede8] rounded-sm min-h-[480px] sm:min-h-[560px]" />
          </div>

          {/* Right: info */}
          <div className="flex-1 max-w-[500px] flex flex-col gap-4">
            <div className="h-8 bg-[#f0ede8] rounded w-3/4" />
            <div className="h-4 bg-[#f0ede8] rounded w-1/2" />
            <div className="h-px bg-[#e5e0d8]" />
            <div className="h-10 bg-[#f0ede8] rounded w-1/3" />
            <div className="h-px bg-[#e5e0d8]" />
            {/* Color swatches */}
            <div className="flex gap-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-8 h-8 bg-[#f0ede8] rounded-full" />
              ))}
            </div>
            {/* Size buttons */}
            <div className="flex gap-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-12 h-10 bg-[#f0ede8] rounded-sm" />
              ))}
            </div>
            {/* Actions */}
            <div className="flex gap-3">
              <div className="w-32 h-[52px] bg-[#f0ede8] rounded-sm" />
              <div className="flex-1 h-[52px] bg-[#f0ede8] rounded-sm" />
            </div>
            <div className="w-full h-[52px] bg-[#f0ede8] rounded-sm" />
          </div>
        </div>
      </div>
    </div>
  );
}