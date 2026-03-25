import StatsCard from '../components/common/StatsCard'

export default function Dashboard() {
  // Mock data - in production, fetch from API
  const stats = {
    totalUsers: 12543,
    totalDrivers: 3241,
    activeRides: 156,
    completedRidesToday: 892,
    revenueToday: 45670,
    newUsersToday: 87,
    scheduledRidesToday: 24,
    scheduledRidesThisWeek: 156,
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon="👥"
          change="+12% from last month"
          changeType="positive"
        />
        <StatsCard
          title="Total Drivers"
          value={stats.totalDrivers.toLocaleString()}
          icon="🚗"
          change="+8% from last month"
          changeType="positive"
        />
        <StatsCard
          title="Active Rides"
          value={stats.activeRides}
          icon="📍"
        />
        <StatsCard
          title="Rides Today"
          value={stats.completedRidesToday}
          icon="✅"
          change="+5% from yesterday"
          changeType="positive"
        />
        <StatsCard
          title="Revenue Today"
          value={`₹${stats.revenueToday.toLocaleString()}`}
          icon="💰"
          change="+15% from yesterday"
          changeType="positive"
        />
        <StatsCard
          title="New Users Today"
          value={stats.newUsersToday}
          icon="🆕"
        />
      </div>

      {/* Scheduled Rides Section */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center">
          <span className="mr-2">📅</span> Scheduled Rides
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <StatsCard
            title="Scheduled Today"
            value={stats.scheduledRidesToday}
            icon="📅"
            change="12 need driver assignment"
            changeType="neutral"
          />
          <StatsCard
            title="Scheduled This Week"
            value={stats.scheduledRidesThisWeek}
            icon="📆"
            change="+23% from last week"
            changeType="positive"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Rides</h2>
          <p className="text-gray-500 text-sm">Real-time ride activity will appear here</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Upcoming Scheduled Rides</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div>
                <div className="font-medium text-sm">Rahul Sharma - SEDAN</div>
                <div className="text-xs text-gray-500">Koramangala to Airport</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-blue-600">6:30 AM</div>
                <div className="text-xs text-gray-500">Tomorrow</div>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div>
                <div className="font-medium text-sm">Priya Patel - SUV</div>
                <div className="text-xs text-gray-500">HSR Layout to Whitefield</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-green-600">9:00 AM</div>
                <div className="text-xs text-gray-500">Tomorrow</div>
              </div>
            </div>
            <a href="/scheduled-rides" className="block text-center text-sm text-primary-600 hover:text-primary-800 mt-2">
              View all scheduled rides →
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
