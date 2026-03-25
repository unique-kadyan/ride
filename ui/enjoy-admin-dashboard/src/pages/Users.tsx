import { useState } from 'react'
import DataTable from '../components/common/DataTable'
import type { User } from '../types'

export default function Users() {
  const [searchTerm, setSearchTerm] = useState('')

  // Mock data - in production, fetch from API
  const users: User[] = [
    { id: 1, phone: '+91 9876543210', name: 'John Doe', email: 'john@example.com', status: 'ACTIVE', kycStatus: 'APPROVED', rating: 4.8, totalRides: 45, createdAt: '2024-01-15' },
    { id: 2, phone: '+91 9876543211', name: 'Jane Smith', email: 'jane@example.com', status: 'ACTIVE', kycStatus: 'PENDING', rating: 4.5, totalRides: 23, createdAt: '2024-02-20' },
    { id: 3, phone: '+91 9876543212', name: 'Bob Wilson', email: 'bob@example.com', status: 'ACTIVE', kycStatus: 'APPROVED', rating: 4.9, totalRides: 67, createdAt: '2024-01-05' },
  ]

  const columns = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Name' },
    { key: 'phone', header: 'Phone' },
    { key: 'email', header: 'Email' },
    {
      key: 'status',
      header: 'Status',
      render: (user: User) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          user.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {user.status}
        </span>
      )
    },
    { key: 'rating', header: 'Rating' },
    { key: 'totalRides', header: 'Total Rides' },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="bg-white rounded-lg shadow">
        <DataTable data={users} columns={columns} />
      </div>
    </div>
  )
}
