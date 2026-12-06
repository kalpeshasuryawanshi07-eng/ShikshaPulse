# ShikshaPulse

ShikshaPulse is an educational data analytics and school attrition screening prototype developed for Nashik District, Maharashtra. It combines enrollment, teacher, facility, safety, infrastructure, and quality data to provide dashboards, analytical insights, and proxy-risk predictions.

> **Disclaimer:** ShikshaPulse is a research and decision-support prototype. Its proxy label is not equivalent to confirmed student attrition or future dropout. Predictions must be reviewed alongside verified government records and local expertise before making administrative decisions.

## Overview

The project helps education administrators and researchers explore patterns across processed school records and identify areas that may require further investigation.

The current dataset contains 16,709 processed records from Nashik District across the academic years 2023-24, 2024-25, and 2025-26. The records do not represent confirmed unique schools, and the system should not be interpreted as an official school risk-ranking platform.

## Key Features

- Interactive education analytics dashboard
- District-level and school-level record exploration
- Enrollment, gender, infrastructure, facility, and teacher analysis
- Proxy attrition-risk screening
- Random Forest-based classification
- Feature importance and model evaluation reports
- REST API for analytics and predictions
- Responsive React-based frontend
- Data quality and feature-generation scripts
- Modular backend architecture
- Reusable preprocessing and machine-learning workflows

## Current Pages

### Dashboard

Provides key dataset metrics, proxy-risk summaries, enrollment coverage, facility scores, teacher information, and recent analytical insights.

### Districts

Displays district-level summaries and record statistics.

### Schools

Offers list and ranking views for exploring available school records. Proxy-risk filtering is limited where a verified school-ID crosswalk is unavailable.

### Analytics

Visualizes:

- Proxy-label distribution
- Enrollment coverage
- Facility indicators
- Safety indicators
- Teacher distribution
- Infrastructure and quality measures
- Dataset-level trends

### Attrition Screening

Provides a guided prediction form that generates a proxy-risk classification using 28 selected features.

### Infrastructure and Reporting

Reviews infrastructure-related measures and existing model quality reports.

## Dataset

The project uses processed UDISE+ style data containing:

- School category and type
- District and location indicators
- Enrollment records
- Boys and girls enrollment counts
- Teacher counts
- Teacher gender and qualification indicators
- Facility availability
- Safety measures
- Infrastructure scores
- Quality indicators
- Annual enrollment and growth features

The raw and processed datasets are intentionally excluded from the public repository.

## Technology Stack

### Backend

- Python
- FastAPI
- Pandas
- Scikit-learn
- Uvicorn
- Pydantic

### Frontend

- React
- Vite
- React Router
- Tailwind CSS
- Recharts
- JavaScript

### Machine Learning

- Random Forest Classifier
- Feature engineering pipelines
- Proxy-target creation
- Model evaluation
- Feature importance analysis

## Project Structure

```text
ShikshaPulse/
├── backend/
│   └── app/
│       ├── api/
│       ├── database/
│       ├── schemas/
│       └── services/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── data/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       └── utils/
├── ml/
│   ├── attrition/
│   ├── explainability/
│   ├── features/
│   ├── preprocessing/
│   └── quality/
├── scripts/
├── tests/
├── docs/
└── models/
```

## Installation

### Requirements

- Python 3.8 or newer
- Node.js 18 or newer
- npm or yarn

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API documentation may be accessed through the `/docs` route when the backend is running.

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## API Overview

### Analytics

- Dashboard summary
- District statistics
- School rankings
- Historical and aggregate trends

### Districts

- District lists
- District information
- District school records

### Schools

- School list with filtering
- Record details
- Ranking views

### Predictions

- Proxy attrition-risk prediction
- Prediction input validation
- Prediction service integration

## Machine Learning Model

The current model uses a Random Forest classifier with 28 engineered features.

The existing holdout evaluation reports:

- Accuracy: 99.97%
- Precision: 99.97%
- Recall: 100%
- F1 Score: 99.98%
- ROC-AUC: 1.00

These metrics evaluate how accurately the model reproduces a generated proxy label in a random 80/20 holdout split. The label is derived from enrollment change, teacher gap rate, and facility score, some of which are model inputs.

Therefore, these results do not demonstrate the ability to predict actual future student attrition and should not be presented as independent or prospective evidence.

## Data and Model Limitations

- Records may contain duplicates and should not be assumed to represent unique schools.
- A verified school identifier crosswalk is not currently available.
- The 2025-26 enrollment totals are incomplete.
- The proxy label is generated rather than observed.
- A random holdout split is not the same as real-world future validation.
- Evaluation metrics do not establish causality.
- Risk predictions may reflect dataset bias or missing information.
- The system has not been validated for institutional decision-making.

## Development Status

This project is currently a prototype for educational and research purposes. It demonstrates:

- End-to-end data processing
- Feature engineering
- Machine-learning model integration
- FastAPI backend development
- Interactive React dashboard development
- Data quality reporting
- REST API implementation
- Model explanation and evaluation workflows

## Future Scope

### Verified Attrition Data

- Connect to verified student and school data
- Build longitudinal student-level or school-level datasets
- Replace proxy labels with confirmed outcomes
- Create an official school-ID crosswalk

### Advanced Machine Learning

- Time-series and longitudinal modeling
- Explainable AI analysis
- Bias and fairness evaluation
- Confidence intervals and uncertainty estimates
- Cross-district and cross-year validation
- Model drift monitoring
- Automated retraining pipelines
- Comparison of multiple machine-learning models

### Multi-District Expansion

- Add district-level integration
- Create state-level comparison tools
- Standardize data from multiple regions
- Support multilingual school and administrative records

### Data Governance

- Role-based access control
- Encrypted data storage
- Audit logs
- Data versioning
- Privacy-preserving data processing
- Secure API authentication
- Anonymization and aggregation policies

### User and Institutional Features

- School administrator dashboards
- District officer portals
- Alert and notification workflows
- Verified intervention tracking
- PDF and Excel report generation
- Mobile-responsive administrative tools
- Offline access for low-connectivity areas
- Email and SMS notifications

### Platform Deployment

- Cloud deployment
- CI/CD automation
- Containerized services
- Database migration
- External data-source integration
- API monitoring
- Production error tracking
- Backup and disaster recovery

## Responsible Use

ShikshaPulse should be used to support investigation and resource planning, not to punish schools or students. Decisions should be based on verified evidence, transparent reasoning, community consultation, and approval from qualified education authorities.

## Testing

Backend tests:

```bash
python -m pytest tests/test_api.py -q
```

Frontend build:

```bash
cd frontend
npm run build
```

## Contributing

Contributions should focus on:

- Improving data validation
- Adding responsible machine-learning workflows
- Improving model transparency
- Enhancing accessibility
- Strengthening test coverage
- Expanding documentation
- Supporting verified district and state datasets
- Improving frontend and backend reliability

## License

No license has been included in the repository. Code is shared for educational and portfolio purposes unless the repository owner later defines a software license.

## Author

Kalpesh Asuryawanshi

## Acknowledgements

- Maharashtra education data sources
- UDISE+ data framework
- Open-source Python and JavaScript communities
- Educational administrators and researchers contributing to school analytics and data quality improvement
