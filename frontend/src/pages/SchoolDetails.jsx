import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { fetchSchoolDetails } from '../services/api'

function SchoolDetails() {
  const { id: schoolId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [school, setSchool] = useState(null)

  useEffect(() => {
    loadSchoolDetails()
  }, [schoolId])

  async function loadSchoolDetails() {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchSchoolDetails(schoolId)
      
      if (data.error) {
        setError(data.error)
        setSchool(null)
      } else {
        setSchool(data)
      }
      setLoading(false)
    } catch (err) {
      console.error('Error loading school details:', err)
      setError(err.message)
      setLoading(false)
    }
  }

  const formatNumber = (num) => {
    if (num === null || num === undefined) return 'N/A'
    return new Intl.NumberFormat('en-IN').format(num)
  }
  const hasEnrollment = school?.enrollment?.total > 0
  const formatEnrollment = (num) => {
    if (!hasEnrollment || num === null || num === undefined || num <= 0) return 'N/A'
    return formatNumber(num)
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600 text-lg">Loading school details...</p>
            </div>
          </div>
        </main>
      </>
    )
  }

  if (error || !school) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="card p-6">
            <button
              onClick={() => navigate('/schools')}
              className="mb-4 text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2"
            >
              ← Back to Schools
            </button>
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h2 className="text-red-800 font-semibold text-lg mb-2">School Not Found</h2>
              <p className="text-red-600">{error || `School with ID ${schoolId} not found`}</p>
              <button
                onClick={loadSchoolDetails}
                className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
              >
                Retry
              </button>
            </div>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        {/* Header with Back Button */}
        <div className="card p-6">
          <button
            onClick={() => navigate('/schools')}
            className="mb-4 text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Schools
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">School Details</h1>
              <p className="text-lg text-slate-600 mt-2">ID: {school.pseudocode}</p>
              <div className="flex items-center gap-3 mt-3">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {school.district}
                </span>
                <span className="px-3 py-1 bg-slate-100 text-slate-800 text-sm font-medium rounded-full">
                  {school.year}
                </span>
              </div>
            </div>
            
            <p className="max-w-xs text-right text-sm text-slate-500">
              Proxy-label classification is not linked to this school record.
            </p>
          </div>
        </div>

        {/* Overview Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Basic Information */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Basic Information
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-slate-500">School Category</p>
                <p className="font-medium text-slate-900">Category {school.school_category}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">School Type</p>
                <p className="font-medium text-slate-900">Type {school.school_type}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Management</p>
                <p className="font-medium text-slate-900">Code {school.management}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Location</p>
                <p className="font-medium text-slate-900">
                  {school.rural_urban === 1 ? 'Urban' : school.rural_urban === 2 ? 'Rural' : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Block</p>
                <p className="font-medium text-slate-900">{school.block || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">PIN Code</p>
                <p className="font-medium text-slate-900">{school.pincode || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Grade Range */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Grade Range
            </h2>
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <p className="text-sm text-slate-500 mb-2">Classes Offered</p>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{school.lowclass}</p>
                    <p className="text-xs text-slate-500 mt-1">Lowest</p>
                  </div>
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{school.highclass}</p>
                    <p className="text-xs text-slate-500 mt-1">Highest</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Quick Stats
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                <p className="text-xs text-blue-600 mb-1">Total Students</p>
                <p className="text-xl font-bold text-blue-900">{formatEnrollment(school.enrollment?.total)}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                <p className="text-xs text-green-600 mb-1">Teachers</p>
                <p className="text-xl font-bold text-green-900">{formatNumber(school.teachers?.total || 0)}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                <p className="text-xs text-purple-600 mb-1">Boys</p>
                <p className="text-xl font-bold text-purple-900">{formatEnrollment(school.enrollment?.boys)}</p>
              </div>
              <div className="bg-pink-50 rounded-lg p-3 border border-pink-100">
                <p className="text-xs text-pink-600 mb-1">Girls</p>
                <p className="text-xl font-bold text-pink-900">{formatEnrollment(school.enrollment?.girls)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Enrollment Details */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-5 flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Enrollment Overview
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
              <p className="text-sm text-blue-700 font-medium mb-2">Total Enrollment</p>
              <p className="text-4xl font-bold text-blue-900">{formatEnrollment(school.enrollment?.total)}</p>
              <div className="mt-4 pt-4 border-t border-blue-200">
                <div className="flex justify-between text-sm">
                  <span className="text-blue-700">Boys: {formatEnrollment(school.enrollment?.boys)}</span>
                  <span className="text-blue-700">Girls: {formatEnrollment(school.enrollment?.girls)}</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
              <p className="text-sm text-green-700 font-medium mb-2">Gender Ratio</p>
              <div className="mt-2">
                {school.enrollment?.total > 0 && school.enrollment?.boys > 0 && school.enrollment?.girls > 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-green-700">Boys</span>
                      <span className="text-lg font-bold text-green-900">
                        {((school.enrollment.boys / school.enrollment.total) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-green-200 rounded-full h-3 mb-3">
                      <div
                        className="bg-green-600 h-3 rounded-full"
                        style={{ width: `${(school.enrollment.boys / school.enrollment.total) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-green-700">Girls</span>
                      <span className="text-lg font-bold text-green-900">
                        {((school.enrollment.girls / school.enrollment.total) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-pink-200 rounded-full h-3">
                      <div
                        className="bg-pink-600 h-3 rounded-full"
                        style={{ width: `${(school.enrollment.girls / school.enrollment.total) * 100}%` }}
                      ></div>
                    </div>
                  </>
                ) : (
                  <p className="text-green-700">Complete enrollment totals are unavailable; gender split is not shown.</p>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
              <p className="text-sm text-purple-700 font-medium mb-2">Student-Teacher Ratio</p>
              <p className="text-4xl font-bold text-purple-900">
                {school.enrollment?.total > 0 && school.teachers?.total > 0
                  ? <>{Math.round(school.enrollment.total / school.teachers.total)}<span className="text-2xl">:1</span></>
                  : 'N/A'}
              </p>
              <p className="text-sm text-purple-700 mt-2">students per teacher</p>
            </div>
          </div>
        </div>

        {/* Teacher Information */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-5 flex items-center gap-2">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Teacher Information
          </h2>
          <div className="grid md:grid-cols-5 gap-4">
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <p className="text-xs text-slate-600 mb-1">Total Teachers</p>
              <p className="text-2xl font-bold text-slate-900">{school.teachers?.total || 0}</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-xs text-blue-600 mb-1">Male</p>
              <p className="text-2xl font-bold text-blue-900">{school.teachers?.male || 0}</p>
            </div>
            <div className="bg-pink-50 rounded-lg p-4 border border-pink-200">
              <p className="text-xs text-pink-600 mb-1">Female</p>
              <p className="text-2xl font-bold text-pink-900">{school.teachers?.female || 0}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-xs text-green-600 mb-1">Trained</p>
              <p className="text-2xl font-bold text-green-900">{school.teachers?.trained || 0}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <p className="text-xs text-purple-600 mb-1">Regular</p>
              <p className="text-2xl font-bold text-purple-900">{school.teachers?.regular || 0}</p>
            </div>
          </div>
        </div>

        {/* Facilities and Safety */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Facilities */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-5 flex items-center gap-2">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Facilities
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-700">Total Classrooms</span>
                <span className="font-bold text-slate-900">{school.facilities?.total_classrooms || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-700">Good Condition</span>
                <span className="font-bold text-green-600">{school.facilities?.good_condition || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-700">Needs Minor Repair</span>
                <span className="font-bold text-amber-600">{school.facilities?.minor_repair || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-700">Needs Major Repair</span>
                <span className="font-bold text-red-600">{school.facilities?.major_repair || 0}</span>
              </div>
              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${school.facilities?.electricity ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-sm text-slate-700">Electricity</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${school.facilities?.library ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-sm text-slate-700">Library</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${school.facilities?.playground ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-sm text-slate-700">Playground</span>
                </div>
              </div>
            </div>
          </div>

          {/* Safety */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-5 flex items-center gap-2">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Safety & Security
            </h2>
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className={`text-center p-4 rounded-lg border-2 ${school.safety?.boundary_wall ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
                  <svg className={`w-8 h-8 mx-auto mb-2 ${school.safety?.boundary_wall ? 'text-green-600' : 'text-red-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <p className={`text-xs font-medium ${school.safety?.boundary_wall ? 'text-green-700' : 'text-red-700'}`}>
                    Boundary Wall
                  </p>
                </div>
                <div className={`text-center p-4 rounded-lg border-2 ${school.safety?.cctv ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
                  <svg className={`w-8 h-8 mx-auto mb-2 ${school.safety?.cctv ? 'text-green-600' : 'text-red-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <p className={`text-xs font-medium ${school.safety?.cctv ? 'text-green-700' : 'text-red-700'}`}>
                    CCTV Camera
                  </p>
                </div>
                <div className={`text-center p-4 rounded-lg border-2 ${school.safety?.fire_extinguisher ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
                  <svg className={`w-8 h-8 mx-auto mb-2 ${school.safety?.fire_extinguisher ? 'text-green-600' : 'text-red-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <p className={`text-xs font-medium ${school.safety?.fire_extinguisher ? 'text-green-700' : 'text-red-700'}`}>
                    Fire Safety
                  </p>
                </div>
              </div>
              
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <p className="text-sm text-slate-600 mb-2">Selected safety items present</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-slate-200 rounded-full h-3">
                    <div
                      className="bg-green-500 h-3 rounded-full transition-all"
                      style={{ 
                        width: `${([school.safety?.boundary_wall, school.safety?.cctv, school.safety?.fire_extinguisher].filter(Boolean).length / 3) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {Math.round(([school.safety?.boundary_wall, school.safety?.cctv, school.safety?.fire_extinguisher].filter(Boolean).length / 3) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default SchoolDetails
