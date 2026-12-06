import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import ChartCard from '../components/ChartCard'
import RiskDistributionChart from '../components/charts/RiskDistributionChart'
import FacilityScoresChart from '../components/charts/FacilityScoresChart'
import TeacherDistributionChart from '../components/charts/TeacherDistributionChart'
import { fetchDashboardSummary, fetchDistrictDetails } from '../services/api'

const formatNumber = value => new Intl.NumberFormat('en-IN').format(value ?? 0)

function Analytics() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [analyticsData, setAnalyticsData] = useState(null)

  useEffect(() => {
    loadAnalyticsData()
  }, [])

  async function loadAnalyticsData() {
    try {
      setLoading(true)
      setError(null)
      const [summary, nashik] = await Promise.all([
        fetchDashboardSummary(),
        fetchDistrictDetails('NASHIK')
      ])
      setAnalyticsData({ summary, nashik })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex h-96 items-center justify-center">
            <p className="text-lg text-slate-600">Loading analytics...</p>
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
          <div className="rounded-lg border border-red-200 bg-red-50 p-6">
            <h2 className="mb-2 text-lg font-semibold text-red-800">Error loading analytics</h2>
            <p className="text-red-600">{error}</p>
            <button onClick={loadAnalyticsData} className="mt-4 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700">
              Retry
            </button>
          </div>
        </main>
      </>
    )
  }

  const summary = analyticsData?.summary
  const nashik = analyticsData?.nashik
  const proxyLabelDistribution = [
    { name: 'Proxy-positive records', value: summary?.proxy_positive_records || 0 },
    { name: 'Proxy-negative records', value: summary?.proxy_negative_records || 0 }
  ]
  const facilityScores = [
    { name: 'Facility score', score: nashik?.facilities?.avg_facility_score || 0 },
    { name: 'Facility readiness', score: nashik?.facilities?.avg_facility_readiness || 0 },
    { name: 'Safety score', score: nashik?.facilities?.avg_safety_score || 0 },
    { name: 'Safety index', score: nashik?.facilities?.avg_safety_index || 0 }
  ]
  const teacherCounts = [{
    category: 'Counts summed across records',
    male: nashik?.teachers?.male_teachers || 0,
    female: nashik?.teachers?.female_teachers || 0
  }]

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <header>
          <div className="mb-4 inline-block rounded-full bg-purple-100/60 px-4 py-2">
            <span className="text-sm font-semibold text-purple-700">Processed dataset summaries</span>
          </div>
          <h1 className="mb-4 text-4xl font-bold text-slate-900 md:text-5xl">Data Analytics</h1>
          <p className="max-w-3xl text-lg leading-relaxed text-slate-600">
            Descriptive summaries from the processed school-record dataset for Nashik District. This page does not forecast observed student dropout.
          </p>
        </header>

        <div className="card flex flex-wrap items-center justify-between gap-4 bg-blue-50 p-5">
          <p className="max-w-3xl text-sm text-blue-900">
            Coverage: Nashik District only. Values are calculated from the processed CSV. Enrollment totals are unavailable for 2025-26, so no multi-year enrollment trend is shown.
          </p>
          <button onClick={loadAnalyticsData} className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700">
            Reload summaries
          </button>
        </div>

        <section className="grid grid-cols-2 gap-6 md:grid-cols-4">
          <div className="card p-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-600">Processed records</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">{formatNumber(summary?.total_records)}</p>
            <p className="mt-1 text-xs text-slate-500">Not confirmed unique schools</p>
          </div>
          <div className="card p-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-600">Proxy-positive share</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">{(summary?.attrition_risk ?? 0).toFixed(1)}%</p>
            <p className="mt-1 text-xs text-slate-500">Generated proxy label, not observed dropout</p>
          </div>
          <div className="card p-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-600">Teacher-count sum</p>
            <p className="mt-2 text-3xl font-bold text-purple-600">{formatNumber(nashik?.teachers?.total_teachers)}</p>
            <p className="mt-1 text-xs text-slate-500">Summed across dataset records</p>
          </div>
          <div className="card p-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-600">Proxy-positive records</p>
            <p className="mt-2 text-3xl font-bold text-red-600">{formatNumber(summary?.proxy_positive_records)}</p>
            <p className="mt-1 text-xs text-slate-500">Records meeting the generated proxy rule</p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="Generated proxy-label counts">
            <RiskDistributionChart data={proxyLabelDistribution} />
          </ChartCard>
          <ChartCard title="Enrollment coverage by reporting year">
            <div className="p-5 text-sm text-slate-700">
              <p className="mb-3">Coverage is based on records with nonzero enrollment totals:</p>
              <ul className="space-y-2">
                {(summary?.year_coverage || []).map(year => (
                  <li key={year.year} className="flex justify-between gap-4">
                    <span>{year.year}</span>
                    <span>{formatNumber(year.records_with_enrollment)} of {formatNumber(year.records)} records</span>
                  </li>
                ))}
              </ul>
            </div>
          </ChartCard>
          <ChartCard title="Facility and safety aggregate scores (raw scale)">
            <FacilityScoresChart data={facilityScores} />
          </ChartCard>
          <ChartCard title="Teacher counts by gender (summed across records)">
            <TeacherDistributionChart data={teacherCounts} />
          </ChartCard>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="card border-l-4 border-blue-500 p-6">
            <h2 className="mb-3 text-lg font-bold text-slate-900">Enrollment data limits</h2>
            <p className="text-sm leading-relaxed text-slate-700">
              The 2025-26 rows have no previous- or current-period enrollment totals. This page therefore reports coverage only and does not infer a recent enrollment total, gender split, or multi-year trend.
            </p>
          </div>
          <div className="card border-l-4 border-purple-500 p-6">
            <h2 className="mb-3 text-lg font-bold text-slate-900">Proxy-label definition</h2>
            <p className="text-sm leading-relaxed text-slate-700">
              A record is proxy-positive when the generated rule flags enrollment change, teacher gap rate, or facility score. These inputs also feed the classifier, so its holdout metrics measure reproduction of this proxy rule, not prospective dropout prediction.
            </p>
          </div>
        </section>
      </main>
    </>
  )
}

export default Analytics
