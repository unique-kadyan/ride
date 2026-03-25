import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import Drivers from './pages/Drivers'
import Rides from './pages/Rides'
import Pricing from './pages/Pricing'
import ScheduledRides from './pages/ScheduledRides'
import Subscriptions from './pages/Subscriptions'
import Incentives from './pages/Incentives'
import SafetyDashboard from './pages/SafetyDashboard'
import Payments from './pages/Payments'
import Notifications from './pages/Notifications'
import Outstation from './pages/Outstation'
import Referrals from './pages/Referrals'
import Rentals from './pages/Rentals'
import Corporate from './pages/Corporate'
import Loyalty from './pages/Loyalty'
import Login from './pages/Login'
import { useAuthStore } from './store/authStore'

function App() {
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) {
    return <Login />
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/users" element={<Users />} />
        <Route path="/drivers" element={<Drivers />} />
        <Route path="/rides" element={<Rides />} />
        <Route path="/scheduled-rides" element={<ScheduledRides />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/incentives" element={<Incentives />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/safety" element={<SafetyDashboard />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/referrals" element={<Referrals />} />
        <Route path="/outstation" element={<Outstation />} />
        <Route path="/rentals" element={<Rentals />} />
        <Route path="/corporate" element={<Corporate />} />
        <Route path="/loyalty" element={<Loyalty />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App
