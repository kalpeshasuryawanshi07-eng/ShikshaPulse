# ShikshaPulse API Documentation

## Overview

The ShikshaPulse API provides comprehensive access to school attrition prediction, analytics, and data management for the Maharashtra education system. This RESTful API enables developers to integrate school risk assessment and analytics into their applications.

**Base URL:** `http://localhost:8000`

**API Version:** 1.0.0

---

## Table of Contents

1. [Authentication](#authentication)
2. [Response Format](#response-format)
3. [Error Handling](#error-handling)
4. [Analytics Endpoints](#analytics-endpoints)
5. [Prediction Endpoints](#prediction-endpoints)
6. [Schools Endpoints](#schools-endpoints)
7. [Districts Endpoints](#districts-endpoints)
8. [Health Check](#health-check)
9. [Rate Limiting](#rate-limiting)
10. [Code Examples](#code-examples)

---

## Authentication

Currently, the API does not require authentication. Future versions will implement API key-based authentication.

---

## Response Format

All API responses follow a consistent JSON format:

**Success Response:**
```json
{
  "data": { ... },
  "status": "success"
}
```

**Error Response:**
```json
{
  "detail": "Error message",
  "status": "error"
}
```

---

## Error Handling

### HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid input parameters |
| 404 | Not Found - Resource doesn't exist |
| 422 | Unprocessable Entity - Validation error |
| 500 | Internal Server Error |

### Common Error Responses

```json
{
  "detail": "Input validation failed: Feature 'school_category' value 100.0 is outside valid range [1, 10]"
}
```

---

## Analytics Endpoints

### GET /analytics/summary

Get overall dashboard summary with key metrics.

**Response:**
```json
{
  "total_schools": 16709,
  "attrition_risk": 95.3,
  "quality_index": 20.5,
  "critical_districts": 1,
  "districts": [
    {
      "name": "NASHIK",
      "risk": 95.3,
      "level": "High",
      "total_schools": 16709,
      "at_risk_schools": 15930
    }
  ]
}
```

---

### GET /analytics/districts

Get list of all districts with summary statistics.

**Response:**
```json
{
  "districts": [
    {
      "name": "NASHIK",
      "risk": 95.3,
      "level": "High",
      "total_schools": 16709,
      "at_risk_schools": 15930
    }
  ],
  "total_districts": 1,
  "critical_districts": 1
}
```

---

### GET /analytics/districts/{district_name}

Get detailed analytics for a specific district.

**Parameters:**
- `district_name` (path) - Name of the district (e.g., "NASHIK")

**Response:**
```json
{
  "district": "NASHIK",
  "total_schools": 16709,
  "at_risk_schools": 15930,
  "avg_enrollment": 210.1,
  "avg_teacher_count": 4.8,
  "avg_facility_score": 2.83,
  "avg_safety_score": 1.27,
  "enrollment_trend": -14.45
}
```

---

### GET /analytics/rankings

Get school rankings by various criteria.

**Query Parameters:**
- `top_n` (optional, default: 10) - Number of schools to return (1-100)
- `by` (optional, default: "risk") - Ranking criteria: "risk", "quality", or "enrollment"

**Example Request:**
```
GET /analytics/rankings?top_n=5&by=enrollment
```

**Response:**
```json
{
  "rankings": [
    {
      "rank": 1,
      "district": "NASHIK",
      "enrollment": 17697,
      "teachers": 154,
      "facility_score": 13.56,
      "attrition_flag": 1
    }
  ],
  "criteria": "enrollment",
  "count": 5
}
```

---

### GET /analytics/trends

Get enrollment and attrition trends over time.

**Response:**
```json
{
  "current_attrition_rate": 95.3,
  "quality_index": 20.5,
  "total_schools": 16709,
  "message": "Trend analysis over time requires multi-year comparison"
}
```

---

## Prediction Endpoints

### POST /predictions/attrition

Predict school attrition risk based on school features.

**Request Body:**
```json
{
  "school_category": 1,
  "school_type": 3,
  "rural_urban": 2,
  "lowclass": 1,
  "highclass": 4,
  "management": 3,
  "teacher_count": 4,
  "male_teachers": 3,
  "female_teachers": 1,
  "transgender_teachers": 0,
  "regular_teachers": 4,
  "contract_teachers": 0,
  "part_time_teachers": 0,
  "trained_teachers": 4,
  "total_students_x": 159,
  "total_boys_x": 79,
  "total_girls_x": 80,
  "total_students_y": 144,
  "total_boys_y": 71,
  "total_girls_y": 73,
  "enrolment_change": -15,
  "enrolment_growth_rate": -0.094,
  "teacher_shortage": 0,
  "teacher_gap_rate": 0,
  "facility_score": 22.22,
  "facility_readiness": 2.22,
  "safety_score": 12,
  "safety_index": 1.2
}
```

**Response:**
```json
{
  "attrition_prediction": 1,
  "probability": 1.0,
  "risk_level": "High Risk",
  "confidence": "Very High",
  "validation_passed": true
}
```

`probability` is the model score for class 1 (the proxy-positive label), regardless of the predicted class. It is not a calibrated probability of future student dropout. `confidence` is a descriptive tier based on the predicted-class score.

The proxy-positive label is generated when enrollment change is below -10, teacher gap rate is above 0.4, or facility score is below 50. The model uses these same inputs; its random-split metrics do not establish future-outcome accuracy.

**Field Descriptions:**

| Field | Type | Range | Description |
|-------|------|-------|-------------|
| school_category | float | 1-11 | Encoded school category |
| school_type | float | 1-3 | Encoded school type |
| rural_urban | float | 1-2 | Location code (1=urban, 2=rural) |
| lowclass | float | 1-12 | Lowest grade/class offered |
| highclass | float | 1-12 | Highest grade/class offered |
| management | float | 1-100 | Management type code |
| teacher_count | float | 0-500 | Total number of teachers |
| male_teachers | float | 0-500 | Number of male teachers |
| female_teachers | float | 0-500 | Number of female teachers |
| transgender_teachers | float | 0-10 | Number of transgender teachers |
| regular_teachers | float | 0-500 | Number of regular teachers |
| contract_teachers | float | 0-500 | Number of contract teachers |
| part_time_teachers | float | 0-100 | Number of part-time teachers |
| trained_teachers | float | 0-500 | Number of trained teachers |
| total_students_x | float | 0-20000 | Total students (previous reporting period) |
| total_boys_x | float | 0-15000 | Total boys (previous reporting period) |
| total_girls_x | float | 0-15000 | Total girls (previous reporting period) |
| total_students_y | float | 0-20000 | Total students (current reporting period) |
| total_boys_y | float | 0-15000 | Total boys (current reporting period) |
| total_girls_y | float | 0-15000 | Total girls (current reporting period) |
| enrolment_change | float | -10000 to 10000 | Change in enrollment |
| enrolment_growth_rate | float | -1.0 to 5.0 | Growth rate as decimal |
| teacher_shortage | float | 0-200 | Number of teacher positions unfilled |
| teacher_gap_rate | float | 0-1.0 | Teacher shortage rate |
| facility_score | float | 0-400 | Aggregated facility score (not a percentage) |
| facility_readiness | float | 0-40 | Derived facility-readiness score |
| safety_score | float | 0-25 | Aggregated safety score |
| safety_index | float | 0-3 | Derived safety index |

---

### POST /predictions/validate

Validate prediction input without making a prediction. Useful for pre-flight checks.

**Request Body:** Same as `/predictions/attrition`

**Response:**
```json
{
  "is_valid": true,
  "message": "Validation passed",
  "errors": [],
  "warnings": []
}
```

**Error Response Example:**
```json
{
  "is_valid": false,
  "message": "Feature 'school_category' value 100.0 is outside valid range [1, 10]",
  "errors": [
    "Feature 'school_category' value 100.0 is outside valid range [1, 10]"
  ],
  "warnings": []
}
```

---

## Schools Endpoints

### GET /schools

List schools with optional filtering and pagination.

**Query Parameters:**
- `district` (optional) - Filter by district name
- `risk_level` (optional) - Filter by risk level: "high", "medium", or "low"
- `limit` (optional, default: 50) - Number of schools per page (1-500)
- `offset` (optional, default: 0) - Pagination offset

**Example Request:**
```
GET /schools?district=NASHIK&limit=10&offset=0
```

**Response:**
```json
{
  "schools": [
    {
      "pseudocode": "1004327",
      "district": "NASHIK",
      "year": "2023-24",
      "enrollment": 159,
      "teachers": 4,
      "school_type": 3,
      "management": 3,
      "rural_urban": 2
    }
  ],
  "total": 16709,
  "limit": 10,
  "offset": 0,
  "has_more": true
}
```

---

### GET /schools/{school_id}

Get detailed information about a specific school.

**Parameters:**
- `school_id` (path) - School pseudocode

**Example Request:**
```
GET /schools/1004327
```

**Response:**
```json
{
  "pseudocode": "1004327",
  "district": "NASHIK",
  "block": "CHANDWAD",
  "year": "2025-26",
  "school_category": 1,
  "school_type": 3,
  "management": 3,
  "rural_urban": 2,
  "pincode": 423101.0,
  "enrollment": {
    "total": 0,
    "boys": 78,
    "girls": 79
  },
  "teachers": {
    "total": 0,
    "male": 0,
    "female": 0,
    "trained": 0,
    "regular": 0,
    "contract": 0
  },
  "facilities": {
    "total_classrooms": 11,
    "good_condition": 11,
    "minor_repair": 0,
    "major_repair": 0,
    "electricity": true,
    "library": true,
    "playground": true
  },
  "safety": {
    "boundary_wall": true,
    "cctv": true,
    "fire_extinguisher": true
  },
  "risk_assessment": {
    "attrition_flag": 1,
    "risk_level": "High"
  }
}
```

---

## Districts Endpoints

### GET /districts

Get list of all districts with comprehensive metrics.

**Response:**
```json
{
  "districts": [
    {
      "name": "NASHIK",
      "total_schools": 16709,
      "at_risk_schools": 15930,
      "risk_percentage": 95.3,
      "total_students": 3510813,
      "total_teachers": 80929,
      "avg_facility_score": 2.83,
      "avg_safety_score": 1.27,
      "risk_level": "High"
    }
  ],
  "total": 1
}
```

---

### GET /districts/{district_name}

Get detailed information about a specific district.

**Parameters:**
- `district_name` (path) - District name

**Example Request:**
```
GET /districts/NASHIK
```

**Response:**
```json
{
  "name": "NASHIK",
  "total_schools": 16709,
  "at_risk_schools": 15930,
  "low_risk_schools": 779,
  "risk_percentage": 95.3,
  "risk_level": "High",
  "enrollment": {
    "total_students": 3510813,
    "total_boys": 2748429,
    "total_girls": 2540834,
    "avg_per_school": 210.1,
    "avg_growth_rate": -14.45
  },
  "teachers": {
    "total_teachers": 80929,
    "avg_per_school": 4.8,
    "total_shortage": 9287,
    "avg_trained": 3.5
  },
  "facilities": {
    "avg_facility_score": 2.83,
    "avg_safety_score": 1.27
  },
  "school_types": {
    "3": 16277,
    "2": 266,
    "1": 166
  },
  "management_types": {
    "3": 10376,
    "4": 3381,
    "5": 2432
  },
  "rural_urban": {
    "1": 13509,
    "2": 3200
  }
}
```

---

### GET /districts/{district_name}/schools

Get list of schools in a specific district.

**Parameters:**
- `district_name` (path) - District name

**Query Parameters:**
- `risk_filter` (optional) - Filter by risk level: "high" or "low"
- `limit` (optional, default: 50) - Number of schools to return (1-500)

**Example Request:**
```
GET /districts/NASHIK/schools?risk_filter=high&limit=5
```

**Response:**
```json
{
  "district": "NASHIK",
  "schools": [
    {
      "district": "NASHIK",
      "block": "Unknown",
      "year": "2023-24",
      "enrollment": 159,
      "teachers": 4,
      "facility_score": 2.22,
      "safety_score": 1.2,
      "attrition_flag": 1,
      "risk_level": "High"
    }
  ],
  "total": 5,
  "filter": "high"
}
```

---

## Health Check

### GET /health

Check if the API server is running.

**Response:**
```json
{
  "status": "ok"
}
```

---

## Rate Limiting

Currently, there is no rate limiting implemented. Future versions will include:
- 100 requests per minute for analytics endpoints
- 50 requests per minute for prediction endpoints
- 1000 requests per hour per IP address

---

## Code Examples

### Python

```python
import requests

BASE_URL = "http://localhost:8000"

# Get dashboard summary
response = requests.get(f"{BASE_URL}/analytics/summary")
summary = response.json()
print(f"Total schools: {summary['total_schools']}")

# Make a prediction
prediction_data = {
    "school_category": 1,
    "school_type": 3,
    "rural_urban": 2,
    "lowclass": 1,
    "highclass": 4,
    "management": 3,
    "teacher_count": 4,
    "male_teachers": 3,
    "female_teachers": 1,
    "transgender_teachers": 0,
    "regular_teachers": 4,
    "contract_teachers": 0,
    "part_time_teachers": 0,
    "trained_teachers": 4,
    "total_students_x": 159,
    "total_boys_x": 79,
    "total_girls_x": 80,
    "total_students_y": 144,
    "total_boys_y": 71,
    "total_girls_y": 73,
    "enrolment_change": -15,
    "enrolment_growth_rate": -0.094,
    "teacher_shortage": 0,
    "teacher_gap_rate": 0,
    "facility_score": 22.22,
    "facility_readiness": 2.22,
    "safety_score": 12,
    "safety_index": 1.2
}

response = requests.post(f"{BASE_URL}/predictions/attrition", json=prediction_data)
prediction = response.json()
print(f"Risk level: {prediction['risk_level']}")
print(f"Probability: {prediction['probability']}")
```

### JavaScript (Node.js)

```javascript
const axios = require('axios');

const BASE_URL = 'http://localhost:8000';

// Get dashboard summary
async function getDashboardSummary() {
  try {
    const response = await axios.get(`${BASE_URL}/analytics/summary`);
    console.log('Total schools:', response.data.total_schools);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Make a prediction
async function predictAttrition() {
  const data = {
    school_category: 1,
    school_type: 3,
    rural_urban: 2,
    // ... other fields
  };
  
  try {
    const response = await axios.post(`${BASE_URL}/predictions/attrition`, data);
    console.log('Risk level:', response.data.risk_level);
    console.log('Probability:', response.data.probability);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

getDashboardSummary();
predictAttrition();
```

### cURL

```bash
# Get dashboard summary
curl -X GET "http://localhost:8000/analytics/summary"

# Get district details
curl -X GET "http://localhost:8000/districts/NASHIK"

# Make a prediction
curl -X POST "http://localhost:8000/predictions/attrition" \
  -H "Content-Type: application/json" \
  -d '{
    "school_category": 1,
    "school_type": 3,
    "rural_urban": 2,
    "lowclass": 1,
    "highclass": 4,
    "management": 3,
    "teacher_count": 4,
    "male_teachers": 3,
    "female_teachers": 1,
    "transgender_teachers": 0,
    "regular_teachers": 4,
    "contract_teachers": 0,
    "part_time_teachers": 0,
    "trained_teachers": 4,
    "total_students_x": 159,
    "total_boys_x": 79,
    "total_girls_x": 80,
    "total_students_y": 144,
    "total_boys_y": 71,
    "total_girls_y": 73,
    "enrolment_change": -15,
    "enrolment_growth_rate": -0.094,
    "teacher_shortage": 0,
    "teacher_gap_rate": 0,
    "facility_score": 22.22,
    "facility_readiness": 2.22,
    "safety_score": 12,
    "safety_index": 1.2
  }'
```

---

## Interactive API Documentation

Visit `http://localhost:8000/docs` for interactive Swagger UI documentation where you can test all endpoints directly in your browser.

---

## Support

For issues, questions, or contributions, please contact the ShikshaPulse development team.

**Last Updated:** August 16, 2026
