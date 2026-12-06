function Skeleton({ className = '', variant = 'text', count = 1 }) {
  const baseClasses = 'animate-pulse bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 bg-[length:200%_100%] rounded'
  
  const variants = {
    text: 'h-4 w-full',
    title: 'h-8 w-3/4',
    circle: 'h-12 w-12 rounded-full',
    card: 'h-48 w-full',
    button: 'h-10 w-24',
    avatar: 'h-10 w-10 rounded-full',
    badge: 'h-6 w-16 rounded-full'
  }

  const variantClass = variants[variant] || variants.text

  if (count > 1) {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={`${baseClasses} ${variantClass} ${className}`} />
        ))}
      </div>
    )
  }

  return <div className={`${baseClasses} ${variantClass} ${className}`} />
}

export function SkeletonCard() {
  return (
    <div className="card p-6 space-y-4">
      <Skeleton variant="title" />
      <Skeleton count={3} />
      <div className="flex gap-2">
        <Skeleton variant="button" />
        <Skeleton variant="button" />
      </div>
    </div>
  )
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton variant="title" className="w-1/3" />
        <Skeleton variant="button" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton variant="avatar" />
            <div className="flex-1 space-y-2">
              <Skeleton className="w-2/3" />
              <Skeleton className="w-1/2" />
            </div>
            <Skeleton variant="badge" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function SkeletonChart() {
  return (
    <div className="card p-6 space-y-4">
      <Skeleton variant="title" className="w-1/3" />
      <div className="h-64 flex items-end gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 bg-gradient-to-t from-slate-200 to-slate-300 animate-pulse rounded-t"
            style={{ height: `${Math.random() * 100}%` }}
          />
        ))}
      </div>
    </div>
  )
}

export default Skeleton
