import { useState } from 'react'
import DataTable from '../components/common/DataTable'
import StatsCard from '../components/common/StatsCard'

interface RentalBooking {
  id: number
  userId: number
  driverId?: number
  userName: string
  driverName?: string
  status: string
  vehicleType: string
  packageName: string
  pickupAddress: string
  includedHours: number
  includedKms: number
  actualHours: number
  actualKms: number
  basePrice: number
  extraCharges: number
  totalFare: number
  createdAt: string
  startedAt?: string
  endedAt?: string
}

interface RentalPackage {
  id: number
  name: string
  hours: number
  kilometers: number
  basePrice: number
  extraHourRate: number
  extraKmRate: number
  vehicleType: string
  active: boolean
}

export default function Rentals() {
  const [activeTab, setActiveTab] = useState<'bookings' | 'packages' | 'statistics'>('bookings')

  // Mock data - rentals
  const rentals: RentalBooking[] = [
    {
      id: 5001,
      userId: 1,
      driverId: 10,
      userName: 'Rahul Sharma',
      driverName: 'Rajesh Kumar',
      status: 'IN_PROGRESS',
      vehicleType: 'SEDAN',
      packageName: '4 Hours / 40 KM',
      pickupAddress: 'Koramangala, Bangalore',
      includedHours: 4,
      includedKms: 40,
      actualHours: 2,
      actualKms: 18,
      basePrice: 999,
      extraCharges: 0,
      totalFare: 999,
      createdAt: '2024-03-15 09:00',
      startedAt: '2024-03-15 09:30',
    },
    {
      id: 5002,
      userId: 2,
      driverId: 11,
      userName: 'Priya Patel',
      driverName: 'Suresh Reddy',
      status: 'COMPLETED',
      vehicleType: 'SUV',
      packageName: '8 Hours / 80 KM',
      pickupAddress: 'HSR Layout, Bangalore',
      includedHours: 8,
      includedKms: 80,
      actualHours: 9,
      actualKms: 95,
      basePrice: 2699,
      extraCharges: 375,
      totalFare: 3074,
      createdAt: '2024-03-14 08:00',
      startedAt: '2024-03-14 08:30',
      endedAt: '2024-03-14 17:30',
    },
    {
      id: 5003,
      userId: 3,
      userName: 'Amit Singh',
      status: 'SEARCHING_DRIVER',
      vehicleType: 'MINI',
      packageName: '2 Hours / 20 KM',
      pickupAddress: 'Whitefield, Bangalore',
      includedHours: 2,
      includedKms: 20,
      actualHours: 0,
      actualKms: 0,
      basePrice: 399,
      extraCharges: 0,
      totalFare: 399,
      createdAt: '2024-03-15 11:00',
    },
  ]

  // Mock data - packages
  const packages: RentalPackage[] = [
    { id: 1, name: '2 Hours / 20 KM - Mini', hours: 2, kilometers: 20, basePrice: 399, extraHourRate: 150, extraKmRate: 15, vehicleType: 'MINI', active: true },
    { id: 2, name: '2 Hours / 20 KM - Sedan', hours: 2, kilometers: 20, basePrice: 599, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SEDAN', active: true },
    { id: 3, name: '2 Hours / 20 KM - SUV', hours: 2, kilometers: 20, basePrice: 899, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SUV', active: true },
    { id: 4, name: '4 Hours / 40 KM - Mini', hours: 4, kilometers: 40, basePrice: 699, extraHourRate: 150, extraKmRate: 15, vehicleType: 'MINI', active: true },
    { id: 5, name: '4 Hours / 40 KM - Sedan', hours: 4, kilometers: 40, basePrice: 999, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SEDAN', active: true },
    { id: 6, name: '4 Hours / 40 KM - SUV', hours: 4, kilometers: 40, basePrice: 1499, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SUV', active: true },
    { id: 7, name: '8 Hours / 80 KM - Mini', hours: 8, kilometers: 80, basePrice: 1299, extraHourRate: 150, extraKmRate: 15, vehicleType: 'MINI', active: true },
    { id: 8, name: '8 Hours / 80 KM - Sedan', hours: 8, kilometers: 80, basePrice: 1799, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SEDAN', active: true },
    { id: 9, name: '8 Hours / 80 KM - SUV', hours: 8, kilometers: 80, basePrice: 2699, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SUV', active: true },
    { id: 10, name: '12 Hours / 120 KM - Mini', hours: 12, kilometers: 120, basePrice: 1799, extraHourRate: 150, extraKmRate: 15, vehicleType: 'MINI', active: true },
    { id: 11, name: '12 Hours / 120 KM - Sedan', hours: 12, kilometers: 120, basePrice: 2499, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SEDAN', active: true },
    { id: 12, name: '12 Hours / 120 KM - SUV', hours: 12, kilometers: 120, basePrice: 3699, extraHourRate: 150, extraKmRate: 15, vehicleType: 'SUV', active: true },
  ]

  // Statistics
  const stats = {
    activeRentals: 5,
    completedToday: 23,
    revenueToday: 45670,
    avgRentalDuration: 4.5,
    popularPackage: '4 Hours / 40 KM',
    completedThisWeek: 156,
    revenueThisWeek: 312500,
  }

  const rentalColumns = [
    { key: 'id', header: 'Rental ID' },
    { key: 'userName', header: 'Customer' },
    { key: 'driverName', header: 'Driver', render: (r: RentalBooking) => r.driverName || '-' },
    {
      key: 'status',
      header: 'Status',
      render: (rental: RentalBooking) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          rental.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
          rental.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
          rental.status === 'CANCELLED_BY_USER' || rental.status === 'CANCELLED_BY_DRIVER' ? 'bg-red-100 text-red-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {rental.status.replace(/_/g, ' ')}
        </span>
      )
    },
    { key: 'vehicleType', header: 'Vehicle' },
    { key: 'packageName', header: 'Package' },
    {
      key: 'usage',
      header: 'Usage',
      render: (r: RentalBooking) => `${r.actualHours}h / ${r.actualKms}km`
    },
    {
      key: 'totalFare',
      header: 'Fare',
      render: (rental: RentalBooking) => (
        <div>
          <span className="font-medium">Rs {rental.totalFare}</span>
          {rental.extraCharges > 0 && (
            <span className="text-xs text-red-500 ml-1">(+{rental.extraCharges})</span>
          )}
        </div>
      )
    },
    { key: 'createdAt', header: 'Created' },
  ]

  const packageColumns = [
    { key: 'id', header: 'ID' },
    { key: 'name', header: 'Package Name' },
    { key: 'hours', header: 'Hours' },
    { key: 'kilometers', header: 'KMs' },
    { key: 'vehicleType', header: 'Vehicle' },
    {
      key: 'basePrice',
      header: 'Base Price',
      render: (p: RentalPackage) => `Rs ${p.basePrice}`
    },
    {
      key: 'extraHourRate',
      header: 'Extra Hr Rate',
      render: (p: RentalPackage) => `Rs ${p.extraHourRate}/hr`
    },
    {
      key: 'extraKmRate',
      header: 'Extra KM Rate',
      render: (p: RentalPackage) => `Rs ${p.extraKmRate}/km`
    },
    {
      key: 'active',
      header: 'Status',
      render: (p: RentalPackage) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          p.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {p.active ? 'Active' : 'Inactive'}
        </span>
      )
    },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Car Rentals</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-2 rounded-md ${
              activeTab === 'bookings'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Bookings
          </button>
          <button
            onClick={() => setActiveTab('packages')}
            className={`px-4 py-2 rounded-md ${
              activeTab === 'packages'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Packages
          </button>
          <button
            onClick={() => setActiveTab('statistics')}
            className={`px-4 py-2 rounded-md ${
              activeTab === 'statistics'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Statistics
          </button>
        </div>
      </div>

      {activeTab === 'bookings' && (
        <>
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <StatsCard
              title="Active Rentals"
              value={stats.activeRentals}
              icon="🚗"
            />
            <StatsCard
              title="Completed Today"
              value={stats.completedToday}
              icon="✅"
            />
            <StatsCard
              title="Revenue Today"
              value={`Rs ${stats.revenueToday.toLocaleString()}`}
              icon="💰"
            />
            <StatsCard
              title="Avg Duration"
              value={`${stats.avgRentalDuration}h`}
              icon="⏱️"
            />
          </div>

          {/* Filters */}
          <div className="flex space-x-4 mb-4">
            <select className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="all">All Vehicles</option>
              <option value="MINI">Mini</option>
              <option value="SEDAN">Sedan</option>
              <option value="SUV">SUV</option>
            </select>
            <input
              type="date"
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="bg-white rounded-lg shadow">
            <DataTable data={rentals} columns={rentalColumns} />
          </div>
        </>
      )}

      {activeTab === 'packages' && (
        <>
          <div className="flex justify-end mb-4">
            <button className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
              + Add Package
            </button>
          </div>
          <div className="bg-white rounded-lg shadow">
            <DataTable data={packages} columns={packageColumns} />
          </div>
        </>
      )}

      {activeTab === 'statistics' && (
        <div className="space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatsCard
              title="Active Rentals"
              value={stats.activeRentals}
              icon="🚗"
            />
            <StatsCard
              title="Completed This Week"
              value={stats.completedThisWeek}
              icon="✅"
              change="+18% from last week"
              changeType="positive"
            />
            <StatsCard
              title="Revenue This Week"
              value={`Rs ${stats.revenueThisWeek.toLocaleString()}`}
              icon="💰"
              change="+22% from last week"
              changeType="positive"
            />
          </div>

          {/* Charts placeholder */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Rentals by Package</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">4 Hours / 40 KM</span>
                  <div className="flex items-center">
                    <div className="w-32 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-3/4 h-2 bg-primary-500 rounded-full"></div>
                    </div>
                    <span className="text-sm font-medium">45%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">8 Hours / 80 KM</span>
                  <div className="flex items-center">
                    <div className="w-32 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-1/2 h-2 bg-primary-500 rounded-full"></div>
                    </div>
                    <span className="text-sm font-medium">30%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">2 Hours / 20 KM</span>
                  <div className="flex items-center">
                    <div className="w-32 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-1/4 h-2 bg-primary-500 rounded-full"></div>
                    </div>
                    <span className="text-sm font-medium">15%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">12 Hours / 120 KM</span>
                  <div className="flex items-center">
                    <div className="w-32 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-1/6 h-2 bg-primary-500 rounded-full"></div>
                    </div>
                    <span className="text-sm font-medium">10%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Rentals by Vehicle Type</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Sedan</span>
                  <div className="flex items-center">
                    <div className="w-32 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-1/2 h-2 bg-blue-500 rounded-full"></div>
                    </div>
                    <span className="text-sm font-medium">50%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">SUV</span>
                  <div className="flex items-center">
                    <div className="w-32 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-1/3 h-2 bg-green-500 rounded-full"></div>
                    </div>
                    <span className="text-sm font-medium">30%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Mini</span>
                  <div className="flex items-center">
                    <div className="w-32 h-2 bg-gray-200 rounded-full mr-2">
                      <div className="w-1/5 h-2 bg-yellow-500 rounded-full"></div>
                    </div>
                    <span className="text-sm font-medium">20%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Extra Charges Analysis */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Extra Charges Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">68%</div>
                <div className="text-sm text-gray-500">Rentals within package limits</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">Rs 12,450</div>
                <div className="text-sm text-gray-500">Extra charges this week</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">1.2h / 8km</div>
                <div className="text-sm text-gray-500">Avg extra usage per rental</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
