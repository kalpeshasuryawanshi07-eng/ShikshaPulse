# Frontend Integration - Setup & Testing Guide

## Overview
The React + Vite frontend has been integrated with the ML prediction API endpoint. Users can now:
- Input school characteristics and metrics
- Get real-time attrition risk predictions
- View risk levels with confidence scores
- Access sample data for quick testing

## New Files Created

### 1. Components
**PredictionForm.jsx** - Interactive form for entering school data
- 28 input fields covering all ML features
- Sample data pre-fill button
- Real-time form validation
- Loading state management

**PredictionResult.jsx** - Result display component
- Risk level visualization (High/Low Risk)
- Probability percentage
- Confidence score progress bar
- Actionable insights based on prediction

### 2. Updated Files
**services/api.js** - Added `predictAttrition()` function
- Calls POST /predictions/attrition endpoint
- Handles errors gracefully
- JSON serialization of form data

**pages/Attrition.jsx** - Full page integration
- Form and result components
- Loading state indicator
- How-to guide section
- Model performance metrics display

## How to Run

### Backend (API Server)
```powershell
cd "c:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse"
& "C:/Users/KALPESH/AppData/Local/Programs/Python/Python312/python.exe" -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

### Frontend (React Dev Server)
```powershell
cd "c:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse\frontend"
npm install
npm run dev
```

The frontend will be available at: http://localhost:5173

## Testing the Integration

### Option 1: Manual Testing
1. Start the backend API server (see above)
2. Start the frontend dev server (see above)
3. Navigate to http://localhost:5173/attrition
4. Click "Load Sample Data" to populate the form
5. Click "Get Attrition Prediction" to submit
6. View the results with risk level, probability, and insights

### Option 2: Quick Test Script
```bash
python scripts/test_api.py
```
This will:
- Start the API server
- Send a prediction request
- Display the response
- Shutdown the server

## Feature Breakdown

### Prediction Form Fields (28 Total)
- **School Info**: Category, Type, Rural/Urban, Classes, Management
- **Staff Metrics**: Teacher counts by type and training status
- **Enrollment**: Student counts and gender breakdown (2 years)
- **Derived Features**: Enrollment change/growth, teacher shortage/gap
- **Facilities**: Facility score and readiness metrics
- **Safety**: Safety score and safety index

### Result Display
- **Risk Level**: "High Risk" (Red) or "Low Risk" (Green)
- **Probability**: 0-100% confidence in the prediction
- **Confidence Bar**: Visual representation of model confidence
- **Actionable Insights**: Context-based recommendations

## API Integration Details

**Endpoint**: POST /predictions/attrition
**Base URL**: http://localhost:8000

**Request Body** (JSON):
```json
{
  "school_category": 1.0,
  "school_type": 1.0,
  "rural_urban": 0.0,
  ...
  "safety_index": 0.88
}
```

**Response** (JSON):
```json
{
  "attrition_prediction": 1,
  "probability": 0.925,
  "risk_level": "High Risk"
}
```

## Environment Configuration
The API base URL is configured in frontend/src/services/api.js:
```javascript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
```

To override, set environment variable:
```
VITE_API_BASE_URL=https://api.example.com
```

## Next Steps
1. Deploy backend to production server
2. Update frontend VITE_API_BASE_URL to production endpoint
3. Add authentication/authorization if needed
4. Implement batch prediction endpoint
5. Add data export functionality for predictions

## Files Modified
- backend/app/api/predictions.py (endpoint logic)
- backend/app/main.py (router registration)
- frontend/src/services/api.js (+ predictAttrition function)
- frontend/src/pages/Attrition.jsx (full page redesign)
- frontend/src/components/PredictionForm.jsx (new)
- frontend/src/components/PredictionResult.jsx (new)

## Troubleshooting

**"No connection could be made"**
- Ensure backend API is running on port 8000
- Check firewall settings allow localhost:8000
- Verify Python environment has dependencies installed

**"Module not found" errors in frontend**
- Run `npm install` in frontend directory
- Clear node_modules and reinstall if needed
- Restart dev server after installing dependencies

**CORS Issues**
- Add CORS middleware to backend if testing from different domain
- For local testing, should work fine as-is
