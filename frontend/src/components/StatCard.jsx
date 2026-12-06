function StatCard({ title, value, change, tone = 'blue' }) {
  const toneMap = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
    purple: 'bg-violet-50 text-violet-700'
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${toneMap[tone] || toneMap.blue}`}>
          {change}
        </span>
      </div>
      <h3 className="mt-4 text-3xl font-bold text-slate-900">{value}</h3>
    </div>
  )
}

export default StatCard
