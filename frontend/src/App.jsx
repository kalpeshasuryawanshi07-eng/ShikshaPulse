import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Districts from './pages/Districts'
import DistrictDetails from './pages/DistrictDetails'
import Schools from './pages/Schools'
import SchoolDetails from './pages/SchoolDetails'
import Attrition from './pages/Attrition'
import Analytics from './pages/Analytics'
import Infrastructure from './pages/Infrastructure'
import About from './pages/About'
import NotFound from './pages/NotFound'

function App() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/districts" element={<Districts />} />
        <Route path="/districts/:id" element={<DistrictDetails />} />
        <Route path="/schools" element={<Schools />} />
        <Route path="/schools/:id" element={<SchoolDetails />} />
        <Route path="/attrition" element={<Attrition />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/infrastructure" element={<Infrastructure />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default App
