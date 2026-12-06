/**
 * Example Component - Demonstrates API Integration Usage
 * 
 * This component shows how to use the API service functions
 * in React components with proper error handling and loading states.
 */

import { useState, useEffect } from 'react'
import {
  fetchDashboardSummary,
  fetchDistrictDetails,
  fetchSchools,
  predictAttrition,
  fetchSchoolRankings
} from '../services/api'

export default function ExampleAPIUsage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dashboardData, setDashboardData] = useState(null)
  const [districtData, setDistrictData] = useState(null)
  const [schools, setSchools] = useState([])
  const [rankings, setRankings] = useState([])
  const [prediction, setPrediction] = useState(null)

  // Load data on component mount
  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      setLoading(true)
      setError(null)

      // Fetch multiple endpoints in parallel
      const [summary, district, schoolsList, topRankings] = await Promise.all([
        fetchDashboardSummary(),
        fetchDistrictDetails('NASHIK'),
        fetchSchools({ limit: 10 }),
        fetchSchoolRankings(5, 'enrollment')
      ])

      setDashboardData(summary)
      setDistrictData(district)
      setSchools(schoolsList.schools)
      setRankings(topRankings.rankings)

      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  async function handlePredict() {
    try {
      // Example prediction data
      const schoolData = {
        school_category: 1,
        school_type: 3,
        rural_urban: 2,
        lowclass: 1,
        highclass: 4,
        management: 3,
        teacher_count: 4,
        male_teachers: 3,
        female_teachers: 1,
        transgender_teachers: 0,
        regular_teachers: 4,
        contract_teachers: 0,
        part_time_teachers: 0,
        trained_teachers: 4,
        total_students_x: 159,
        total_boys_x: 79,
        total_girls_x: 80,
        total_students_y: 144,
        total_boys_y: 71,
        total_girls_y: 73,
        enrolment_change: -15,
        enrolment_growth_rate: -0.094,
        teacher_shortage: 0,
        teacher_gap_rate: 0,
        facility_score: 22.22,
        facility_readiness: 2.22,
        safety_score: 12,
        safety_index: 1.2
      }

      const result = await predictAttrition(schoolData)
      setPrediction(result)
    } catch (err) {
      alert(`Prediction failed: ${err.message}`)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h2 className="text-red-800 font-semibold text-lg mb-2">Error Loading Data</h2>
          <p className="text-red-600">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">
        ShikshaPulse API Integration Example
      </h1>

      {/* Dashboard Summary */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Dashboard Summary</h2>
        {dashboardData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="text-blue-600 text-sm font-medium">Total Schools</div>
              <div className="text-3xl font-bold text-blue-800">{dashboardData.total_schools}</div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="text-red-600 text-sm font-medium">Attrition Risk</div>
              <div className="text-3xl font-bold text-red-800">{dashboardData.attrition_risk}%</div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="text-green-600 text-sm font-medium">Quality Index</div>
              <div className="text-3xl font-bold text-green-800">{dashboardData.quality_index}</div>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="text-orange-600 text-sm font-medium">Critical Districts</div>
              <div className="text-3xl font-bold text-orange-800">{dashboardData.critical_districts}</div>
            </div>
          </div>
        )}
      </section>

      {/* District Details */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">District: {districtData?.name}</h2>
        {districtData && (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="text-gray-600 text-sm">Total Schools</div>
                <div className="text-2xl font-bold">{districtData.total_schools}</div>
              </div>
              <div>
                <div className="text-gray-600 text-sm">At-Risk Schools</div>
                <div className="text-2xl font-bold text-red-600">{districtData.at_risk_schools}</div>
              </div>
              <div>
                <div className="text-gray-600 text-sm">Risk Level</div>
                <div className={`text-2xl font-bold ${
                  districtData.risk_level === 'High' ? 'text-red-600' :
                  districtData.risk_level === 'Medium' ? 'text-orange-600' :
                  'text-green-600'
                }`}>
                  {districtData.risk_level}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Top Schools by Enrollment */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Top Schools by Enrollment</h2>
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">District</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enrollment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teachers</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Risk</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rankings.map((school) => (
                <tr key={school.rank}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{school.rank}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.district}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.enrollment}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.teachers}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      school.attrition_flag === 1 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {school.attrition_flag === 1 ? 'High Risk' : 'Low Risk'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Prediction Example */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Attrition Prediction</h2>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <button
            onClick={handlePredict}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Run Sample Prediction
          </button>
          {prediction && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-gray-600 text-sm">Prediction</div>
                  <div className="text-xl font-bold">{prediction.attrition_prediction}</div>
                </div>
                <div>
                  <div className="text-gray-600 text-sm">Risk Level</div>
                  <div className={`text-xl font-bold ${
                    prediction.risk_level === 'High Risk' ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {prediction.risk_level}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600 text-sm">Probability</div>
                  <div className="text-xl font-bold">{(prediction.probability * 100).toFixed(2)}%</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recent Schools */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Recent Schools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schools.slice(0, 6).map((school) => (
            <div key={school.pseudocode} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="font-semibold text-gray-800 mb-2">School {school.pseudocode}</div>
              <div className="text-sm text-gray-600 space-y-1">
                <div>District: {school.district}</div>
                <div>Enrollment: {school.enrollment}</div>
                <div>Teachers: {school.teachers}</div>
                <div>Year: {school.year}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
