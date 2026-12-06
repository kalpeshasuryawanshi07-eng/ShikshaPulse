# 🤖 AI Assistant Prompt Template for ShikshaPulse

Use this prompt when working with AI assistants (ChatGPT, Claude, GitHub Copilot, etc.) on the ShikshaPulse project.

---

## 📋 Base Context Prompt

```
I'm working on ShikshaPulse, a full-stack ML application for school attrition prediction in Maharashtra, India.

PROJECT DETAILS:
- Purpose: Predict and prevent school attrition using AI
- Data: 16,709 schools, 3 academic years (2023-26), NASHIK district
- ML Model: Random Forest Classifier with 99.97% accuracy
- Features: 28 features (enrollment, teachers, facilities, safety)

TECHNOLOGY STACK:
Backend:
- Python 3.8+, FastAPI, Scikit-learn, Pandas
- Uvicorn ASGI server
- CSV-based data storage
- Model: random_forest_attrition.pkl

Frontend:
- React 18, Vite build tool
- React Router 6 for routing
- Tailwind CSS for styling
- Recharts for data visualization
- 37 components, 10 pages

STRUCTURE:
- backend/app/ - FastAPI application with API routes, services, schemas
- frontend/src/ - React application with components, pages, services
- data/processed/ - CSV datasets
- models/ - Trained ML models (.pkl files)

KEY FEATURES:
1. Dashboard - Real-time metrics with 5 interactive charts
2. Districts - Overview cards with risk indicators and filtering
3. Schools - List/Rankings views with sorting and pagination
4. Analytics - Advanced visualizations with date range filters
5. Prediction - AI-powered risk assessment form (28 inputs)
6. Responsive design, error handling, loading states

CURRENT STATUS:
- Backend: 15+ REST API endpoints, fully functional
- Frontend: Complete with all pages, charts, and components
- Testing: Backend API tested, frontend manually verified
- Documentation: README, setup guide, development guide included

PROJECT LOCATION:
C:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse\

RUNNING THE APP:
- Backend: uvicorn app.main:app --reload --port 8000
- Frontend: npm run dev (port 5173)
- Or use: START_ALL.bat (Windows)
```

---

## 🎯 Scenario-Specific Prompts

### For Adding New API Endpoint

```
Context: [Base Context from above]

TASK: Add a new API endpoint to [describe endpoint purpose]

REQUIREMENTS:
- Endpoint path: /[path]
- Method: [GET/POST/PUT/DELETE]
- Input: [describe input schema]
- Output: [describe output schema]
- Business logic: [describe what it should do]

CONSTRAINTS:
- Follow existing patterns in backend/app/api/
- Use Pydantic schemas in backend/app/schemas/
- Implement logic in backend/app/services/
- Include error handling
- Add docstrings
- Return appropriate HTTP status codes

EXISTING CODE REFERENCE:
- Similar endpoint: [mention similar endpoint if any]
- Schema example: [mention similar schema]
- Service example: [mention similar service]

Please provide:
1. Complete code for the new endpoint
2. Schema definition
3. Service function
4. How to test it (curl or Python requests)
```

### For Adding New Frontend Page

```
Context: [Base Context from above]

TASK: Create a new page component for [describe page purpose]

REQUIREMENTS:
- Page name: [PageName]
- Route: /[route-path]
- Features: [list key features]
- Data needed: [list data requirements]
- Design: [describe layout/design]

CONSTRAINTS:
- Use existing components from frontend/src/components/
- Follow Tailwind CSS utility classes
- Include loading state with Skeleton components
- Include error handling with ErrorMessage component
- Make it responsive (mobile, tablet, desktop)
- Add to App.jsx routing
- Add to Navbar.jsx navigation

EXISTING CODE REFERENCE:
- Similar page: [mention similar page]
- Components to use: Navbar, Loading, ErrorMessage, etc.

Please provide:
1. Complete page component code
2. API service function (if needed)
3. Route configuration
4. Navigation link addition
```

### For Adding New Chart

```
Context: [Base Context from above]

TASK: Create a new chart component to visualize [describe data]

REQUIREMENTS:
- Chart type: [Line/Bar/Pie/Area/Scatter]
- Data format: [describe data structure]
- Features: [tooltip, legend, responsive, etc.]
- Colors: [color scheme]

CONSTRAINTS:
- Use Recharts library
- Follow pattern in frontend/src/components/charts/
- Use ResponsiveContainer
- Include proper tooltips
- Handle empty data gracefully
- Use Tailwind colors: blue-600, green-600, red-600, etc.

EXISTING CODE REFERENCE:
- Similar chart: [mention existing chart]
- Data format example: [provide example data]

Please provide:
1. Complete chart component code
2. Usage example in a page
3. Sample data format
```

### For Debugging Issues

```
Context: [Base Context from above]

ISSUE: [Describe the problem]

SYMPTOMS:
- Error message: [paste error message]
- When it occurs: [describe when]
- Affected component/endpoint: [specify]
- Browser/environment: [specify]

WHAT I'VE TRIED:
1. [action 1]
2. [action 2]

RELEVANT CODE:
[paste relevant code snippet]

LOGS/CONSOLE OUTPUT:
[paste logs or console errors]

Please help me:
1. Identify the root cause
2. Provide a fix with explanation
3. Suggest how to prevent similar issues
```

### For Optimizing Performance

```
Context: [Base Context from above]

TASK: Optimize performance of [component/endpoint/feature]

CURRENT BEHAVIOR:
- Load time: [current time]
- Issue: [describe performance issue]
- Impact: [describe user impact]

CONSTRAINTS:
- Must maintain existing functionality
- Should not break existing code
- Prefer built-in optimizations over libraries

Please provide:
1. Analysis of performance bottleneck
2. Optimization strategy
3. Code changes needed
4. Expected improvement
5. How to measure improvement
```

### For Adding Tests

```
Context: [Base Context from above]

TASK: Add tests for [component/endpoint/feature]

REQUIREMENTS:
- Test type: [unit/integration/e2e]
- Coverage: [what should be tested]
- Framework: [pytest for backend, Jest for frontend]

TEST CASES:
1. [test case 1]
2. [test case 2]
3. [test case 3]

Please provide:
1. Complete test code
2. Setup/teardown if needed
3. Mock data if needed
4. How to run the tests
```

### For Refactoring Code

```
Context: [Base Context from above]

TASK: Refactor [component/service/module]

CURRENT CODE:
[paste current code]

ISSUES:
- [issue 1: e.g., too complex]
- [issue 2: e.g., duplicate code]
- [issue 3: e.g., hard to test]

GOALS:
- Improve readability
- Reduce complexity
- Maintain functionality
- Follow project patterns

Please provide:
1. Refactored code
2. Explanation of changes
3. Benefits of the refactoring
4. Any breaking changes
```

---

## 💡 Tips for Better AI Assistance

### 1. Be Specific
❌ "The form doesn't work"
✅ "The prediction form in Attrition.jsx doesn't submit when I click the button. Console shows: TypeError: Cannot read property 'map' of undefined"

### 2. Provide Context
Always include:
- Which file you're working in
- What you're trying to achieve
- What you've already tried
- Relevant error messages

### 3. Share Existing Code
Paste relevant code snippets so the AI can:
- Match your code style
- Understand your patterns
- Provide consistent solutions

### 4. Ask for Explanations
Don't just ask for code, ask:
- "Why does this work?"
- "What are the trade-offs?"
- "How does this fit the existing architecture?"

### 5. Request Complete Solutions
Ask for:
- Complete code (not just snippets)
- Comments explaining logic
- How to test the changes
- What files need to be updated

---

## 🔄 Prompt Templates by Role

### For Backend Developer
```
Context: [Base Context]
Role: Backend API Development
Focus: FastAPI endpoints, data processing, ML integration
Files: backend/app/api/, backend/app/services/
Patterns: Async/await, Pydantic schemas, dependency injection
```

### For Frontend Developer
```
Context: [Base Context]
Role: Frontend UI Development
Focus: React components, data visualization, responsive design
Files: frontend/src/components/, frontend/src/pages/
Patterns: Hooks, component composition, Tailwind utilities
```

### For Full-Stack Developer
```
Context: [Base Context]
Role: Full-stack Feature Development
Focus: End-to-end feature implementation
Files: Both backend and frontend
Patterns: API design, state management, error handling
```

### For Data Scientist
```
Context: [Base Context]
Role: ML Model Improvement
Focus: Model training, feature engineering, evaluation
Files: models/, data/processed/, backend/app/services/prediction_service.py
Patterns: Scikit-learn, pandas, model serialization
```

---

## 📚 Quick Reference Links

Include these in your prompts when relevant:

**Documentation:**
- FastAPI Docs: https://fastapi.tiangolo.com/
- React Docs: https://react.dev/
- Recharts Docs: https://recharts.org/
- Tailwind Docs: https://tailwindcss.com/

**Project Files:**
- API Service: frontend/src/services/api.js
- Main Routes: backend/app/main.py
- Component Library: frontend/src/components/
- Chart Examples: frontend/src/components/charts/

---

## ✅ Checklist Before Asking AI

- [ ] I've read the relevant documentation
- [ ] I've checked existing code for similar patterns
- [ ] I've tried searching for the error message
- [ ] I can explain what I want to achieve
- [ ] I can provide relevant code/error messages
- [ ] I know which files I need to modify

---

## 🎯 Example Complete Prompt

```
I'm working on ShikshaPulse, a school attrition prediction system.

TECH STACK:
- Backend: FastAPI, Python 3.8+, Scikit-learn
- Frontend: React 18, Tailwind CSS, Recharts
- Data: 16,709 schools, CSV-based

PROJECT LOCATION:
C:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse\

CURRENT TASK:
Add a new "Teacher Analysis" page that shows:
1. Teacher distribution by gender and qualification
2. Teacher-student ratio trends
3. Teacher shortage hotspots (map or chart)

REQUIREMENTS:
- Page route: /teachers
- Fetch data from: /analytics/teachers (need to create this endpoint)
- Charts: 3 charts (distribution, ratio trend, shortage map)
- Filters: By district, by year range
- Responsive design with loading and error states

EXISTING PATTERNS:
- Similar page: Analytics.jsx
- Similar charts: TeacherDistributionChart.jsx
- API pattern: services/api.js

Please provide:
1. Backend endpoint code (/analytics/teachers)
2. Frontend page component (Teachers.jsx)
3. Any new chart components needed
4. How to add to navigation
5. Testing steps

Keep code style consistent with existing files.
```

---

**Save this file as reference when working with AI assistants on ShikshaPulse!**

