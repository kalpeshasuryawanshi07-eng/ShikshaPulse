# 🚀 ShikshaPulse - Complete Setup Guide

## ✅ Pre-Installation Checklist

- [ ] Python 3.8 or higher installed
- [ ] Node.js 18 or higher installed  
- [ ] Git installed (optional)
- [ ] Code editor installed (VS Code recommended)

## 📥 Step-by-Step Installation

### Step 1: Verify Prerequisites

```powershell
# Check Python version
python --version  # Should show 3.8+

# Check Node.js version
node --version    # Should show 18+

# Check npm version
npm --version
```

### Step 2: Backend Setup

```powershell
# Navigate to backend folder
cd "C:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse\backend"

# Install Python dependencies
pip install -r requirements.txt

# Verify installation
python -c "import fastapi, sklearn, pandas; print('All modules installed!')"
```

### Step 3: Frontend Setup

```powershell
# Navigate to frontend folder
cd "C:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse\frontend"

# Install Node dependencies
npm install

# Verify installation
npm list --depth=0
```

### Step 4: Start the Application

#### Option A: Use Batch Files (Easiest)

**Windows Users:**
```powershell
# Navigate to project root
cd "C:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse"

# Start both servers
START_ALL.bat
```

This will open two command windows:
- Backend on port 8000
- Frontend on port 5173

#### Option B: Manual Start (More Control)

**Terminal 1 - Backend:**
```powershell
cd backend
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

### Step 5: Verify Everything Works

1. **Open browser** to http://localhost:5173
2. **Check Dashboard** loads with data
3. **Test Navigation** - click through different pages
4. **Verify API** at http://localhost:8000/docs

## 🎯 Testing Each Feature

### ✅ Dashboard
1. Go to http://localhost:5173
2. Should see:
   - Total Schools: 16,709
   - Attrition Risk: ~95%
   - 5 interactive charts
   - District risk snapshots

### ✅ Districts Page
1. Click "Districts" in navigation
2. Should see:
   - District cards with colors
   - Filter buttons (All, High, Medium, Low)
   - Sort dropdown
   - Summary statistics

### ✅ Schools Page  
1. Click "Schools" in navigation
2. Should see:
   - Two view options (List/Rankings)
   - Filter by district and risk
   - Sortable columns
   - Pagination controls

### ✅ Analytics Page
1. Click "Analytics" in navigation
2. Should see:
   - Multiple charts
   - Filter controls
   - Summary statistics
   - Export buttons (placeholder)

### ✅ Prediction Form
1. Click "Prediction" in navigation
2. Should see:
   - Step-by-step wizard
   - Sample data buttons
   - Form validation
   - Prediction results after submit

## 🐛 Common Issues & Solutions

### Issue 1: "Port already in use"

**Backend (Port 8000):**
```powershell
netstat -ano | findstr :8000
taskkill /PID <PID_NUMBER> /F
```

**Frontend (Port 5173):**
```powershell
netstat -ano | findstr :5173
taskkill /PID <PID_NUMBER> /F
```

### Issue 2: "Module not found" (Backend)

```powershell
cd backend
pip install -r requirements.txt --upgrade
```

### Issue 3: "Cannot find module" (Frontend)

```powershell
cd frontend
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force node_modules/.vite
npm install
```

### Issue 4: "Failed to resolve import 'react-is'"

```powershell
cd frontend
npm install react-is --legacy-peer-deps
Remove-Item -Recurse -Force node_modules/.vite
npm run dev
```

### Issue 5: API Connection Errors

1. **Check backend is running:**
   - Go to http://localhost:8000
   - Should see: `{"message":"Welcome to ShikshaPulse API"}`

2. **Check API docs:**
   - Go to http://localhost:8000/docs
   - Should see Swagger UI

3. **Verify CORS settings:**
   - Check `backend/app/main.py`
   - Ensure `allow_origins=["*"]` or includes localhost:5173

### Issue 6: Charts Not Loading

```powershell
cd frontend
npm list recharts react-is
# If missing:
npm install recharts react-is --legacy-peer-deps
npm run dev
```

### Issue 7: CSS Not Loading

1. **Check Tailwind is installed:**
   ```powershell
   npm list tailwindcss
   ```

2. **Rebuild CSS:**
   ```powershell
   npm run dev
   ```

### Issue 8: Data Not Loading

1. **Verify data files exist:**
   ```powershell
   dir "C:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse\data\processed"
   ```

2. **Check required files:**
   - `final_master_clean.csv`
   - `feature_dataset.csv`

## 📁 File Structure Verification

Run this to verify all files are in place:

```powershell
cd "C:\Users\KALPESH\OneDrive\Desktop\School Attrition Project\ShikshaPulse"

# Check backend structure
Get-ChildItem backend -Recurse -Directory | Select-Object FullName

# Check frontend structure  
Get-ChildItem frontend\src -Recurse -Directory | Select-Object FullName

# Count components
Get-ChildItem frontend\src\components -Recurse -File | Measure-Object

# Count pages
Get-ChildItem frontend\src\pages -File | Measure-Object
```

**Expected Counts:**
- Frontend Components: ~20 files
- Frontend Pages: 10 files
- Backend API Routes: 4 files

## 🔧 Environment Configuration

### Backend (.env) - Optional
Create `backend/.env`:
```env
# Database (if using database instead of CSV)
DATABASE_URL=postgresql://user:pass@localhost/shikshapulse

# Model path
MODEL_PATH=../models/random_forest_attrition.pkl

# Debug mode
DEBUG=True
```

### Frontend (.env) - Optional
Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_TITLE=ShikshaPulse
```

## 📊 Performance Optimization

### Backend
- Uses uvicorn with auto-reload in development
- CSV data loading is optimized with pandas
- Model predictions cached where possible

### Frontend
- Vite for fast builds
- Code splitting by route
- Lazy loading for charts
- Optimized dependencies in vite.config.js

## 🎓 Learning Resources

### For Backend (FastAPI)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Uvicorn Documentation](https://www.uvicorn.org/)

### For Frontend (React)
- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)

## 🚀 Next Steps After Setup

1. **Explore the Dashboard**
   - Look at different charts
   - Try filtering data
   - Click through to details

2. **Test Predictions**
   - Go to Prediction page
   - Use sample data
   - Try custom values

3. **Analyze Districts**
   - View district cards
   - Sort by different criteria
   - Click for details

4. **Review API**
   - Open http://localhost:8000/docs
   - Test endpoints
   - Check response formats

5. **Customize**
   - Modify colors in tailwind.config.js
   - Add new charts
   - Create custom analyses

## 📞 Support

If you encounter issues not covered here:

1. Check the main README.md
2. Review API documentation
3. Check browser console for errors
4. Check terminal/command prompt for server errors
5. Verify all files are present

## ✅ Success Checklist

- [ ] Backend starts without errors
- [ ] Frontend starts and opens in browser
- [ ] Dashboard loads with data
- [ ] All navigation links work
- [ ] Charts display correctly
- [ ] Prediction form works
- [ ] No console errors
- [ ] API documentation accessible

---

## 🎉 You're All Set!

If all checks pass, your ShikshaPulse installation is complete and working properly!

**Enjoy analyzing school data! 📊🎓**

---

**Last Updated:** December 2024
**Version:** 1.0.0
