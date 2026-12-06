# Architecture

ShikshaPulse follows a layered architecture combining a React frontend, FastAPI backend, and Python-based ML workflows.

## Layers

- Frontend: Vite + React + Tailwind for dashboard visualization
- Backend: FastAPI for school, district, analytics, and prediction endpoints
- Data: raw and processed school data prepared for modeling
- ML: preprocessing, features, training, evaluation, and explainability workflows
- Tests: smoke tests for backend and data pipeline functions

## Data flow

1. Raw district and school datasets enter the data pipeline.
2. Cleaning and feature engineering produce analysis-ready tables.
3. Results are surfaced through APIs and dashboard widgets.
4. Model explainability supports stakeholder review and intervention planning.
