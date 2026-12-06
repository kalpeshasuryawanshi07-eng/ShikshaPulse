import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import RiskBadge from '../components/RiskBadge'
import ProgressBar from '../components/ProgressBar'
import ChartCard from '../components/ChartCard'
import RiskDistributionChart from '../components/charts/RiskDistributionChart'
import FacilityScoresChart from '../components/charts/FacilityScoresChart'
import TeacherDistributionChart from '../components/charts/TeacherDistributionChart'
import { SkeletonCard, SkeletonChart } from '../components/Skeleton'
import ErrorMessage from '../components/ErrorMessage'
import { fetchDashboardSummary, fetchDistrictDetails } from '../services/api'

function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dashboardData, setDashboardData] = useState(null)
  const [districtDetails, setDistrictDetails] = useState(null)

  useEffect(() => {
    loadDashboardData()
  }, [])

  async function loadDashboardData() {
    try {
      setLoading(true)
      setError(null)

      // Fetch dashboard summary and district details in parallel
      const [summaryData, nashikData] = await Promise.all([
        fetchDashboardSummary(),
        fetchDistrictDetails('NASHIK')
      ])

      setDashboardData(summaryData)
      setDistrictDetails(nashikData)
      setLoading(false)
    } catch (err) {
      console.error('Error loading dashboard data:', err)
      setError(err.message)
      setLoading(false)
    }
  }

  // Format number with commas
  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num)
  }

  // Prepare chart data
  const prepareChartData = () => {
    if (!dashboardData || !districtDetails) return null

    const proxyLabelDistribution = [
      { name: 'Proxy-positive records', value: dashboardData.proxy_positive_records || 0 },
      { name: 'Proxy-negative records', value: dashboardData.proxy_negative_records || 0 }
    ]

    // Facility Scores Data
    const facilityScoresData = [
      { 
        name: 'Facility score',
        score: districtDetails?.facilities?.avg_facility_score || 0
      },
      { 
        name: 'Facility readiness',
        score: districtDetails?.facilities?.avg_facility_readiness || 0
      },
      { 
        name: 'Safety score',
        score: districtDetails?.facilities?.avg_safety_score || 0
      },
      { 
        name: 'Safety index',
        score: districtDetails?.facilities?.avg_safety_index || 0
      }
    ]

    // Teacher Distribution Data
    const teacherDistributionData = [
      {
        category: 'Counts summed across records',
        male: districtDetails?.teachers?.male_teachers || 0,
        female: districtDetails?.teachers?.female_teachers || 0
      }
    ]

    return {
      proxyLabelDistribution,
      facilityScores: facilityScoresData,
      teacherDistribution: teacherDistributionData
    }
  }

  const chartData = prepareChartData()

  // Loading state
  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
          {/* Hero Skeleton */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl">
            <div className="h-8 w-64 bg-white/20 rounded animate-pulse mb-2"></div>
            <div className="h-6 w-96 bg-white/10 rounded animate-pulse"></div>
          </div>

          {/* Stats Skeletons */}
          <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </section>

          {/* Main Content Skeletons */}
          <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
            <SkeletonCard />
            <SkeletonCard />
          </section>

          {/* Charts Skeletons */}
          <section className="grid gap-6 lg:grid-cols-2">
            <SkeletonChart />
            <SkeletonChart />
          </section>
        </main>
      </>
    )
  }

  // Error state
  if (error) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
          <ErrorMessage
            title="Failed to Load Dashboard"
            message={error}
            onRetry={loadDashboardData}
          />
        </main>
      </>
    )
  }

  const proxyNegativeRate = dashboardData ? (100 - dashboardData.attrition_risk).toFixed(1) : 0

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl">
          <h1 className="text-3xl font-bold mb-2">ShikshaPulse Dashboard</h1>
          <p className="text-blue-100 text-lg">Processed school records and proxy-label summaries for Nashik District</p>
          <div className="mt-4 flex items-center gap-2">
            <div className="h-3 w-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-blue-100">Loaded from processed CSV data • Not a live feed</span>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard 
            title="Processed Records"
            value={formatNumber(dashboardData?.total_records || 0)}
            change="Nashik district dataset"
            tone="blue" 
          />
          <StatCard 
            title="Proxy-positive share"
            value={`${dashboardData?.attrition_risk || 0}%`}
            change={`${formatNumber(dashboardData?.proxy_positive_records || 0)} records`}
            tone="amber" 
          />
          <StatCard 
            title="Mean facility readiness"
            value={districtDetails?.facilities?.avg_facility_readiness?.toFixed(2) || 'N/A'}
            change="Dataset score; not a percentage"
            tone="green" 
          />
          <StatCard 
            title="Districts >70% proxy-positive"
            value={String(dashboardData?.critical_districts || 0).padStart(2, '0')}
            change={`${dashboardData?.districts?.length || 0} district in dataset`}
            tone="red" 
          />
        </section>

        {/* Main Content Grid */}
        <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
          {/* Dataset overview */}
          <div className="card p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Nashik Dataset Overview</h2>
              <span className="text-sm text-slate-500">Reporting years: 2023-24 to 2025-26</span>
            </div>
            
            {/* District Summary Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                <p className="text-sm text-blue-600 font-medium">Previous-period enrollment sum (available records)</p>
                <p className="text-2xl font-bold text-blue-900 mt-1">
                  {districtDetails?.enrollment?.total_students 
                    ? formatNumber(districtDetails.enrollment.total_students) 
                    : 'N/A'}
                </p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                <p className="text-sm text-green-600 font-medium">Teacher-count sum across records</p>
                <p className="text-2xl font-bold text-green-900 mt-1">
                  {districtDetails?.teachers?.total_teachers 
                    ? formatNumber(districtDetails.teachers.total_teachers) 
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Placeholder for map or chart */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-8 border border-slate-200">
              <div className="text-center">
                <svg className="w-24 h-24 mx-auto text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                <p className="mt-4 text-slate-600 font-medium">Single-district dataset</p>
                <p className="text-sm text-slate-500 mt-1">No geographic boundary data is included for a map.</p>
              </div>
            </div>
          </div>

          {/* District Risk Snapshot */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-1">Proxy-positive share by district</h2>
            <p className="text-sm text-slate-500 mb-5">Share of records marked positive by the generated proxy label</p>
            
            <div className="space-y-5">
              {dashboardData?.districts && dashboardData.districts.length > 0 ? (
                dashboardData.districts.slice(0, 5).map((district) => (
                  <div key={district.name}>
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <span className="font-medium text-slate-700">{district.name}</span>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatNumber(district.at_risk_schools)} / {formatNumber(district.total_schools)} proxy-positive
                        </p>
                      </div>
                      <RiskBadge level={district.level} />
                    </div>
                    <ProgressBar 
                      value={district.risk} 
                      color={district.level === 'High' ? 'bg-red-500' : district.level === 'Low' ? 'bg-emerald-500' : 'bg-amber-500'} 
                    />
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <p>No district data available</p>
                </div>
              )}
            </div>

            {dashboardData?.districts && dashboardData.districts.length > 5 && (
              <button className="mt-6 w-full py-2 text-sm text-blue-600 hover:text-blue-700 font-medium hover:bg-blue-50 rounded-lg transition">
                View All Districts →
              </button>
            )}
          </div>
        </section>

        {/* Additional Metrics */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-slate-900">Mean enrollment growth rate</h3>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {districtDetails?.enrollment?.avg_growth_rate !== null && districtDetails?.enrollment?.avg_growth_rate !== undefined
                ? `${districtDetails.enrollment.avg_growth_rate.toFixed(1)}%`
                : 'N/A'}
            </p>
            <p className="mt-2 text-sm text-slate-500">Mean for records with both period totals available</p>
            {districtDetails?.enrollment?.avg_growth_rate < 0 && (
              <div className="mt-3 bg-red-50 border border-red-200 rounded px-3 py-2">
                <p className="text-xs text-red-700">The available records have a negative mean growth rate.</p>
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-semibold text-slate-900">Mean facility readiness score</h3>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {districtDetails?.facilities?.avg_facility_readiness?.toFixed(2) || 'N/A'}
            </p>
            <p className="mt-2 text-sm text-slate-500">Derived dataset score; not a percentage</p>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-semibold text-slate-900">Proxy-negative share</h3>
            <p className="mt-3 text-3xl font-bold text-slate-900">{proxyNegativeRate}%</p>
            <p className="mt-2 text-sm text-slate-500">Records not marked positive by the generated proxy label; not a retention rate</p>
          </div>
        </section>

        {/* Data Visualization Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Data Visualizations</h2>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
              📊 Processed dataset summaries
            </span>
          </div>

          {/* Charts Grid - Row 1 */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Proxy-label distribution across records">
              <RiskDistributionChart data={chartData?.proxyLabelDistribution} />
            </ChartCard>

            <ChartCard title="Enrollment data coverage by reporting year">
              <div className="p-5 text-sm text-slate-600">
                <p className="mb-3">An enrollment trend is omitted because the latest reporting-year records have no previous- or current-period student totals.</p>
                <ul className="space-y-2">
                  {(dashboardData?.year_coverage || []).map(year => (
                    <li key={year.year} className="flex justify-between gap-4">
                      <span>{year.year}</span>
                      <span>{formatNumber(year.records_with_enrollment)} of {formatNumber(year.records)} records have enrollment totals</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>

          {/* Charts Grid - Row 2 */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Facility & Safety Scores">
              <FacilityScoresChart data={chartData?.facilityScores} />
            </ChartCard>

            <ChartCard title="Teacher counts by gender (summed across records)">
              <TeacherDistributionChart data={chartData?.teacherDistribution} />
            </ChartCard>
          </div>

          {/* Insights Panel */}
          <div className="card p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
            <div className="flex items-start gap-4">
              <div className="text-3xl">💡</div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-blue-900 mb-2">How to interpret this dashboard</h3>
                <p className="text-sm leading-relaxed text-blue-800">
                  The dataset contains records for Nashik District only. The positive label is a proxy derived from enrollment change, teacher gap rate, and facility score; it is not an observed student-dropout outcome. Enrollment totals for 2025-26 are missing, so yearly enrollment trends are not presented.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Data Refresh Info */}
        <div className="text-center text-sm text-slate-500">
          <p>Values are calculated from the processed CSV dataset; this is not a live data feed.</p>
        </div>
      </main>
    </>
  )
}

export default Dashboard
