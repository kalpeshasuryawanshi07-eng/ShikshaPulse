import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function FacilityScoresChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <p>No facility data available</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis 
          dataKey="name" 
          stroke="#64748b"
          style={{ fontSize: '11px' }}
          angle={-15}
          textAnchor="end"
          height={60}
        />
        <YAxis 
          stroke="#64748b"
          style={{ fontSize: '12px' }}
          domain={['auto', 'auto']}
          tickFormatter={(value) => Number(value).toFixed(0)}
        />
        <Tooltip 
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '8px 12px'
          }}
          formatter={(value) => Number(value).toFixed(2)}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar 
          dataKey="score" 
          fill="#8b5cf6" 
          radius={[8, 8, 0, 0]}
          name="Score"
        />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default FacilityScoresChart
