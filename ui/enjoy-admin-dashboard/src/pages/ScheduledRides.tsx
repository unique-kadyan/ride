import { useState } from 'react'
import DataTable from '../components/common/DataTable'

interface ScheduledRide {
  id: number
  userId: number
  userName: string
  vehicleType: string
  pickupAddress: string
  dropAddress: string
  scheduledPickupTime: string
  estimatedFare: number
  scheduledRidePremium: number
  status: 'SCHEDULED' | 'DRIVER_ASSIGNED' | 'CANCELLED'
  driverId?: number
  driverName?: string
  createdAt: string
}

export default function ScheduledRides() {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'today' | 'week'>('upcoming')

  // Mock data for scheduled rides
  const scheduledRides: ScheduledRide[] = [
    {
      id: 2001,
      userId: 1,
      userName: 'Rahul Sharma',
      vehicleType: 'SEDAN',
      pickupAddress: 'Koramangala 5th Block, Bangalore',
      dropAddress: 'Kempegowda International Airport',
      scheduledPickupTime: '2024-03-16T06:30:00',
      estimatedFare: 850,
      scheduledRidePremium: 85,
      status: 'SCHEDULED',
      createdAt: '2024-03-15T10:30:00',
    },
    {
      id: 2002,
      userId: 2,
      userName: 'Priya Patel',
      vehicleType: 'SUV',
      pickupAddress: 'HSR Layout Sector 2, Bangalore',
      dropAddress: 'Whitefield Tech Park',
      scheduledPickupTime: '2024-03-16T09:00:00',
      estimatedFare: 620,
      scheduledRidePremium: 62,
      status: 'DRIVER_ASSIGNED',
      driverId: 5,
      driverName: 'Vijay Kumar',
      createdAt: '2024-03-14T15:20:00',
    },
    {
      id: 2003,
      userId: 3,
      userName: 'Amit Singh',
      vehicleType: 'PREMIUM',
      pickupAddress: 'Indiranagar 100 Feet Road, Bangalore',
      dropAddress: 'Electronic City Phase 1',
      scheduledPickupTime: '2024-03-17T14:00:00',
      estimatedFare: 1200,
      scheduledRidePremium: 120,
      status: 'SCHEDULED',
      createdAt: '2024-03-15T08:45:00',
    },
    {
      id: 2004,
      userId: 4,
      userName: 'Sneha Reddy',
      vehicleType: 'MINI',
      pickupAddress: 'MG Road Metro Station, Bangalore',
      dropAddress: 'Silk Board Junction',
      scheduledPickupTime: '2024-03-16T18:30:00',
      estimatedFare: 280,
      scheduledRidePremium: 28,
      status: 'CANCELLED',
      createdAt: '2024-03-15T12:00:00',
    },
  ]

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  const getTimeUntilPickup = (isoString: string) => {
    const pickupTime = new Date(isoString)
    const now = new Date()
    const diffMs = pickupTime.getTime() - now.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)

    if (diffMs < 0) return 'Past due'
    if (diffDays > 0) return `In ${diffDays} day${diffDays > 1 ? 's' : ''}`
    if (diffHours > 0) return `In ${diffHours} hour${diffHours > 1 ? 's' : ''}`
    return 'Soon'
  }

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'userName', header: 'User' },
    {
      key: 'vehicleType',
      header: 'Vehicle',
      render: (ride: ScheduledRide) => (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
          {ride.vehicleType}
        </span>
      ),
    },
    {
      key: 'scheduledPickupTime',
      header: 'Pickup Time',
      render: (ride: ScheduledRide) => (
        <div>
          <div className="font-medium">{formatDateTime(ride.scheduledPickupTime)}</div>
          <div className="text-xs text-gray-500">{getTimeUntilPickup(ride.scheduledPickupTime)}</div>
        </div>
      ),
    },
    { key: 'pickupAddress', header: 'Pickup' },
    { key: 'dropAddress', header: 'Drop' },
    {
      key: 'estimatedFare',
      header: 'Fare',
      render: (ride: ScheduledRide) => (
        <div>
          <div className="font-medium text-green-600">₹{ride.estimatedFare}</div>
          <div className="text-xs text-amber-600">+₹{ride.scheduledRidePremium} premium</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (ride: ScheduledRide) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            ride.status === 'SCHEDULED'
              ? 'bg-blue-100 text-blue-800'
              : ride.status === 'DRIVER_ASSIGNED'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {ride.status.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'driverName',
      header: 'Driver',
      render: (ride: ScheduledRide) => ride.driverName || '-',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (ride: ScheduledRide) => (
        <div className="flex space-x-2">
          {ride.status === 'SCHEDULED' && (
            <button className="text-primary-600 hover:text-primary-800 text-sm">
              Assign Driver
            </button>
          )}
          {ride.status !== 'CANCELLED' && (
            <button className="text-red-600 hover:text-red-800 text-sm">Cancel</button>
          )}
        </div>
      ),
    },
  ]

  // Filter statistics
  const stats = {
    total: scheduledRides.length,
    scheduled: scheduledRides.filter((r) => r.status === 'SCHEDULED').length,
    assigned: scheduledRides.filter((r) => r.status === 'DRIVER_ASSIGNED').length,
    cancelled: scheduledRides.filter((r) => r.status === 'CANCELLED').length,
    totalRevenue: scheduledRides
      .filter((r) => r.status !== 'CANCELLED')
      .reduce((sum, r) => sum + r.estimatedFare, 0),
    premiumRevenue: scheduledRides
      .filter((r) => r.status !== 'CANCELLED')
      .reduce((sum, r) => sum + r.scheduledRidePremium, 0),
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Scheduled Rides</h1>
        <div className="flex space-x-2">
          {(['all', 'upcoming', 'today', 'week'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-md text-sm capitalize ${
                filter === f
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">Total Scheduled</div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">Awaiting Driver</div>
          <div className="text-2xl font-bold text-blue-600">{stats.scheduled}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">Driver Assigned</div>
          <div className="text-2xl font-bold text-green-600">{stats.assigned}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">Expected Revenue</div>
          <div className="text-2xl font-bold text-emerald-600">₹{stats.totalRevenue.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">Premium Revenue</div>
          <div className="text-2xl font-bold text-amber-600">₹{stats.premiumRevenue.toLocaleString()}</div>
        </div>
      </div>

      {/* Urgent Rides Alert */}
      {scheduledRides.some(
        (r) =>
          r.status === 'SCHEDULED' &&
          new Date(r.scheduledPickupTime).getTime() - new Date().getTime() < 2 * 60 * 60 * 1000
      ) && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <span className="text-2xl mr-3">⚠️</span>
            <div>
              <div className="font-semibold text-amber-800">Urgent: Rides Need Driver Assignment</div>
              <div className="text-sm text-amber-700">
                Some scheduled rides are within 2 hours and don't have a driver assigned yet.
              </div>
            </div>
            <button className="ml-auto bg-amber-600 text-white px-4 py-2 rounded-md text-sm hover:bg-amber-700">
              View Urgent Rides
            </button>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow">
        <DataTable data={scheduledRides} columns={columns} />
      </div>

      {/* Quick Stats Footer */}
      <div className="mt-6 bg-blue-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-2xl mr-3">📅</span>
            <div>
              <div className="font-semibold text-blue-800">Scheduled Rides Feature</div>
              <div className="text-sm text-blue-600">
                Users can book rides up to 7 days in advance. Drivers are assigned 30 minutes before pickup.
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-blue-600">Premium Charge</div>
            <div className="text-lg font-bold text-blue-800">+10% of base fare</div>
          </div>
        </div>
      </div>
    </div>
  )
}
