import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import ContactDashboard from './pages/ContactDashboard'
import AdminDashboard from './pages/AdminDashboard'
import Landing from './pages/Landing'
import DetectionHub from './pages/DetectionHub'
import SOSDetectionService from './services/SOSDetectionService'

function App() {
  return (
    <AuthProvider>
      <Router>
        <SOSDetectionService />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />
          <Route
            path="/contact-dashboard"
            element={
              <PrivateRoute>
                <ContactDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute adminOnly>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
        <Route
          path="/sos-monitor"
          element={
            <PrivateRoute>
              <DetectionHub />
            </PrivateRoute>
          }
        />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App

