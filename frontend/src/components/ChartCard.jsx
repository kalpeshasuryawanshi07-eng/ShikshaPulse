function ChartCard({ title, children }) {
  return (
    <div className="card p-5">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">{title}</h3>
      {children}
    </div>
  )
}

export default ChartCard
