# ShikshaPulse Frontend

Modern React dashboard for school attrition prediction and analytics.

## 🚀 Features

- **Interactive Dashboard** - Real-time metrics with live data
- **Data Visualization** - 5 chart types using Recharts
- **Predictive Analytics** - AI-powered risk assessment
- **Responsive Design** - Mobile-first approach
- **Error Handling** - Comprehensive error boundaries and retry logic
- **Loading States** - Skeleton screens for better UX

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on port 8000

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create environment file:**
   ```bash
   copy .env.example .env
   ```

3. **Configure environment variables** (optional):
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   ```

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```
Access at: http://localhost:5173

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── charts/        # Chart components (Recharts)
│   │   ├── Navbar.jsx     # Navigation bar
│   │   ├── Loading.jsx    # Loading states
│   │   ├── Skeleton.jsx   # Skeleton loaders
│   │   ├── Toast.jsx      # Notifications
│   │   └── ...
│   ├── pages/             # Page components
│   │   ├── Dashboard.jsx  # Main dashboard
│   │   ├── Analytics.jsx  # Advanced analytics
│   │   ├── Districts.jsx  # Districts overview
│   │   ├── Schools.jsx    # Schools listing
│   │   ├── Attrition.jsx  # Prediction form
│   │   └── ...
│   ├── services/          # API services
│   │   └── api.js        # API client
│   ├── hooks/            # Custom React hooks
│   │   └── useToast.js   # Toast notifications
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── public/               # Static assets
├── package.json          # Dependencies
├── vite.config.js       # Vite configuration
└── tailwind.config.js   # Tailwind CSS config
```

## 🎨 Key Technologies

- **React 18** - UI framework
- **React Router 6** - Routing
- **Recharts** - Data visualization
- **Tailwind CSS** - Styling
- **Vite** - Build tool

## 📊 Available Pages

| Route | Description |
|-------|-------------|
| `/` | Main dashboard with metrics and charts |
| `/districts` | District overview cards |
| `/districts/:id` | District details |
| `/schools` | Schools listing with filters |
| `/schools/:id` | School details |
| `/analytics` | Advanced analytics and visualizations |
| `/attrition` | AI prediction form |

## 🔧 Configuration

### Vite Config (`vite.config.js`)
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0'
  },
  optimizeDeps: {
    include: ['react-is', 'recharts']
  }
})
```

### Tailwind Config (`tailwind.config.js`)
Custom colors, animations, and utilities are configured for the design system.

## 📡 API Integration

The frontend connects to the backend API at `http://localhost:8000` by default.

**Key API Endpoints:**
- `GET /analytics/summary` - Dashboard metrics
- `GET /districts` - Districts list
- `GET /schools` - Schools list
- `POST /predictions/attrition` - Risk prediction
- `GET /analytics/rankings` - School rankings

See `src/services/api.js` for complete API documentation.

## 🎯 Components

### Charts
- **EnrollmentTrendChart** - Line chart for enrollment trends
- **RiskDistributionChart** - Pie chart for risk levels
- **FacilityScoresChart** - Bar chart for facility metrics
- **TeacherDistributionChart** - Stacked bar for teacher data
- **EnrollmentGenderChart** - Area chart for gender distribution

### UI Components
- **Navbar** - Responsive navigation with mobile menu
- **Loading** - Loading spinner with customizable messages
- **Skeleton** - Skeleton loaders for content
- **ErrorMessage** - Error display with retry button
- **EmptyState** - No data placeholders
- **Toast** - Notification system
- **Breadcrumb** - Navigation breadcrumbs
- **ErrorBoundary** - Error catching component

## 🐛 Troubleshooting

### Port already in use
```bash
# Kill process on port 5173
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Module not found errors
```bash
# Clear node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```

### Vite cache issues
```bash
# Clear Vite cache
Remove-Item -Recurse -Force node_modules/.vite
npm run dev
```

### API connection errors
- Ensure backend is running on port 8000
- Check CORS settings in backend
- Verify VITE_API_BASE_URL in .env

## 📈 Performance

- **Code Splitting** - Automatic route-based splitting
- **Lazy Loading** - Components loaded on demand
- **Optimized Builds** - Minified and tree-shaken
- **Asset Optimization** - Compressed images and fonts

## 🔒 Security

- **XSS Protection** - React's built-in protection
- **CSRF** - Token-based protection (backend)
- **Input Validation** - Client-side validation
- **Error Boundaries** - Graceful error handling

## 📝 Development Guidelines

1. **Component Structure** - Keep components small and focused
2. **Prop Validation** - Use PropTypes or TypeScript
3. **Error Handling** - Always implement error boundaries
4. **Loading States** - Show skeleton loaders
5. **Code Style** - Follow ESLint rules
6. **Naming** - Use descriptive component names
7. **Comments** - Document complex logic
8. **Testing** - Test critical user flows

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

This project is part of the ShikshaPulse school attrition prediction system.

## 👥 Support

For issues or questions, please contact the development team.

---

**Built with ❤️ for better education outcomes**
