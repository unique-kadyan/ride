import { useState } from 'react'
import DataTable from '../components/common/DataTable'
import type { Driver } from '../types'

export default function Drivers() {
  const [filter, setFilter] = useState('all')

  // Mock data
  const drivers: Driver[] = [
    { id: 1, phone: '+91 9876543220', name: 'Rajesh Kumar', email: 'rajesh@example.com', kycStatus: 'APPROVED', subscriptionType: 'MONTHLY', availabilityStatus: 'AVAILABLE', rating: 4.9, totalRides: 234, totalEarnings: 125000, createdAt: '2024-01-10' },
    { id: 2, phone: '+91 9876543221', name: 'Suresh Patel', email: 'suresh@example.com', kycStatus: 'APPROVED', subscriptionType: 'DAILY', availabilityStatus: 'ON_TRIP', rating: 4.7, totalRides: 156, totalEarnings: 78000, createdAt: '2024-02-15' },
    { id: 3, phone: '+91 9876543222', name: 'Amit Singh', email: 'amit@example.com', kycStatus: 'PENDING', subscriptionType: 'NONE', availabilityStatus: 'OFFLINE', rating: 0, totalRides: 0, totalEarnings: 0, createdAt: '2024-03-01' },
  ]

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Name' },
    { key: 'phone', header: 'Phone' },
    {
      key: 'kycStatus',
      header: 'KYC',
      render: (driver: Driver) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          driver.kycStatus === 'APPROVED' ? 'bg-green-100 text-green-800' :
          driver.kycStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
        }`}>
          {driver.kycStatus}
        </span>
      )
    },
    {
      key: 'availabilityStatus',
      header: 'Status',
      render: (driver: Driver) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          driver.availabilityStatus === 'AVAILABLE' ? 'bg-green-100 text-green-800' :
          driver.availabilityStatus === 'ON_TRIP' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {driver.availabilityStatus}
        </span>
      )
    },
    { key: 'rating', header: 'Rating' },
    { key: 'totalRides', header: 'Rides' },
    {
      key: 'totalEarnings',
      header: 'Earnings',
      render: (driver: Driver) => `₹${driver.totalEarnings.toLocaleString()}`
    },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Drivers</h1>
        <div className="flex space-x-2">
          {['all', 'online', 'pending-kyc'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-md text-sm ${
                filter === f
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {f === 'all' ? 'All' : f === 'online' ? 'Online' : 'Pending KYC'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <DataTable data={drivers} columns={columns} />
      </div>
    </div>
  )
}
