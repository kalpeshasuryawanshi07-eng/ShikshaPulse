function ProgressBar({ value, color = 'bg-blue-500', label }) {
  return (
    <div className="space-y-2">
      {label && <div className="flex justify-between text-sm"><span>{label}</span><span>{value}%</span></div>}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export default ProgressBar
