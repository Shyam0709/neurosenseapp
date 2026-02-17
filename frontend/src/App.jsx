import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import LoginPersonal from './pages/LoginPersonal'
import LoginHospital from './pages/LoginHospital'
import LoginDream from './pages/LoginDream'
import PersonalDashboard from './pages/PersonalDashboard'
import HospitalDashboard from './pages/HospitalDashboard'
import DreamDashboard from './pages/DreamDashboard'
import PersonalLiveMonitoring from './pages/PersonalLiveMonitoring'
import PersonalRecordedEEG from './pages/PersonalRecordedEEG'
import HospitalLiveMonitoring from './pages/HospitalLiveMonitoring'
import DreamMonitoring from './pages/DreamMonitoring'
import DreamRecordedEEG from './pages/DreamRecordedEEG'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login/personal" element={<LoginPersonal />} />
          <Route path="/login/hospital" element={<LoginHospital />} />
          <Route path="/login/dream" element={<LoginDream />} />
          
          <Route
            path="/personal/dashboard"
            element={
              <ProtectedRoute allowedRoles={['personal']}>
                <PersonalDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/personal/live-monitoring"
            element={
              <ProtectedRoute allowedRoles={['personal']}>
                <PersonalLiveMonitoring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/personal/recorded-eeg"
            element={
              <ProtectedRoute allowedRoles={['personal']}>
                <PersonalRecordedEEG />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/hospital/dashboard"
            element={
              <ProtectedRoute allowedRoles={['hospital']}>
                <HospitalDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/live-monitoring"
            element={
              <ProtectedRoute allowedRoles={['hospital']}>
                <HospitalLiveMonitoring />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/dream/dashboard"
            element={
              <ProtectedRoute allowedRoles={['dream']}>
                <DreamDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dream/monitoring"
            element={
              <ProtectedRoute allowedRoles={['dream']}>
                <DreamMonitoring />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dream/recorded-eeg"
            element={
              <ProtectedRoute allowedRoles={['dream']}>
                <DreamRecordedEEG />
              </ProtectedRoute>
            }
          />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
