import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import RiskBadge from '../components/RiskBadge'
import { fetchSchools, fetchSchoolRankings } from '../services/api'

function Schools() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [schools, setSchools] = useState([])
  const [rankings, setRankings] = useState([])
  const [viewMode, setViewMode] = useState('list') // list or rankings
  const [rankingCriteria, setRankingCriteria] = useState('enrollment') // enrollment, risk, quality
  const [filterDistrict, setFilterDistrict] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalSchools, setTotalSchools] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [sortColumn, setSortColumn] = useState('enrollment')
  const [sortDirection, setSortDirection] = useState('desc')
  const navigate = useNavigate()

  const itemsPerPage = 20

  useEffect(() => {
    if (viewMode === 'list') {
      loadSchools()
    } else {
      loadRankings()
    }
  }, [currentPage, filterDistrict, viewMode, rankingCriteria])

  async function loadSchools() {
    try {
      setLoading(true)
      setError(null)
      
      const params = {
        limit: itemsPerPage,
        offset: (currentPage - 1) * itemsPerPage
      }
      
      if (filterDistrict !== 'all') {
        params.district = filterDistrict
      }
      
      const data = await fetchSchools(params)
      setSchools(data.schools || [])
      setTotalSchools(data.total || 0)
      setHasMore(data.has_more || false)
      setLoading(false)
    } catch (err) {
      console.error('Error loading schools:', err)
      setError(err.message)
      setLoading(false)
    }
  }

  async function loadRankings() {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchSchoolRankings(50, rankingCriteria)
      setRankings(data.rankings || [])
      setLoading(false)
    } catch (err) {
      console.error('Error loading rankings:', err)
      setError(err.message)
      setLoading(false)
    }
  }

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num)
  }

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('desc')
    }
  }

  const sortedSchools = [...schools].sort((a, b) => {
    let comparison = 0
    switch (sortColumn) {
      case 'enrollment':
        comparison = a.enrollment - b.enrollment
        break
      case 'teachers':
        comparison = a.teachers - b.teachers
        break
      case 'district':
        comparison = a.district.localeCompare(b.district)
        break
      default:
        comparison = 0
    }
    return sortDirection === 'asc' ? comparison : -comparison
  })

  if (loading && schools.length === 0) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600 text-lg">Loading schools...</p>
            </div>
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
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-red-800 font-semibold text-lg mb-2">Error Loading Schools</h2>
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => viewMode === 'list' ? loadSchools() : loadRankings()}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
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
              <h1 className="text-3xl font-bold text-slate-900">Schools Overview</h1>
              <p className="mt-2 text-slate-600">Review processed school records and generated proxy-label results for Nashik District. A record is not necessarily a unique school.</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Records matching current view</p>
              <p className="text-3xl font-bold text-slate-900">{formatNumber(totalSchools)}</p>
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => {
                setViewMode('list')
                setCurrentPage(1)
              }}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                List View
              </span>
            </button>
            <button
              onClick={() => setViewMode('rankings')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                viewMode === 'rankings'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Rankings
              </span>
            </button>
          </div>
        </div>

        {/* Filters */}
        {viewMode === 'list' && (
          <div className="card p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-slate-700">District:</label>
                <select
                  value={filterDistrict}
                  onChange={(e) => {
                    setFilterDistrict(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Districts</option>
                  <option value="NASHIK">NASHIK</option>
                </select>
              </div>

              <div className="ml-auto text-sm text-slate-600">
                Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, totalSchools)} of {formatNumber(totalSchools)}
              </div>
            </div>
          </div>
        )}

        {/* Rankings Criteria */}
        {viewMode === 'rankings' && (
          <div className="card p-4">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-slate-700">Rank by:</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setRankingCriteria('enrollment')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    rankingCriteria === 'enrollment'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Enrollment
                </button>
                <button
                  onClick={() => setRankingCriteria('quality')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    rankingCriteria === 'quality'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Facility readiness
                </button>
                <button
                  onClick={() => setRankingCriteria('risk')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    rankingCriteria === 'risk'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Proxy-positive first
                </button>
              </div>
              <div className="ml-auto text-sm text-slate-600">
                Top {rankings.length} records
              </div>
            </div>
          </div>
        )}

        {/* Schools Table - List View */}
        {viewMode === 'list' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      School ID
                    </th>
                    <th
                      onClick={() => handleSort('district')}
                      className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                    >
                      <div className="flex items-center gap-1">
                        District
                        {sortColumn === 'district' && (
                          <svg className={`w-4 h-4 transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                          </svg>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('enrollment')}
                      className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                    >
                      <div className="flex items-center gap-1">
                        Enrollment
                        {sortColumn === 'enrollment' && (
                          <svg className={`w-4 h-4 transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                          </svg>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('teachers')}
                      className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                    >
                      <div className="flex items-center gap-1">
                        Teachers
                        {sortColumn === 'teachers' && (
                          <svg className={`w-4 h-4 transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                          </svg>
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Year
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {sortedSchools.map((school) => (
                    <tr
                      key={school.pseudocode}
                      className="hover:bg-slate-50 cursor-pointer transition"
                      onClick={() => navigate(`/schools/${school.pseudocode}`)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">{school.pseudocode}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">{school.district}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-slate-900">
                          {school.enrollment > 0 ? formatNumber(school.enrollment) : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">{school.teachers}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                          Type {school.school_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {school.year}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <button className="text-blue-600 hover:text-blue-800 font-medium">
                          View Details →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {currentPage} of {Math.ceil(totalSchools / itemsPerPage)}
              </span>
              <button
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={!hasMore}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Rankings View */}
        {viewMode === 'rankings' && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                      District
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                      Enrollment
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                      Teachers
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                      Facility readiness score (raw scale)
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                      Generated proxy label
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {rankings.map((school) => (
                    <tr
                      key={school.rank}
                      className="hover:bg-slate-50 transition"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {school.rank <= 3 && (
                            <span className="mr-2 text-2xl">
                              {school.rank === 1 ? '🥇' : school.rank === 2 ? '🥈' : '🥉'}
                            </span>
                          )}
                          <span className="text-lg font-bold text-slate-900">#{school.rank}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">{school.district}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-blue-600">
                          {school.enrollment > 0 ? formatNumber(school.enrollment) : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">{school.teachers}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-slate-900">{school.facility_score.toFixed(2)}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <RiskBadge level={school.attrition_flag === 1 ? 'Proxy-positive' : 'Proxy-negative'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </>
  )
}

export default Schools
