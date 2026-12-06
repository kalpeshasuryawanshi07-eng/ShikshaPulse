function HealthScore({ value = 78 }) {
  const color = value >= 75 ? 'bg-emerald-500' : value >= 50 ? 'bg-amber-500' : 'bg-red-500'

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-12 w-12 rounded-full bg-slate-200">
        <div
          className={`absolute inset-0 rounded-full ${color}`}
          style={{ clipPath: `inset(${100 - value}% 0 0 0)` }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-700">
          {value}
        </div>
      </div>
      <span className="text-sm font-medium text-slate-600">Health score</span>
    </div>
  )
}

export default HealthScore
