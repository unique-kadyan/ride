import DataTable from '../components/common/DataTable'
import type { Ride } from '../types'

export default function Rides() {
  // Mock data
  const rides: Ride[] = [
    { id: 1001, userId: 1, driverId: 1, status: 'COMPLETED', vehicleType: 'SEDAN', pickupAddress: 'Koramangala, Bangalore', dropAddress: 'Indiranagar, Bangalore', estimatedFare: 250, actualFare: 275, distance: 8.5, createdAt: '2024-03-15 10:30', completedAt: '2024-03-15 11:05' },
    { id: 1002, userId: 2, driverId: 2, status: 'ON_TRIP', vehicleType: 'MINI', pickupAddress: 'HSR Layout, Bangalore', dropAddress: 'Electronic City, Bangalore', estimatedFare: 320, distance: 12.3, createdAt: '2024-03-15 11:15' },
    { id: 1003, userId: 3, status: 'SEARCHING_DRIVER', vehicleType: 'SUV', pickupAddress: 'Whitefield, Bangalore', dropAddress: 'MG Road, Bangalore', estimatedFare: 450, distance: 15.7, createdAt: '2024-03-15 11:20' },
  ]

  const columns = [
    { key: 'id', header: 'Ride ID' },
    {
      key: 'status',
      header: 'Status',
      render: (ride: Ride) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          ride.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
          ride.status === 'ON_TRIP' ? 'bg-blue-100 text-blue-800' :
          ride.status === 'CANCELLED_BY_USER' || ride.status === 'CANCELLED_BY_DRIVER' ? 'bg-red-100 text-red-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {ride.status}
        </span>
      )
    },
    { key: 'vehicleType', header: 'Vehicle' },
    { key: 'pickupAddress', header: 'Pickup' },
    { key: 'dropAddress', header: 'Drop' },
    {
      key: 'estimatedFare',
      header: 'Est. Fare',
      render: (ride: Ride) => `₹${ride.estimatedFare}`
    },
    {
      key: 'actualFare',
      header: 'Actual Fare',
      render: (ride: Ride) => ride.actualFare ? `₹${ride.actualFare}` : '-'
    },
    { key: 'createdAt', header: 'Created' },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Rides</h1>
        <div className="flex space-x-4">
          <select className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input
            type="date"
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <DataTable data={rides} columns={columns} />
      </div>
    </div>
  )
}
