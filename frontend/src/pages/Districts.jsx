import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import RiskBadge from '../components/RiskBadge'
import { SkeletonCard } from '../components/Skeleton'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'
import { fetchDistricts } from '../services/api'

function Districts() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [districts, setDistricts] = useState([])
  const [sortBy, setSortBy] = useState('risk') // risk, name, schools
  const [filterRisk, setFilterRisk] = useState('all') // all, high, medium, low
  const navigate = useNavigate()

  useEffect(() => {
    loadDistricts()
  }, [])

  async function loadDistricts() {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchDistricts()
      setDistricts(data.districts || [])
      setLoading(false)
    } catch (err) {
      console.error('Error loading districts:', err)
      setError(err.message)
      setLoading(false)
    }
  }

  // Format number with commas
  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num)
  }

  // Sort districts
  const sortedDistricts = [...districts].sort((a, b) => {
    switch (sortBy) {
      case 'risk':
        return b.risk_percentage - a.risk_percentage
      case 'name':
        return a.name.localeCompare(b.name)
      case 'schools':
        return b.total_schools - a.total_schools
      default:
        return 0
    }
  })

  // Filter districts by risk level
  const filteredDistricts = sortedDistricts.filter(district => {
    if (filterRisk === 'all') return true
    return district.risk_level.toLowerCase() === filterRisk
  })

  // Calculate summary stats
  const totalSchools = districts.reduce((sum, d) => sum + d.total_schools, 0)
  const totalAtRisk = districts.reduce((sum, d) => sum + d.at_risk_schools, 0)
  const avgRisk = districts.length > 0 
    ? (districts.reduce((sum, d) => sum + d.risk_percentage, 0) / districts.length).toFixed(1)
    : 0

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          {/* Hero Skeleton */}
          <div className="mb-8">
            <div className="h-6 w-32 bg-slate-200 rounded animate-pulse mb-4"></div>
            <div className="h-12 w-64 bg-slate-200 rounded animate-pulse mb-4"></div>
            <div className="h-6 w-96 bg-slate-200 rounded animate-pulse"></div>
          </div>

          {/* Summary Skeletons */}
          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>

          {/* Cards Grid Skeleton */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </main>
      </>
    )
  }

  if (error) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <ErrorMessage
            title="Failed to Load Districts"
            message={error}
            onRetry={loadDistricts}
          />
        </main>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        {/* Header */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">District Overview</h1>
              <p className="mt-2 text-slate-600">Proxy-label summaries for districts represented in this dataset. Current coverage is Nashik only.</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Total Districts</p>
              <p className="text-3xl font-bold text-slate-900">{districts.length}</p>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Processed records</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">{formatNumber(totalSchools)}</p>
                </div>
                <svg className="w-12 h-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>

            <div className="bg-red-50 rounded-lg p-4 border border-red-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600 font-medium">Proxy-positive records</p>
                  <p className="text-2xl font-bold text-red-900 mt-1">{formatNumber(totalAtRisk)}</p>
                </div>
                <svg className="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>

            <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-600 font-medium">Mean proxy-positive share</p>
                  <p className="text-2xl font-bold text-amber-900 mt-1">{avgRisk}%</p>
                </div>
                <svg className="w-12 h-12 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Sort By */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-700">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="risk">Risk Level</option>
                <option value="name">Name</option>
                <option value="schools">Record count</option>
              </select>
            </div>

            {/* Filter by Risk */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-700">Filter:</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterRisk('all')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                    filterRisk === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterRisk('high')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                    filterRisk === 'high'
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  High Risk
                </button>
                <button
                  onClick={() => setFilterRisk('medium')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                    filterRisk === 'medium'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Medium Risk
                </button>
                <button
                  onClick={() => setFilterRisk('low')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                    filterRisk === 'low'
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Low Risk
                </button>
              </div>
            </div>

            <div className="ml-auto text-sm text-slate-600">
              Showing {filteredDistricts.length} of {districts.length} districts
            </div>
          </div>
        </div>

        {/* Districts Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDistricts.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                title="No Districts Found"
                message={
                  filterRisk !== 'all'
                    ? `No districts with ${filterRisk} risk level. Try adjusting your filters.`
                    : 'No district data is currently available.'
                }
                icon={
                  <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                }
                action={
                  filterRisk !== 'all' && (
                    <button
                      onClick={() => setFilterRisk('all')}
                      className="btn-primary"
                    >
                      Clear Filters
                    </button>
                  )
                }
              />
            </div>
          ) : (
            filteredDistricts.map((district) => (
              <div
                key={district.name}
                onClick={() => navigate(`/districts/${district.name}`)}
                className="card p-6 hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-blue-500"
              >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{district.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">Click for details</p>
                </div>
                <RiskBadge level={district.risk_level} />
              </div>

              {/* Risk Indicator */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">Proxy-positive share</span>
                  <span className="text-lg font-bold text-slate-900">{district.risk_percentage}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      district.risk_level === 'High'
                        ? 'bg-red-500'
                        : district.risk_level === 'Medium'
                        ? 'bg-amber-500'
                        : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(district.risk_percentage, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <p className="text-xs text-slate-600 mb-1">Processed records</p>
                  <p className="text-lg font-bold text-slate-900">{formatNumber(district.total_schools)}</p>
                </div>
                <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                  <p className="text-xs text-red-600 mb-1">Proxy-positive records</p>
                  <p className="text-lg font-bold text-red-900">{formatNumber(district.at_risk_schools)}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                  <p className="text-xs text-blue-600 mb-1">Available enrollment sum</p>
                  <p className="text-lg font-bold text-blue-900">
                    {district.total_students ? formatNumber(district.total_students) : 'N/A'}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                  <p className="text-xs text-green-600 mb-1">Teachers</p>
                  <p className="text-lg font-bold text-green-900">
                    {district.total_teachers ? formatNumber(district.total_teachers) : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Facility & Safety Scores */}
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">
                    Facility: <span className="font-semibold text-slate-900">{district.avg_facility_score?.toFixed(1) || 'N/A'}</span>
                  </span>
                  <span className="text-slate-600">
                    Safety: <span className="font-semibold text-slate-900">{district.avg_safety_score?.toFixed(1) || 'N/A'}</span>
                  </span>
                </div>
              </div>
            </div>
            ))
          )}
        </div>
      </main>
    </>
  )
}

export default Districts
