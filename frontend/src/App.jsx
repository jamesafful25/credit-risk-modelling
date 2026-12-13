
import { Routes, Route, Navigate } from 'react-router-dom'

import AppLayout from './layouts/AppLayout'

import Dashboard from './pages/Dashboard'
import LoanAssessment from './pages/LoanAssessment'
import ApplicationHistory from './pages/ApplicationHistory'
import RiskAnalytics from './pages/RiskAnalytics'
import ModelPerformance from './pages/ModelPerformance'


function App() {

  return (

    <Routes>

      <Route element={<AppLayout />}>

        <Route
          index
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/loan-assessment"
          element={<LoanAssessment />}
        />

        <Route
          path="/application-history"
          element={<ApplicationHistory />}
        />

        <Route
          path="/risk-analytics"
          element={<RiskAnalytics />}
        />

        <Route
          path="/model-performance"
          element={<ModelPerformance />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

      </Route>

    </Routes>

  )
}


export default App
