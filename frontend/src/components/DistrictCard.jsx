import RiskBadge from './RiskBadge'

function DistrictCard({ name, risk, quality, attendance }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">{name}</h3>
        <RiskBadge level={risk >= 75 ? 'High' : risk >= 50 ? 'Medium' : 'Low'} />
      </div>
      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <p>Attendance: {attendance}%</p>
        <p>Quality Index: {quality}</p>
        <p>Risk Score: {risk}</p>
      </div>
    </div>
  )
}

export default DistrictCard
