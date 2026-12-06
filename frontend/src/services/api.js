const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// Helper function for API calls with error handling
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options)
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || `API error: ${response.statusText}`)
    }
    return await response.json()
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error)
    throw error
  }
}

// ============================================================================
// ANALYTICS ENDPOINTS
// ============================================================================

/**
 * Get dashboard summary with overall metrics
 * @returns {Promise<Object>} Dashboard summary data
 */
export async function fetchDashboardSummary() {
  return apiCall('/analytics/summary')
}

/**
 * Get list of all districts with summary stats
 * @returns {Promise<Object>} Districts list with metrics
 */
export async function fetchAllDistricts() {
  return apiCall('/analytics/districts')
}

/**
 * Get detailed analytics for a specific district
 * @param {string} districtName - Name of the district
 * @returns {Promise<Object>} District analytics data
 */
export async function fetchDistrictAnalytics(districtName) {
  return apiCall(`/analytics/districts/${encodeURIComponent(districtName)}`)
}

/**
 * Get school rankings by various criteria
 * @param {number} topN - Number of schools to return (default: 10)
 * @param {string} by - Ranking criteria: 'risk', 'quality', or 'enrollment'
 * @returns {Promise<Object>} Ranked schools list
 */
export async function fetchSchoolRankings(topN = 10, by = 'risk') {
  return apiCall(`/analytics/rankings?top_n=${topN}&by=${by}`)
}

/**
 * Get enrollment and attrition trends
 * @returns {Promise<Object>} Trend data
 */
export async function fetchTrends() {
  return apiCall('/analytics/trends')
}

// ============================================================================
// PREDICTION ENDPOINTS
// ============================================================================

/**
 * Predict attrition risk for a school
 * @param {Object} schoolData - School features for prediction
 * @returns {Promise<Object>} Prediction result with risk level and probability
 */
export async function predictAttrition(schoolData) {
  return apiCall('/predictions/attrition', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(schoolData),
  })
}

// ============================================================================
// SCHOOLS ENDPOINTS
// ============================================================================

/**
 * Get list of schools with optional filtering and pagination
 * @param {Object} params - Query parameters
 * @param {string} params.district - Filter by district name
 * @param {string} params.risk_level - Unsupported: proxy labels are not linked to school identifiers
 * @param {number} params.limit - Number of schools per page (default: 50)
 * @param {number} params.offset - Pagination offset (default: 0)
 * @returns {Promise<Object>} School-year records with pagination info
 */
export async function fetchSchools(params = {}) {
  const queryParams = new URLSearchParams()
  if (params.district) queryParams.append('district', params.district)
  if (params.risk_level) queryParams.append('risk_level', params.risk_level)
  if (params.limit) queryParams.append('limit', params.limit)
  if (params.offset) queryParams.append('offset', params.offset)
  
  const query = queryParams.toString()
  return apiCall(`/schools${query ? '?' + query : ''}`)
}

/**
 * Get detailed information about a specific school
 * @param {string} schoolId - School pseudocode/ID
 * @returns {Promise<Object>} Detailed school information
 */
export async function fetchSchoolDetails(schoolId) {
  return apiCall(`/schools/${encodeURIComponent(schoolId)}`)
}

// ============================================================================
// DISTRICTS ENDPOINTS
// ============================================================================

/**
 * Get list of all districts with comprehensive metrics
 * @returns {Promise<Object>} Districts list with full statistics
 */
export async function fetchDistricts() {
  return apiCall('/districts')
}

/**
 * Get detailed information about a specific district
 * @param {string} districtName - District name
 * @returns {Promise<Object>} Detailed district information
 */
export async function fetchDistrictDetails(districtName) {
  return apiCall(`/districts/${encodeURIComponent(districtName)}`)
}

/**
 * Get list of schools in a specific district
 * @param {string} districtName - District name
 * @param {Object} params - Query parameters
 * @param {string} params.risk_filter - Filter by risk level ('high' or 'low')
 * @param {number} params.limit - Number of schools to return (default: 50)
 * @returns {Promise<Object>} Schools in the district
 */
export async function fetchDistrictSchools(districtName, params = {}) {
  const queryParams = new URLSearchParams()
  if (params.risk_filter) queryParams.append('risk_filter', params.risk_filter)
  if (params.limit) queryParams.append('limit', params.limit)
  
  const query = queryParams.toString()
  return apiCall(`/districts/${encodeURIComponent(districtName)}/schools${query ? '?' + query : ''}`)
}

// ============================================================================
// HEALTH CHECK
// ============================================================================

/**
 * Check if the API is running
 * @returns {Promise<Object>} Health status
 */
export async function checkHealth() {
  return apiCall('/health')
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  // Analytics
  fetchDashboardSummary,
  fetchAllDistricts,
  fetchDistrictAnalytics,
  fetchSchoolRankings,
  fetchTrends,
  
  // Predictions
  predictAttrition,
  
  // Schools
  fetchSchools,
  fetchSchoolDetails,
  
  // Districts
  fetchDistricts,
  fetchDistrictDetails,
  fetchDistrictSchools,
  
  // Health
  checkHealth,
}

