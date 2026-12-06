import RiskBadge from './RiskBadge'

function SchoolCard({ name, district, quality, risk }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-slate-900">{name}</h3>
        <RiskBadge level={risk >= 75 ? 'High' : risk >= 50 ? 'Medium' : 'Low'} />
      </div>
      <p className="mt-2 text-sm text-slate-600">District: {district}</p>
      <p className="mt-1 text-sm text-slate-600">Quality: {quality}/100</p>
      <p className="mt-1 text-sm text-slate-600">Risk Score: {risk}</p>
    </div>
  )
}

export default SchoolCard
