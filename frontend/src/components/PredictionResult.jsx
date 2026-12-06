import { useState } from 'react'

function PredictionResult({ result }) {
  const [showDetails, setShowDetails] = useState(false)
  
  if (!result) return null

  const isHighRisk = result.attrition_prediction === 1
  const riskColor = isHighRisk ? 'text-red-600' : 'text-green-600'
  const bgColor = isHighRisk ? 'from-red-50/80 to-red-50/40' : 'from-green-50/80 to-green-50/40'
  const borderColor = isHighRisk ? 'border-red-200/50' : 'border-green-200/50'
  const accentColor = isHighRisk ? 'bg-red-100/60' : 'bg-green-100/60'

  const handleSavePrediction = () => {
    const savedPredictions = JSON.parse(localStorage.getItem('predictions') || '[]')
    const newPrediction = {
      ...result,
      timestamp: new Date().toISOString(),
      id: Date.now()
    }
    savedPredictions.push(newPrediction)
    localStorage.setItem('predictions', JSON.stringify(savedPredictions))
    alert('✅ Prediction saved successfully!')
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(result, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `prediction_${Date.now()}.json`
    link.click()
  }

  return (
    <div className={`mt-8 p-8 rounded-2xl border ${borderColor} bg-gradient-to-br ${bgColor} backdrop-blur-xl`}>
      {/* Header with Actions */}
      <div className="flex items-start justify-between mb-6">
        <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
          🎯 Proxy-risk screening result
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handleSavePrediction}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium text-sm flex items-center gap-2"
            title="Save this prediction"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Save
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-all font-medium text-sm flex items-center gap-2"
            title="Export as JSON"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export
          </button>
        </div>
      </div>
      
      {/* Main Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Risk Level Card */}
        <div className={`card p-6 hover:shadow-2xl hover:shadow-red-500/10 transition-all duration-300 ${accentColor}`}>
          <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Risk Level</p>
          <p className={`text-4xl font-bold mt-3 ${riskColor}`}>
            {isHighRisk ? 'High proxy risk' : 'Low proxy risk'}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {isHighRisk
              ? 'The model classified this record as proxy-positive.'
              : 'The model classified this record as proxy-negative.'}
          </p>
        </div>

        {/* Proxy-positive score */}
        <div className="card p-6 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 bg-blue-100/60">
          <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Proxy-positive model score</p>
          <p className="text-4xl font-bold mt-3 text-blue-600">
            {(result.probability * 100).toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Model score for the proxy-positive class; not a calibrated dropout probability.
          </p>
        </div>
      </div>

      {/* Actionable Insights */}
      <div className="card p-6 border-l-4 border-blue-500">
        <div className="flex items-start gap-4">
          <div className="text-2xl">💡</div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-900 mb-2">How to use this result</p>
            <p className="text-slate-600 text-sm leading-relaxed">
              {isHighRisk
                ? 'Review the submitted data and investigate the conditions behind the proxy classification. This result alone does not establish that students will leave or justify an intervention.'
                : 'This record did not meet the model’s proxy-positive classification. A low result does not rule out future student attrition.'}
            </p>
          </div>
        </div>
      </div>

      {/* Toggle Technical Details */}
      <div className="mt-6">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full px-4 py-3 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all font-medium text-sm text-slate-700 flex items-center justify-between"
        >
          <span>Technical Details</span>
          <svg
            className={`w-5 h-5 transition-transform ${showDetails ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        
        {showDetails && (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <pre className="text-xs text-slate-600 overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}

export default PredictionResult
