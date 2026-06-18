export default function CompanyCardSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="h-6 w-48 bg-gray-200 rounded-lg mb-6 animate-pulse" />
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

          {/* Header */}
          <div className="flex items-center gap-4 px-6 py-5 border-b border-gray-100">
            <div className="w-12 h-12 rounded-full bg-gray-200 animate-pulse flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-56 bg-gray-100 rounded animate-pulse" />
              <div className="h-5 w-16 bg-gray-100 rounded-full animate-pulse mt-1" />
            </div>
          </div>

          {/* Rows */}
          <div className="px-6 py-4 divide-y divide-gray-100">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 py-3">
                <div className="w-4 h-4 bg-gray-200 rounded animate-pulse" />
                <div className="w-20 h-3 bg-gray-100 rounded animate-pulse" />
                <div className="flex-1 h-3 bg-gray-200 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}