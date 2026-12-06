# ShikshaPulse - School Risk Screening Prototype

An analytics and model-screening prototype built from processed school records for Nashik District, Maharashtra.

## 🌟 Overview

ShikshaPulse summarizes 16,709 processed records from Nashik District. These rows are not confirmed to represent unique schools. The model classifies a generated proxy label; it has not been validated as a forecast of future student dropout.

### Key Features

- **Proxy-label screening** - Random Forest classification
- **Processed-data summaries** - Dashboard metrics calculated from the bundled CSV
- **Record-level screening** - Results must not be interpreted as observed dropout risk
- **Data visualizations** - Dataset counts, coverage, and aggregate scores
- **Responsive Design** - Works on desktop, tablet, and mobile
- **RESTful API** - 15+ documented endpoints

## 📊 System Architecture

```
ShikshaPulse/
├── backend/          # FastAPI + ML Model
│   ├── app/
│   │   ├── api/      # REST endpoints
│   │   ├── database/ # Data access layer
│   │   ├── schemas/  # Pydantic models
│   │   └── services/ # Business logic
│   └── models/       # Trained ML models
├── frontend/         # React + Tailwind
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── public/
└── data/            # Processed datasets
    └── processed/
```

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 18+
- npm or yarn

### Option 1: Use Startup Scripts (Windows)

**Start Everything:**
```bash
# Double-click START_ALL.bat
# Or run from command line:
START_ALL.bat
```

**Start Backend Only:**
```bash
START_BACKEND.bat
```

**Start Frontend Only:**
```bash
START_FRONTEND.bat
```

### Option 2: Manual Start

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 🌐 Access Points

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:5173 | Main dashboard |
| Backend API | http://localhost:8000 | REST API |
| API Docs | http://localhost:8000/docs | Swagger UI |
| Redoc | http://localhost:8000/redoc | Alternative docs |

## 📱 Application Pages

### Dashboard (`/`)
- Summary of 16,709 processed records from Nashik District
- Proxy-label counts and enrollment coverage
- Aggregate facility and teacher metrics

### Districts (`/districts`)
- District cards with risk indicators
- Filtering and sorting
- Summary statistics
- Click-through to details

### Schools (`/schools`)
- Dual view: List and Rankings
- Sortable columns
- District filtering; proxy-label filters are unavailable without a school-ID crosswalk
- Pagination support

### Analytics (`/analytics`)
- Proxy-label distribution and data coverage
- Aggregate facility, safety, and teacher metrics
- No enrollment trend is shown because 2025-26 enrollment totals are absent

### Prediction (`/attrition`)
- Proxy-risk classification form
- Step-by-step wizard
- Real-time validation
- Sample data scenarios

## 🎯 Key Metrics

- **16,709** Processed records (not confirmed unique schools)
- **15,930 (95.3%)** Proxy-positive records
- **779 (4.7%)** Proxy-negative records
- **Nashik District only** in the bundled feature dataset

## 🔧 Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **Scikit-learn** - Machine learning
- **Pandas** - Data processing
- **Uvicorn** - ASGI server

### Frontend
- **React 18** - UI framework
- **React Router 6** - Routing
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Vite** - Build tool

### Data
- **CSV-based** - Processed UDISE+ data
- **Feature Engineering** - 28 features
- **Time Series** - Multi-year analysis

## 📡 API Endpoints

### Analytics
- `GET /analytics/summary` - Dashboard metrics
- `GET /analytics/districts` - District statistics
- `GET /analytics/rankings` - School rankings
- `GET /analytics/trends` - Historical trends

### Districts
- `GET /districts` - All districts
- `GET /districts/{name}` - District details
- `GET /districts/{name}/schools` - District schools

### Schools
- `GET /schools` - School list (with filters)
- `GET /schools/{id}` - School details

### Predictions
- `POST /predictions/attrition` - Predict risk
- `POST /predictions/validate` - Validate input

See [API Documentation](http://localhost:8000/docs) for complete details.

## 🧠 Machine Learning Model

### Algorithm
**Random Forest Classifier**

### Features (28 total)
- School category, type, location
- Teacher metrics (count, gender, qualification)
- Enrollment data (multi-year)
- Facility and safety scores
- Growth rates and trends

### Internal proxy-label holdout results
- **Accuracy:** 99.97%
- **Precision:** 99.97%
- **Recall:** 100%
- **F1 Score:** 99.98%
- **ROC-AUC:** 1.00

These metrics come from a random 80/20 split (3,342 test rows) and measure how well the classifier reproduces the generated proxy label. That label is created from enrollment change, teacher gap rate, and facility score, which are also model inputs. This is not an independent or prospective evaluation of future student attrition.

### Training Data
- **16,709 records** in the processed feature dataset
- **3 academic years** (2023-26)
- **NASHIK district only**

## 📂 Data Structure

### Raw Data
Located in `data/processed/`:
- `final_master_clean.csv` - Clean consolidated data
- `feature_dataset.csv` - ML-ready features
- `merged/` - Year-wise merged files
- `standardized/` - Standardized by year

### Key Columns
- School-related identifiers (where present), district
- Enrollment (total, boys, girls by year)
- Teachers (count, gender, type, training)
- Facilities (score, readiness, safety)
- Calculated features (growth rates, ratios)

## 🔍 Use Cases

### For Education Officers
- Explore records flagged by the proxy-label rule
- Review available aggregate measures
- Validate source data and local context before acting

### For School Administrators
- Review the classifier's proxy-label result
- Review available enrollment and staffing values
- Validate source records before drawing conclusions
- Monitor key metrics

### For Policy Makers
- Single-district descriptive analytics
- Resource allocation planning
- Policy impact assessment
- Trend analysis only when complete comparable year data is available

## 🐛 Troubleshooting

### Backend Issues

**Port 8000 in use:**
```bash
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Module not found:**
```bash
pip install -r requirements.txt
```

### Frontend Issues

**Port 5173 in use:**
```bash
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

**Build errors:**
```bash
cd frontend
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force node_modules/.vite
npm install
npm run dev
```

### API Connection

**CORS errors:**
- Check backend CORS settings in `main.py`
- Verify `VITE_API_BASE_URL` in frontend `.env`

**404 errors:**
- Ensure backend is running
- Check API endpoint URLs
- Verify data files exist

## Performance

No deployment-specific response-time or rendering benchmarks are published. Measure performance in the target environment before setting service targets.

## 🔒 Security

- Input validation on all endpoints
- CORS protection
- Error boundary handling
- XSS protection (React)
- Environment variable configuration

## 🚧 Future Enhancements

- [ ] User authentication system
- [ ] School-specific dashboards
- [ ] Email alert notifications
- [ ] PDF report generation
- [ ] Mobile app (React Native)
- [ ] Additional ML models
- [ ] Real-time data sync
- [ ] Multi-district comparison

## 📝 Development

### Adding New Features

1. **Backend (API):**
   - Add route in `backend/app/api/`
   - Implement logic in `backend/app/services/`
   - Add schema in `backend/app/schemas/`

2. **Frontend (UI):**
   - Create component in `frontend/src/components/`
   - Add route in `frontend/src/App.jsx`
   - Implement API call in `frontend/src/services/api.js`

### Code Style

- **Python:** PEP 8
- **JavaScript:** ESLint + Prettier
- **CSS:** Tailwind utility-first

### Testing

**Backend:**
```bash
python -m pytest tests/test_api.py -q
```

**Frontend:**
```bash
cd frontend
npm run build
```

## 📄 License

Educational project for exploratory school-record analysis in Nashik District, Maharashtra.

## 👥 Contributors

Developed for improving education outcomes in Maharashtra schools.

## 📞 Support

For questions or issues:
1. Check the troubleshooting guide
2. Review API documentation
3. Contact the development team

---

## 🎉 Getting Started Now

1. **Clone or download** the project
2. **Run START_ALL.bat** (Windows)
   - Or follow manual installation steps above
3. **Open browser** to http://localhost:5173
4. **Explore** the dashboard and features

---

**Built with ❤️ for better education in Maharashtra**
