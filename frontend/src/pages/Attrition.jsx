import { useState } from 'react'
import Navbar from '../components/Navbar'
import PredictionForm from '../components/PredictionForm'
import PredictionResult from '../components/PredictionResult'

function Attrition() {
  const [predictionResult, setPredictionResult] = useState(null)
  const [loading, setLoading] = useState(false)

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="inline-block mb-4 px-4 py-2 bg-blue-100/60 rounded-full">
            <span className="text-sm font-semibold text-blue-700">🔎 Model-based screening</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent mb-4">
            School Risk Screening
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
            Explore a model-based screening result from school enrollment, staffing, facility, and safety data. This prototype does not forecast independently observed future student dropout.
          </p>
        </div>

        <div className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
          <h2 className="text-lg font-bold">Important: this is a proxy-risk classifier</h2>
          <p className="mt-2 text-sm leading-relaxed">
            The dataset label is marked high risk when enrollment change is below -10, teacher gap rate is above 0.4, or facility score is below 50. These same inputs are used by the model, so the reported test scores measure reproduction of this rule—not verified prediction of future dropout.
          </p>
        </div>

        {/* Prediction Form */}
        <div className="card p-6 mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Enter School Details</h2>
          <PredictionForm 
            onPredictionResult={setPredictionResult}
            onLoading={setLoading}
          />
          
          {loading && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-400 border-t-blue-600 rounded-full animate-spin"></div>
                Processing prediction...
              </div>
            </div>
          )}
        </div>

        {/* Prediction Result */}
        {predictionResult && !loading && (
          <div className="card p-6">
            <PredictionResult result={predictionResult} loading={loading} />
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6 bg-blue-50 border border-blue-200">
            <h3 className="text-lg font-bold text-blue-900 mb-3">How to Use</h3>
            <ul className="text-blue-800 space-y-2 text-sm">
              <li>• Enter values from one school and the same two reporting periods</li>
              <li>• Or load a sample record taken from the processed dataset</li>
              <li>• Submit to see the model's proxy-risk class and score</li>
              <li>• Verify source data and local context before acting on the result</li>
            </ul>
          </div>

          <div className="card p-6 bg-green-50 border border-green-200">
            <h3 className="text-lg font-bold text-green-900 mb-3">Dataset and internal evaluation</h3>
            <p className="text-sm text-green-900">
              16,709 records: 15,930 proxy-positive (95.3%) and 779 proxy-negative (4.7%). The internal random holdout contains 3,342 records.
            </p>
            <details className="mt-3 text-sm text-green-900">
              <summary className="cursor-pointer font-semibold">Show holdout metrics</summary>
              <ul className="mt-2 space-y-1">
                <li>Accuracy: 99.97%</li>
                <li>Precision: 99.97%</li>
                <li>Recall: 100.00%</li>
                <li>F1 score: 99.98%</li>
                <li>ROC-AUC: 1.00</li>
              </ul>
              <p className="mt-2">
                These are random-split results for the proxy label defined above, not prospective or independent validation of future school attrition.
              </p>
            </details>
          </div>
        </div>
      </main>
    </>
  )
}

export default Attrition
