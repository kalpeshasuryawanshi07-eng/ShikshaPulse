import { useState } from 'react'
import { predictAttrition } from '../services/api'

const FORM_SECTIONS = [
  {
    id: 'basic',
    title: 'Basic Information',
    icon: '🏫',
    fields: [
      { name: 'school_category', label: 'School Category Code', type: 'number', min: 1, max: 11, help: 'Encoded category from the source data (1-11)' },
      { name: 'school_type', label: 'School Type Code', type: 'number', min: 1, max: 3, help: 'Encoded type from the source data (1-3)' },
      { name: 'rural_urban', label: 'Location', type: 'select', options: [{ value: 1, label: 'Urban' }, { value: 2, label: 'Rural' }], help: 'Source-data codes: 1 urban, 2 rural' },
      { name: 'lowclass', label: 'Lowest Class', type: 'number', min: 1, max: 12, help: 'Lowest grade offered' },
      { name: 'highclass', label: 'Highest Class', type: 'number', min: 1, max: 12, help: 'Highest grade offered' },
      { name: 'management', label: 'Management Code', type: 'number', min: 1, max: 100, help: 'Encoded management type from source data' },
    ]
  },
  {
    id: 'teachers',
    title: 'Teacher Information',
    icon: '👨‍🏫',
    fields: [
      { name: 'teacher_count', label: 'Total Teachers', type: 'number', min: 0, max: 500, help: 'Total teaching staff' },
      { name: 'male_teachers', label: 'Male Teachers', type: 'number', min: 0, max: 500 },
      { name: 'female_teachers', label: 'Female Teachers', type: 'number', min: 0, max: 500 },
      { name: 'transgender_teachers', label: 'Transgender Teachers', type: 'number', min: 0, max: 50 },
      { name: 'regular_teachers', label: 'Regular Teachers', type: 'number', min: 0, max: 500 },
      { name: 'contract_teachers', label: 'Contract Teachers', type: 'number', min: 0, max: 500 },
      { name: 'part_time_teachers', label: 'Part-Time Teachers', type: 'number', min: 0, max: 500 },
      { name: 'trained_teachers', label: 'Trained Teachers', type: 'number', min: 0, max: 500 },
      { name: 'teacher_shortage', label: 'Teacher Shortage', type: 'number', min: 0, max: 100, help: 'Number of vacant positions' },
      { name: 'teacher_gap_rate', label: 'Teacher Gap Rate', type: 'number', min: 0, max: 1, step: 'any', help: 'Decimal rate from 0 to 1' },
    ]
  },
  {
    id: 'enrollment',
    title: 'Student Enrollment',
    icon: '👥',
    fields: [
      { name: 'total_students_x', label: 'Total Students (Previous Period)', type: 'number', min: 0, max: 20000 },
      { name: 'total_boys_x', label: 'Boys (Previous Period)', type: 'number', min: 0, max: 15000 },
      { name: 'total_girls_x', label: 'Girls (Previous Period)', type: 'number', min: 0, max: 15000 },
      { name: 'total_students_y', label: 'Total Students (Current Period)', type: 'number', min: 0, max: 20000 },
      { name: 'total_boys_y', label: 'Boys (Current Period)', type: 'number', min: 0, max: 15000 },
      { name: 'total_girls_y', label: 'Girls (Current Period)', type: 'number', min: 0, max: 15000 },
      { name: 'enrolment_change', label: 'Enrollment Change', type: 'number', min: -10000, max: 10000, help: 'Current-period total minus previous-period total' },
      { name: 'enrolment_growth_rate', label: 'Growth Rate', type: 'number', min: -1, max: 5, step: 'any', help: 'Decimal rate; current period minus previous period' },
    ]
  },
  {
    id: 'facilities',
    title: 'Facilities & Safety',
    icon: '🏗️',
    fields: [
      { name: 'facility_score', label: 'Facility Score', type: 'number', min: 0, max: 400, step: 'any', help: 'Summed score, not a percentage (training data max: 390)' },
      { name: 'facility_readiness', label: 'Facility Readiness', type: 'number', min: 0, max: 40, step: 'any', help: 'Derived score, not a percentage (training data max: 39)' },
      { name: 'safety_score', label: 'Safety Score', type: 'number', min: 0, max: 25, step: 'any', help: 'Summed score (training data max: 23)' },
      { name: 'safety_index', label: 'Safety Index', type: 'number', min: 0, max: 3, step: 'any', help: 'Derived index (training data max: 2.3)' },
    ]
  }
]

const FORM_FIELDS = FORM_SECTIONS.flatMap(section => section.fields)

function PredictionForm({ onPredictionResult, onLoading }) {
  const [formData, setFormData] = useState(
    Object.fromEntries(FORM_FIELDS.map(field => [field.name, '']))
  )
  const [error, setError] = useState('')
  const [validationErrors, setValidationErrors] = useState({})
  const [viewMode, setViewMode] = useState('sections') // 'sections' or 'all'
  const [activeSection, setActiveSection] = useState(0)

  const validateField = (name, value) => {
    const field = FORM_FIELDS.find(f => f.name === name)
    if (!field) return null
    if (value === '' || value === null || Number.isNaN(Number(value))) {
      return 'Enter a value'
    }

    if (value < field.min || value > field.max) {
      return `Must be between ${field.min} and ${field.max}`
    }

    // Custom validations
    if (name === 'highclass' && value < formData.lowclass) {
      return 'Highest class must be >= lowest class'
    }
    if (name === 'lowclass' && value > formData.highclass) {
      return 'Lowest class must be <= highest class'
    }
    if (name === 'male_teachers' || name === 'female_teachers' || name === 'transgender_teachers') {
      const total = (name === 'male_teachers' ? value : formData.male_teachers) +
                    (name === 'female_teachers' ? value : formData.female_teachers) +
                    (name === 'transgender_teachers' ? value : formData.transgender_teachers)
      if (total > formData.teacher_count) {
        return 'Sum of gender teachers cannot exceed total'
      }
    }
    if (name === 'total_boys_x' || name === 'total_girls_x') {
      const sum = (name === 'total_boys_x' ? value : formData.total_boys_x) +
                  (name === 'total_girls_x' ? value : formData.total_girls_x)
      if (sum > formData.total_students_x) {
        return 'Boys + Girls cannot exceed total students'
      }
    }
    if (name === 'total_boys_y' || name === 'total_girls_y') {
      const sum = (name === 'total_boys_y' ? value : formData.total_boys_y) +
                  (name === 'total_girls_y' ? value : formData.total_girls_y)
      if (sum > formData.total_students_y) {
        return 'Boys + Girls cannot exceed total students'
      }
    }

    return null
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    const numValue = value === '' ? '' : parseFloat(value)
    
    setFormData(prev => ({
      ...prev,
      [name]: numValue,
    }))

    // Validate on change
    const error = validateField(name, numValue)
    setValidationErrors(prev => ({
      ...prev,
      [name]: error
    }))
    onPredictionResult(null)
  }

  const handlePreFill = (scenario = 'stable') => {
    const scenarios = {
      stable: {
        school_category: 3,
        school_type: 3,
        rural_urban: 2,
        lowclass: 1,
        highclass: 12,
        management: 5,
        teacher_count: 16,
        male_teachers: 0,
        female_teachers: 16,
        transgender_teachers: 0.0,
        regular_teachers: 16,
        contract_teachers: 0,
        part_time_teachers: 0.0,
        trained_teachers: 13,
        total_students_x: 169,
        total_boys_x: 106,
        total_girls_x: 63,
        total_students_y: 164,
        total_boys_y: 103,
        total_girls_y: 61,
        enrolment_change: -5,
        enrolment_growth_rate: -0.029585798816568,
        teacher_shortage: 0,
        teacher_gap_rate: 0,
        facility_score: 148.88888888888889,
        facility_readiness: 14.88888888888889,
        safety_score: 12,
        safety_index: 1.2,
      },
      risky: {
        school_category: 3,
        school_type: 3,
        rural_urban: 2,
        lowclass: 5,
        highclass: 12,
        management: 4,
        teacher_count: 154,
        male_teachers: 68,
        female_teachers: 86,
        transgender_teachers: 0.0,
        regular_teachers: 99,
        contract_teachers: 55,
        part_time_teachers: 0.0,
        trained_teachers: 128,
        total_students_x: 17697,
        total_boys_x: 10052,
        total_girls_x: 7645,
        total_students_y: 8180,
        total_boys_y: 4697,
        total_girls_y: 3483,
        enrolment_change: -9517,
        enrolment_growth_rate: -0.537774764084308,
        teacher_shortage: 55,
        teacher_gap_rate: 0.3571428571428571,
        facility_score: 135.55555555555554,
        facility_readiness: 13.555555555555554,
        safety_score: 12,
        safety_index: 1.2,
      }
    }

    setFormData(scenarios[scenario])
    setError('')
    setValidationErrors({})
    onPredictionResult(null)
  }

  const validateForm = () => {
    const errors = {}
    FORM_FIELDS.forEach(field => {
      const error = validateField(field.name, formData[field.name])
      if (error) errors[field.name] = error
    })

    if (!errors.total_students_x && !errors.total_students_y && !errors.enrolment_change) {
      const expectedChange = formData.total_students_y - formData.total_students_x
      if (Math.abs(formData.enrolment_change - expectedChange) > 1) {
        errors.enrolment_change = 'Must equal current-period enrollment minus previous-period enrollment'
      }

      if (!errors.enrolment_growth_rate) {
        const expectedGrowthRate = formData.total_students_x > 0
          ? expectedChange / formData.total_students_x
          : 0
        if (Math.abs(formData.enrolment_growth_rate - expectedGrowthRate) > 0.01) {
          errors.enrolment_growth_rate = 'Must match the enrollment change divided by previous-period enrollment'
        }
      }
    }

    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    // Validate all fields
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      setError('Please fix validation errors before submitting')
      return
    }

    try {
      onLoading(true)
      const result = await predictAttrition(formData)
      onPredictionResult(result)
      onLoading(false)
    } catch (err) {
      setError(err.message || 'Failed to get prediction. Please try again.')
      onLoading(false)
    }
  }

  const handleReset = () => {
    setFormData(Object.fromEntries(FORM_FIELDS.map(field => [field.name, ''])))
    setError('')
    setValidationErrors({})
    onPredictionResult(null)
  }

  const currentSection = FORM_SECTIONS[activeSection]
  const progress = ((activeSection + 1) / FORM_SECTIONS.length) * 100

  const renderField = (field) => {
    const hasError = validationErrors[field.name]
    
    if (field.type === 'select') {
      return (
        <select
          name={field.name}
          value={formData[field.name]}
          onChange={handleChange}
          className={`w-full px-4 py-2.5 rounded-xl border ${
            hasError ? 'border-red-500 bg-red-50' : 'border-slate-200 bg-white/50'
          } backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900`}
        >
          <option value="" disabled>Select location</option>
          {field.options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      )
    }

    return (
      <input
        type={field.type}
        name={field.name}
        value={formData[field.name]}
        placeholder="Enter value"
        onChange={handleChange}
        min={field.min}
        max={field.max}
        step={field.step || 1}
        className={`w-full px-4 py-2.5 rounded-xl border ${
          hasError ? 'border-red-500 bg-red-50' : 'border-slate-200 bg-white/50'
        } backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 placeholder-slate-400`}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* View Mode Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode('sections')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              viewMode === 'sections'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            📋 Step-by-Step
          </button>
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              viewMode === 'all'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            📝 All Fields
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handlePreFill('stable')}
            className="btn-secondary group text-sm"
            title="Load a real low-proxy-risk record from the dataset"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"/>
            </svg>
            Low proxy-risk sample
          </button>
          <button
            type="button"
            onClick={() => handlePreFill('risky')}
            className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-all font-medium text-sm flex items-center gap-2"
            title="Load a real high-proxy-risk record from the dataset"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"/>
            </svg>
            High proxy-risk sample
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-all font-medium text-sm flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50/80 backdrop-blur-sm border border-red-200/50 text-red-700 text-sm font-medium flex items-start gap-2">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"/>
          </svg>
          <div>
            <p className="font-semibold">Validation Error</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Section View */}
      {viewMode === 'sections' && (
        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="bg-slate-100 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          {/* Section Navigation */}
          <div className="flex items-center justify-center gap-2">
            {FORM_SECTIONS.map((section, idx) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(idx)}
                className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${
                  activeSection === idx
                    ? 'bg-blue-600 text-white shadow-lg scale-105'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {section.icon} {section.title}
              </button>
            ))}
          </div>

          {/* Current Section Fields */}
          <div className="card p-6 bg-gradient-to-br from-blue-50/50 to-white">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <span className="text-3xl">{currentSection.icon}</span>
              {currentSection.title}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {currentSection.fields.map(field => (
                <div key={field.name} className="group">
                  <label className="block text-sm font-semibold text-slate-700 mb-2 group-hover:text-slate-900 transition-colors">
                    {field.label}
                    {field.help && (
                      <span className="text-xs font-normal text-slate-500 ml-2">({field.help})</span>
                    )}
                  </label>
                  {renderField(field)}
                  {validationErrors[field.name] && (
                    <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"/>
                      </svg>
                      {validationErrors[field.name]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Section Navigation Buttons */}
            <div className="flex items-center justify-between mt-6">
              <button
                type="button"
                onClick={() => setActiveSection(Math.max(0, activeSection - 1))}
                disabled={activeSection === 0}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </button>
              
              {activeSection < FORM_SECTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveSection(Math.min(FORM_SECTIONS.length - 1, activeSection + 1))}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium flex items-center gap-2"
                >
                  Next
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn-primary group px-8"
                >
                  <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM15.657 14.243a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM11 17a1 1 0 102 0v-1a1 1 0 10-2 0v1zM5.757 15.657a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM2 10a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.757 4.343a1 1 0 00-1.414 1.414l.707.707a1 1 0 001.414-1.414l-.707-.707z" />
                  </svg>
                  Run Proxy-Risk Screening
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* All Fields View */}
      {viewMode === 'all' && (
        <div className="space-y-8">
          {FORM_SECTIONS.map(section => (
            <div key={section.id} className="card p-6 bg-gradient-to-br from-slate-50 to-white">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">{section.icon}</span>
                {section.title}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.fields.map(field => (
                  <div key={field.name} className="group">
                    <label className="block text-sm font-semibold text-slate-700 mb-2 group-hover:text-slate-900 transition-colors">
                      {field.label}
                      {field.help && (
                        <span className="text-xs font-normal text-slate-500 ml-1">({field.help})</span>
                      )}
                    </label>
                    {renderField(field)}
                    {validationErrors[field.name] && (
                      <p className="mt-1 text-xs text-red-600 font-medium">{validationErrors[field.name]}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              className="btn-primary group px-12 py-4 text-lg"
            >
              <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM15.657 14.243a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM11 17a1 1 0 102 0v-1a1 1 0 10-2 0v1zM5.757 15.657a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM2 10a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.757 4.343a1 1 0 00-1.414 1.414l.707.707a1 1 0 001.414-1.414l-.707-.707z" />
              </svg>
              Run Proxy-Risk Screening
            </button>
          </div>
        </div>
      )}
    </form>
  )
}

export default PredictionForm
