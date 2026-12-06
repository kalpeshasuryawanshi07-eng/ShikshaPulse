# 🔧 ShikshaPulse - Development & Update Guide

## 📋 Project Context for AI Assistants

When working on this project, provide this context to AI assistants:

```
PROJECT: ShikshaPulse - School Attrition Prediction System
TYPE: Full-stack ML Application (FastAPI + React)
DOMAIN: Educational Analytics for Maharashtra Schools
DATA: 16,709 schools, 3 years (2023-26), NASHIK district focus
ML MODEL: Random Forest Classifier (99.97% accuracy)

TECH STACK:
- Backend: Python 3.8+, FastAPI, Scikit-learn, Pandas, Uvicorn
- Frontend: React 18, React Router 6, Tailwind CSS, Recharts, Vite
- Data: CSV-based (UDISE+ processed data)

STRUCTURE:
- backend/app/ - FastAPI application
- frontend/src/ - React application  
- data/processed/ - CSV datasets
- models/ - Trained ML models

KEY FEATURES:
- Real-time dashboard with 5 chart types
- District and school analytics
- AI-powered risk prediction (28 features)
- Responsive design, error handling, loading states
```

---

## 🎯 Common Update Scenarios

### 1. Adding a New API Endpoint

**Location:** `backend/app/api/`

**Steps:**
1. Create/update route file (e.g., `schools.py`)
2. Add schema in `backend/app/schemas/`
3. Implement logic in `backend/app/services/`
4. Update `backend/app/main.py` to include router
5. Test at http://localhost:8000/docs

**Example:**
```python
# backend/app/api/schools.py
from fastapi import APIRouter
from app.schemas.school import SchoolResponse
from app.services.school_service import get_school_by_id

router = APIRouter(prefix="/schools", tags=["schools"])

@router.get("/{school_id}", response_model=SchoolResponse)
async def get_school(school_id: str):
    return get_school_by_id(school_id)
```

### 2. Adding a New Frontend Page

**Location:** `frontend/src/pages/`

**Steps:**
1. Create page component (e.g., `Reports.jsx`)
2. Add route in `frontend/src/App.jsx`
3. Add navigation link in `frontend/src/components/Navbar.jsx`
4. Create API service function in `frontend/src/services/api.js`

**Example:**
```jsx
// frontend/src/pages/Reports.jsx
import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { fetchReports } from '../services/api'

function Reports() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const result = await fetchReports()
      setData(result)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-8">
        <h1>Reports</h1>
        {/* Your content */}
      </main>
    </>
  )
}

export default Reports
```

### 3. Adding a New Chart Component

**Location:** `frontend/src/components/charts/`

**Steps:**
1. Create chart component using Recharts
2. Import in parent page
3. Pass data as props
4. Add responsive container

**Example:**
```jsx
// frontend/src/components/charts/CustomChart.jsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

function CustomChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="value" stroke="#3b82f6" />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default CustomChart
```

### 4. Updating the ML Model

**Location:** `models/`

**Steps:**
1. Train new model with updated data
2. Save as `.pkl` file in `models/` directory
3. Update `backend/app/services/prediction_service.py`
4. Update feature list if changed
5. Test predictions via API

**Example:**
```python
# Retrain model
from sklearn.ensemble import RandomForestClassifier
import joblib

# Train your model
model = RandomForestClassifier()
model.fit(X_train, y_train)

# Save
joblib.dump(model, 'models/random_forest_attrition_v2.pkl')

# Update service to use new model
MODEL_PATH = '../models/random_forest_attrition_v2.pkl'
```

### 5. Adding Data Validation

**Location:** `backend/app/schemas/`

**Steps:**
1. Define Pydantic model
2. Use in API endpoint
3. Add validation rules

**Example:**
```python
# backend/app/schemas/school.py
from pydantic import BaseModel, Field, validator

class SchoolInput(BaseModel):
    school_id: str = Field(..., min_length=1)
    enrollment: int = Field(..., ge=0)
    teachers: int = Field(..., ge=0)
    
    @validator('teachers')
    def validate_teachers(cls, v, values):
        if 'enrollment' in values and values['enrollment'] > 0:
            if v == 0:
                raise ValueError('Schools with students must have teachers')
        return v
```

### 6. Adding a New Filter/Sort Option

**Frontend Location:** Relevant page component

**Steps:**
1. Add state for filter/sort
2. Add UI controls (dropdowns, buttons)
3. Update data filtering logic
4. Re-render with filtered data

**Example:**
```jsx
const [sortBy, setSortBy] = useState('name')
const [filterType, setFilterType] = useState('all')

const filteredData = data
  .filter(item => filterType === 'all' || item.type === filterType)
  .sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'risk') return b.risk - a.risk
    return 0
  })
```

---

## 🗂️ File Structure Reference

### Backend Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app, CORS, routers
│   ├── api/                 # API endpoints
│   │   ├── analytics.py     # Analytics endpoints
│   │   ├── districts.py     # District endpoints
│   │   ├── schools.py       # School endpoints
│   │   └── predictions.py   # ML prediction endpoints
│   ├── database/
│   │   ├── connection.py    # Data loading utilities
│   │   └── queries.py       # Data query functions
│   ├── schemas/             # Pydantic models
│   │   ├── district.py
│   │   ├── school.py
│   │   └── prediction.py
│   └── services/            # Business logic
│       ├── analytics_service.py
│       ├── school_service.py
│       └── prediction_service.py
├── models/
│   ├── random_forest_attrition.pkl      # Trained model
│   ├── scaler.pkl                       # Feature scaler
│   └── feature_names.pkl                # Feature list
├── tests/                   # Unit tests
└── requirements.txt         # Python dependencies
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   ├── charts/         # Chart components
│   │   │   ├── EnrollmentTrendChart.jsx
│   │   │   ├── RiskDistributionChart.jsx
│   │   │   ├── FacilityScoresChart.jsx
│   │   │   ├── TeacherDistributionChart.jsx
│   │   │   └── EnrollmentGenderChart.jsx
│   │   ├── Navbar.jsx      # Navigation
│   │   ├── Loading.jsx     # Loading spinner
│   │   ├── Skeleton.jsx    # Skeleton loaders
│   │   ├── Toast.jsx       # Notifications
│   │   ├── ErrorMessage.jsx
│   │   ├── EmptyState.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── Breadcrumb.jsx
│   │   ├── StatCard.jsx
│   │   ├── RiskBadge.jsx
│   │   ├── ProgressBar.jsx
│   │   ├── ChartCard.jsx
│   │   ├── PredictionForm.jsx
│   │   └── PredictionResult.jsx
│   ├── pages/              # Page components
│   │   ├── Dashboard.jsx   # Main dashboard
│   │   ├── Districts.jsx   # Districts list
│   │   ├── DistrictDetails.jsx
│   │   ├── Schools.jsx     # Schools list/rankings
│   │   ├── SchoolDetails.jsx
│   │   ├── Analytics.jsx   # Advanced analytics
│   │   ├── Attrition.jsx   # Prediction form
│   │   ├── Infrastructure.jsx
│   │   ├── About.jsx
│   │   └── NotFound.jsx    # 404 page
│   ├── services/
│   │   └── api.js          # API client functions
│   ├── hooks/
│   │   └── useToast.js     # Custom hooks
│   ├── App.jsx             # Main app with routes
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
├── package.json            # Dependencies
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind config
└── postcss.config.js      # PostCSS config
```

---

## 🔑 Key Design Patterns

### 1. API Service Pattern
All API calls go through `frontend/src/services/api.js`:
```javascript
export async function fetchData() {
  return apiCall('/endpoint')
}
```

### 2. Component Composition
Pages use small, reusable components:
```jsx
<Page>
  <Navbar />
  <Container>
    <StatCard />
    <ChartCard>
      <CustomChart />
    </ChartCard>
  </Container>
</Page>
```

### 3. Loading States Pattern
Always show loading UI:
```jsx
if (loading) return <Skeleton />
if (error) return <ErrorMessage onRetry={reload} />
return <ActualContent data={data} />
```

### 4. Error Boundary Pattern
Wrap components in ErrorBoundary:
```jsx
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

---

## 🎨 Styling Guidelines

### Tailwind Utility Classes
```css
/* Cards */
.card - rounded-2xl bg-white/80 backdrop-blur-xl border shadow-lg

/* Buttons */
.btn-primary - px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700
.btn-secondary - px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300

/* Colors */
- Primary: blue-600 (#2563eb)
- Success: green-600
- Warning: amber-600
- Danger: red-600
- Neutral: slate-*
```

### Custom CSS Classes
Defined in `frontend/src/index.css`:
- `.card` - Main card styling
- `.card-subtle` - Subtle card variant
- `.btn-primary` - Primary button
- `.btn-secondary` - Secondary button

---

## 📊 Data Flow

### API Request Flow
```
Frontend Component
  ↓
services/api.js (API call)
  ↓
Backend API Endpoint (FastAPI)
  ↓
Service Layer (business logic)
  ↓
Database/CSV Query
  ↓
Response back through chain
```

### Prediction Flow
```
User Input (Form)
  ↓
Validation (Frontend)
  ↓
POST /predictions/attrition
  ↓
prediction_service.py
  ↓
Load ML Model
  ↓
Feature Processing
  ↓
Prediction
  ↓
Response with Risk Level
```

---

## 🧪 Testing Guidelines

### Backend Testing
```python
# Create test file in backend/tests/
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_dashboard():
    response = client.get("/analytics/summary")
    assert response.status_code == 200
    assert "total_schools" in response.json()
```

### Frontend Testing (Manual)
1. Check loading states
2. Test error scenarios (disconnect API)
3. Verify responsive design (mobile, tablet, desktop)
4. Test all navigation links
5. Verify form validation
6. Check chart interactions

---

## 🚀 Deployment Checklist

### Backend
- [ ] Set DEBUG=False in production
- [ ] Configure proper CORS origins
- [ ] Use production ASGI server (Gunicorn + Uvicorn)
- [ ] Set up proper logging
- [ ] Secure API keys in environment variables
- [ ] Set up database instead of CSV (if needed)

### Frontend
- [ ] Run `npm run build`
- [ ] Set correct API URL in .env
- [ ] Configure CDN for static assets
- [ ] Enable gzip compression
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Configure analytics (Google Analytics)

---

## 📝 Code Style Guidelines

### Python (Backend)
- Follow PEP 8
- Use type hints
- Write docstrings for functions
- Keep functions focused and small
- Use async/await for I/O operations

### JavaScript (Frontend)
- Use functional components with hooks
- Name components with PascalCase
- Use camelCase for variables
- Keep components under 300 lines
- Extract reusable logic into hooks
- Use destructuring for props

---

## 🐛 Common Issues & Solutions

### Issue: CORS Errors
**Solution:** Check `backend/app/main.py` CORS settings
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Add your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Issue: Chart Not Rendering
**Solution:** 
1. Check if data is in correct format
2. Verify Recharts props
3. Ensure ResponsiveContainer has height

### Issue: API 500 Error
**Solution:**
1. Check backend console for error traceback
2. Verify data files exist and are readable
3. Check model file paths
4. Validate input data format

---

## 🔄 Version Control Best Practices

### Commit Messages
```
feat: Add new analytics endpoint
fix: Resolve chart rendering issue
docs: Update API documentation
style: Format code with prettier
refactor: Simplify data processing
test: Add unit tests for predictions
```

### Branch Strategy
```
main - Production ready code
develop - Development branch
feature/feature-name - New features
bugfix/issue-name - Bug fixes
hotfix/critical-fix - Production hotfixes
```

---

## 📚 Resources

### Documentation
- FastAPI: https://fastapi.tiangolo.com/
- React: https://react.dev/
- Recharts: https://recharts.org/
- Tailwind CSS: https://tailwindcss.com/

### Tutorials
- FastAPI + ML: Search for "FastAPI scikit-learn deployment"
- React Dashboard: Search for "React admin dashboard tutorial"
- Data Visualization: Search for "Recharts tutorial"

---

## 💡 Feature Ideas for Future

### High Priority
- [ ] User authentication & authorization
- [ ] PDF report generation
- [ ] Email notifications for high-risk schools
- [ ] Data export (Excel, CSV)
- [ ] Advanced filtering options

### Medium Priority
- [ ] Real-time data sync
- [ ] Mobile app (React Native)
- [ ] Multi-district comparison
- [ ] Trend predictions (forecasting)
- [ ] Custom dashboard widgets

### Low Priority
- [ ] Dark mode
- [ ] Internationalization (i18n)
- [ ] Accessibility improvements (WCAG)
- [ ] Performance monitoring
- [ ] A/B testing framework

---

## 🎯 Quick Reference Commands

### Backend
```bash
# Start server
uvicorn app.main:app --reload --port 8000

# Run tests
pytest tests/

# Check code style
flake8 app/

# Install dependencies
pip install -r requirements.txt
```

### Frontend
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Install dependencies
npm install

# Clear cache
Remove-Item -Recurse -Force node_modules/.vite
```

---

## 📞 Getting Help

1. Check this guide first
2. Review existing code for patterns
3. Check API documentation: http://localhost:8000/docs
4. Search project issues/documentation
5. Ask specific questions with context

---

**Last Updated:** December 2024  
**Version:** 1.0.0  
**Maintained By:** ShikshaPulse Development Team

