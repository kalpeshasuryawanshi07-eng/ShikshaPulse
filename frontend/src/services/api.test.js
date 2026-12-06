/**
 * API Integration Test Script
 * Tests all frontend API functions against the backend
 * 
 * Run with: node api.test.js
 */

const API_BASE_URL = 'http://localhost:8000'

// Test result tracking
const results = {
  passed: 0,
  failed: 0,
  tests: []
}

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options)
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || `API error: ${response.statusText}`)
    }
    return await response.json()
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error.message)
    throw error
  }
}

// Test function wrapper
async function test(name, testFn) {
  try {
    console.log(`\n🧪 Testing: ${name}`)
    await testFn()
    console.log(`✅ PASSED: ${name}`)
    results.passed++
    results.tests.push({ name, status: 'PASSED' })
  } catch (error) {
    console.log(`❌ FAILED: ${name}`)
    console.log(`   Error: ${error.message}`)
    results.failed++
    results.tests.push({ name, status: 'FAILED', error: error.message })
  }
}

// ============================================================================
// TEST SUITE
// ============================================================================

async function runTests() {
  console.log('=' .repeat(80))
  console.log('SHIKSHAPULSE API INTEGRATION TEST SUITE')
  console.log('=' .repeat(80))

  // Health Check
  await test('Health Check - /health', async () => {
    const data = await apiCall('/health')
    if (data.status !== 'ok') throw new Error('Health check failed')
  })

  // Analytics Endpoints
  await test('Analytics Summary - /analytics/summary', async () => {
    const data = await apiCall('/analytics/summary')
    if (!data.total_schools) throw new Error('Missing total_schools')
    if (data.attrition_risk === undefined) throw new Error('Missing attrition_risk')
    console.log(`   Total Schools: ${data.total_schools}`)
    console.log(`   Attrition Risk: ${data.attrition_risk}%`)
  })

  await test('All Districts Analytics - /analytics/districts', async () => {
    const data = await apiCall('/analytics/districts')
    if (!Array.isArray(data.districts)) throw new Error('Districts should be an array')
    console.log(`   Total Districts: ${data.total_districts}`)
  })

  await test('District Details - /analytics/districts/NASHIK', async () => {
    const data = await apiCall('/analytics/districts/NASHIK')
    if (!data.total_schools) throw new Error('Missing total_schools')
    console.log(`   District: ${data.district}`)
    console.log(`   Schools: ${data.total_schools}`)
  })

  await test('School Rankings - /analytics/rankings', async () => {
    const data = await apiCall('/analytics/rankings?top_n=5&by=enrollment')
    if (!Array.isArray(data.rankings)) throw new Error('Rankings should be an array')
    console.log(`   Top Rankings: ${data.rankings.length}`)
  })

  await test('Trends - /analytics/trends', async () => {
    const data = await apiCall('/analytics/trends')
    if (data.current_attrition_rate === undefined) throw new Error('Missing attrition rate')
  })

  // Districts Endpoints
  await test('List Districts - /districts', async () => {
    const data = await apiCall('/districts')
    if (!Array.isArray(data.districts)) throw new Error('Districts should be an array')
    console.log(`   Districts Found: ${data.total}`)
  })

  await test('District Details - /districts/NASHIK', async () => {
    const data = await apiCall('/districts/NASHIK')
    if (!data.name) throw new Error('Missing district name')
    if (!data.total_schools) throw new Error('Missing total_schools')
    console.log(`   District: ${data.name}`)
    console.log(`   Total Schools: ${data.total_schools}`)
    console.log(`   Risk Level: ${data.risk_level}`)
  })

  await test('District Schools - /districts/NASHIK/schools', async () => {
    const data = await apiCall('/districts/NASHIK/schools?limit=5')
    if (!Array.isArray(data.schools)) throw new Error('Schools should be an array')
    console.log(`   Schools Returned: ${data.schools.length}`)
  })

  // Schools Endpoints
  await test('List Schools - /schools', async () => {
    const data = await apiCall('/schools?limit=5')
    if (!Array.isArray(data.schools)) throw new Error('Schools should be an array')
    console.log(`   Total Schools: ${data.total}`)
    console.log(`   Returned: ${data.schools.length}`)
    console.log(`   Has More: ${data.has_more}`)
  })

  await test('School Details - /schools/{id}', async () => {
    const data = await apiCall('/schools/1004327')
    if (!data.pseudocode) throw new Error('Missing pseudocode')
    console.log(`   School: ${data.pseudocode}`)
    console.log(`   District: ${data.district}`)
    console.log(`   Enrollment: ${data.enrollment.total}`)
  })

  // Predictions Endpoint
  await test('Attrition Prediction - /predictions/attrition', async () => {
    const testData = {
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

    const data = await apiCall('/predictions/attrition', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testData)
    })

    if (data.attrition_prediction === undefined) throw new Error('Missing prediction')
    console.log(`   Prediction: ${data.attrition_prediction}`)
    console.log(`   Risk Level: ${data.risk_level}`)
    console.log(`   Probability: ${(data.probability * 100).toFixed(2)}%`)
  })

  // Print Summary
  console.log('\n' + '=' .repeat(80))
  console.log('TEST SUMMARY')
  console.log('=' .repeat(80))
  console.log(`Total Tests: ${results.passed + results.failed}`)
  console.log(`✅ Passed: ${results.passed}`)
  console.log(`❌ Failed: ${results.failed}`)
  console.log(`Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(2)}%`)
  console.log('=' .repeat(80))

  if (results.failed > 0) {
    console.log('\nFailed Tests:')
    results.tests.filter(t => t.status === 'FAILED').forEach(t => {
      console.log(`  - ${t.name}: ${t.error}`)
    })
  }

  console.log('\n✨ API Integration Testing Complete!\n')
  process.exit(results.failed > 0 ? 1 : 0)
}

// Run tests
runTests().catch(error => {
  console.error('\n💥 Test suite crashed:', error)
  process.exit(1)
})
