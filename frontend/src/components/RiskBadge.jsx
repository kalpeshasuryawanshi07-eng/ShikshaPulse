function RiskBadge({ level = 'Medium' }) {
  const styles = {
    Low: 'bg-emerald-100 text-emerald-700',
    Medium: 'bg-amber-100 text-amber-700',
    High: 'bg-red-100 text-red-700',
    Critical: 'bg-rose-100 text-rose-700',
    'Proxy-positive': 'bg-red-100 text-red-700',
    'Proxy-negative': 'bg-emerald-100 text-emerald-700'
  }

  return <span className={`badge ${styles[level] || styles.Medium}`}>{level}</span>
}

export default RiskBadge
