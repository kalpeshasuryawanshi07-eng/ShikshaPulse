# ShikshaPulse Quick Start Guide

Get started with ShikshaPulse in minutes! This guide will help you set up and run the attrition prediction system.

---

## Prerequisites

- Python 3.8 or higher
- Node.js 14 or higher (for frontend)
- 4GB RAM minimum
- Windows/Linux/Mac OS

---

## Installation

### 1. Clone the Repository

```bash
cd "School Attrition Project"
cd ShikshaPulse
```

### 2. Set Up Python Environment

```bash
# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows:
.venv\Scripts\activate

# Linux/Mac:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Verify Installation

```bash
# Run end-to-end test
python scripts/test_end_to_end.py
```

Expected output: All 24 tests should pass ✅

---

## Running the Backend API

### Start the Server

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

### Verify Server is Running

Open browser: `http://localhost:8000/docs`

You should see the interactive Swagger UI documentation.

### Test an Endpoint

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{"status": "ok"}
```

---

## Running the Frontend (Optional)

### Install Frontend Dependencies

```bash
cd frontend
npm install
```

### Start Development Server

```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

---

## Making Your First Prediction

### Option 1: Using cURL

```bash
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

### Option 2: Using Python

```python
import requests

url = "http://localhost:8000/predictions/attrition"

data = {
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

response = requests.post(url, json=data)
print(response.json())
```

Expected output:
```json
{
  "attrition_prediction": 1,
  "probability": 1.0,
  "risk_level": "High Risk",
  "confidence": "Very High",
  "validation_passed": true
}
```

---

## Exploring the Dashboard Data

### Get Summary Statistics

```bash
curl http://localhost:8000/analytics/summary
```

### Get District Information

```bash
curl http://localhost:8000/districts/NASHIK
```

### Get School Rankings

```bash
curl http://localhost:8000/analytics/rankings?top_n=10&by=enrollment
```

### List Schools

```bash
curl "http://localhost:8000/schools?limit=10"
```

---

## Common Tasks

### Run Data Quality Check

```bash
python scripts/run_data_quality_check.py
```

### Generate Model Evaluation Report

```bash
python scripts/generate_model_report.py
```

### Test Frontend API Integration

```bash
cd frontend/src/services
node api.test.js
```

### Run Complete End-to-End Test

```bash
python scripts/test_end_to_end.py
```

---

## Project Structure

```
ShikshaPulse/
├── backend/               # FastAPI backend
│   └── app/
│       ├── api/          # API endpoints
│       ├── services/     # Business logic
│       └── database/     # Data access
├── frontend/             # React frontend
│   └── src/
│       ├── components/   # React components
│       └── services/     # API integration
├── data/                 # Data storage
│   ├── raw/             # Raw CSV files
│   └── processed/       # Processed datasets
├── ml/                   # Machine learning modules
│   ├── attrition/       # Attrition prediction
│   ├── features/        # Feature engineering
│   ├── preprocessing/   # Data preprocessing
│   └── quality/         # Data validation
├── models/              # Trained models
│   └── attrition/       # Attrition model & reports
├── scripts/             # Utility scripts
└── docs/                # Documentation
```

---

## Available Endpoints

### Analytics
- `GET /analytics/summary` - Dashboard summary
- `GET /analytics/districts` - All districts
- `GET /analytics/districts/{name}` - District details
- `GET /analytics/rankings` - School rankings
- `GET /analytics/trends` - Trend data

### Predictions
- `POST /predictions/attrition` - Make prediction
- `POST /predictions/validate` - Validate input

### Schools
- `GET /schools` - List schools
- `GET /schools/{id}` - School details

### Districts
- `GET /districts` - List districts
- `GET /districts/{name}` - District details
- `GET /districts/{name}/schools` - Schools in district

### System
- `GET /health` - Health check
- `GET /docs` - Interactive API docs

---

## Next Steps

1. **Read the full documentation:**
   - `docs/API_DOCUMENTATION.md` - Complete API reference
   - `docs/MODEL_USAGE_GUIDE.md` - Model details and best practices

2. **Explore the data:**
   - Check `data/processed/feature_dataset.csv`
   - Review `models/attrition/reports/` for model insights

3. **Customize for your needs:**
   - Modify API endpoints in `backend/app/api/`
   - Adjust frontend components in `frontend/src/components/`
   - Retrain model with new data using scripts

4. **Deploy to production:**
   - Configure environment variables
   - Set up proper authentication
   - Implement rate limiting
   - Use production WSGI server (gunicorn/uvicorn workers)

---

## Troubleshooting

### Server won't start
- Check if port 8000 is already in use
- Verify Python virtual environment is activated
- Ensure all dependencies are installed

### Import errors
- Make sure you're in the correct directory
- Set PYTHONPATH if needed:
  ```bash
  export PYTHONPATH="${PYTHONPATH}:/path/to/ShikshaPulse"
  ```

### Model not found
- Verify model exists: `models/attrition/random_forest_attrition.pkl`
- If missing, train the model:
  ```bash
  python scripts/train_attrition_model.py
  ```

### API tests fail
- Ensure backend server is running
- Check server logs for errors
- Verify data files exist in `data/processed/`

---

## Getting Help

- **Interactive API Docs:** http://localhost:8000/docs
- **API Documentation:** `docs/API_DOCUMENTATION.md`
- **Model Guide:** `docs/MODEL_USAGE_GUIDE.md`
- **Run diagnostics:** `python scripts/test_end_to_end.py`

---

## Quick Command Reference

```bash
# Start backend
uvicorn app.main:app --reload --port 8000

# Start frontend
npm run dev

# Run tests
python scripts/test_end_to_end.py

# Data quality check
python scripts/run_data_quality_check.py

# Generate model report
python scripts/generate_model_report.py

# Train model
python scripts/train_attrition_model.py
```

---

**You're all set! 🎉**

The ShikshaPulse system is now ready to predict school attrition risk and provide comprehensive analytics.

**Last Updated:** August 16, 2026
