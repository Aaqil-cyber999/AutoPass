interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return <div className={`rounded-xl bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%] animate-shimmer ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* App bar skeleton */}
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="w-20 h-9" />
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 pb-24 space-y-4">
        {/* Hero card skeleton */}
        <Skeleton className="h-28 w-full" />

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>

        {/* List items */}
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-12 flex-1" />
          <Skeleton className="h-12 flex-1" />
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3">
      <Skeleton className="h-6 w-2/3" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="h-4 w-full" />
      ))}
    </div>
  );
}

export function FormSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="card space-y-5">
      <Skeleton className="h-7 w-1/2 mx-auto" />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-[48px] w-full" />
        </div>
      ))}
      <Skeleton className="h-[52px] w-full" />
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 bg-white rounded-2xl p-4 border border-gray-100">
          <Skeleton className="w-11 h-11 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <Skeleton className="w-16 h-7 rounded-full" />
        </div>
      ))}
    </div>
  );
}