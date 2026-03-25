import { useState } from 'react'

interface OutstationBooking {
  id: number
  userId: number
  userName: string
  fromCity: string
  toCity: string
  tripType: 'ONE_WAY' | 'ROUND_TRIP'
  vehicleType: string
  departureDate: string
  returnDate?: string
  status: 'PENDING' | 'CONFIRMED' | 'DRIVER_ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  driverName?: string
  driverPhone?: string
  estimatedFare: number
  actualFare?: number
  distance: number
  createdAt: string
}

interface OutstationRoute {
  id: number
  fromCity: string
  toCity: string
  distance: number
  estimatedDuration: number
  basePrice: number
  popular: boolean
  active: boolean
}

interface OutstationFare {
  vehicleType: string
  perKmRate: number
  driverAllowancePerDay: number
  nightCharge: number
  stateTaxPercentage: number
  roundTripDiscountPercentage: number
}

const mockBookings: OutstationBooking[] = [
  {
    id: 1,
    userId: 101,
    userName: 'Rahul Sharma',
    fromCity: 'Delhi',
    toCity: 'Agra',
    tripType: 'ROUND_TRIP',
    vehicleType: 'SEDAN',
    departureDate: '2026-01-10',
    returnDate: '2026-01-11',
    status: 'CONFIRMED',
    estimatedFare: 5520,
    distance: 230,
    createdAt: '2026-01-03T10:30:00',
  },
  {
    id: 2,
    userId: 102,
    userName: 'Priya Patel',
    fromCity: 'Mumbai',
    toCity: 'Pune',
    tripType: 'ONE_WAY',
    vehicleType: 'SUV',
    departureDate: '2026-01-08',
    status: 'DRIVER_ASSIGNED',
    driverName: 'Vijay Kumar',
    driverPhone: '9876543210',
    estimatedFare: 2700,
    distance: 150,
    createdAt: '2026-01-02T14:20:00',
  },
  {
    id: 3,
    userId: 103,
    userName: 'Amit Singh',
    fromCity: 'Bangalore',
    toCity: 'Mysore',
    tripType: 'ROUND_TRIP',
    vehicleType: 'PREMIUM',
    departureDate: '2026-01-15',
    returnDate: '2026-01-16',
    status: 'PENDING',
    estimatedFare: 6600,
    distance: 150,
    createdAt: '2026-01-03T08:15:00',
  },
]

const mockRoutes: OutstationRoute[] = [
  { id: 1, fromCity: 'Delhi', toCity: 'Agra', distance: 230, estimatedDuration: 240, basePrice: 2760, popular: true, active: true },
  { id: 2, fromCity: 'Delhi', toCity: 'Jaipur', distance: 280, estimatedDuration: 300, basePrice: 3360, popular: true, active: true },
  { id: 3, fromCity: 'Mumbai', toCity: 'Pune', distance: 150, estimatedDuration: 180, basePrice: 1800, popular: true, active: true },
  { id: 4, fromCity: 'Bangalore', toCity: 'Mysore', distance: 150, estimatedDuration: 180, basePrice: 1800, popular: true, active: true },
  { id: 5, fromCity: 'Chennai', toCity: 'Pondicherry', distance: 170, estimatedDuration: 200, basePrice: 2040, popular: false, active: true },
]

const mockFares: OutstationFare[] = [
  { vehicleType: 'SEDAN', perKmRate: 12, driverAllowancePerDay: 300, nightCharge: 200, stateTaxPercentage: 5, roundTripDiscountPercentage: 10 },
  { vehicleType: 'SUV', perKmRate: 16, driverAllowancePerDay: 300, nightCharge: 200, stateTaxPercentage: 5, roundTripDiscountPercentage: 10 },
  { vehicleType: 'PREMIUM', perKmRate: 20, driverAllowancePerDay: 300, nightCharge: 200, stateTaxPercentage: 5, roundTripDiscountPercentage: 10 },
]

export default function Outstation() {
  const [activeTab, setActiveTab] = useState<'bookings' | 'routes' | 'pricing' | 'drivers'>('bookings')
  const [bookings] = useState<OutstationBooking[]>(mockBookings)
  const [routes, setRoutes] = useState<OutstationRoute[]>(mockRoutes)
  const [fares, setFares] = useState<OutstationFare[]>(mockFares)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showAddRoute, setShowAddRoute] = useState(false)
  const [newRoute, setNewRoute] = useState({
    fromCity: '',
    toCity: '',
    distance: 0,
    estimatedDuration: 0,
    basePrice: 0,
    popular: false,
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800'
      case 'DRIVER_ASSIGNED': return 'bg-purple-100 text-purple-800'
      case 'IN_PROGRESS': return 'bg-orange-100 text-orange-800'
      case 'COMPLETED': return 'bg-green-100 text-green-800'
      case 'CANCELLED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredBookings = statusFilter === 'all'
    ? bookings
    : bookings.filter(b => b.status === statusFilter)

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'PENDING').length,
    confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
    inProgress: bookings.filter(b => b.status === 'IN_PROGRESS').length,
    completed: bookings.filter(b => b.status === 'COMPLETED').length,
    totalRevenue: bookings.filter(b => b.status === 'COMPLETED').reduce((sum, b) => sum + (b.actualFare || b.estimatedFare), 0),
  }

  const handleAddRoute = () => {
    const newId = Math.max(...routes.map(r => r.id)) + 1
    setRoutes([...routes, { ...newRoute, id: newId, active: true }])
    setNewRoute({ fromCity: '', toCity: '', distance: 0, estimatedDuration: 0, basePrice: 0, popular: false })
    setShowAddRoute(false)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Outstation Management</h1>
        <div className="flex gap-2">
          {(['bookings', 'routes', 'pricing', 'drivers'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium capitalize ${
                activeTab === tab
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Total Bookings</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Confirmed</p>
          <p className="text-2xl font-bold text-blue-600">{stats.confirmed}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">In Progress</p>
          <p className="text-2xl font-bold text-orange-600">{stats.inProgress}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Revenue</p>
          <p className="text-2xl font-bold text-primary-600">Rs.{stats.totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Outstation Bookings</h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="all">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="DRIVER_ASSIGNED">Driver Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Route</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trip Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vehicle</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Driver</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fare</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBookings.map(booking => (
                  <tr key={booking.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">#{booking.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{booking.userName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{booking.fromCity} → {booking.toCity}</div>
                      <div className="text-xs text-gray-500">{booking.distance} km</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-xs px-2 py-1 rounded ${booking.tripType === 'ROUND_TRIP' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                        {booking.tripType === 'ROUND_TRIP' ? 'Round Trip' : 'One Way'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{booking.vehicleType}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{booking.departureDate}</div>
                      {booking.returnDate && (
                        <div className="text-xs text-gray-500">Return: {booking.returnDate}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {booking.driverName ? (
                        <div>
                          <div className="text-sm font-medium text-gray-900">{booking.driverName}</div>
                          <div className="text-xs text-gray-500">{booking.driverPhone}</div>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Not assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">Rs.{booking.estimatedFare}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                        {booking.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button className="text-primary-600 hover:text-primary-800 mr-3">View</button>
                      {booking.status === 'PENDING' && (
                        <button className="text-green-600 hover:text-green-800">Assign Driver</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Routes Tab */}
      {activeTab === 'routes' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Route Management</h2>
            <button
              onClick={() => setShowAddRoute(true)}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
            >
              Add Route
            </button>
          </div>

          {showAddRoute && (
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-medium mb-4">Add New Route</h3>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <input
                  type="text"
                  placeholder="From City"
                  value={newRoute.fromCity}
                  onChange={(e) => setNewRoute({ ...newRoute, fromCity: e.target.value })}
                  className="border rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="To City"
                  value={newRoute.toCity}
                  onChange={(e) => setNewRoute({ ...newRoute, toCity: e.target.value })}
                  className="border rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Distance (km)"
                  value={newRoute.distance || ''}
                  onChange={(e) => setNewRoute({ ...newRoute, distance: parseInt(e.target.value) })}
                  className="border rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Duration (min)"
                  value={newRoute.estimatedDuration || ''}
                  onChange={(e) => setNewRoute({ ...newRoute, estimatedDuration: parseInt(e.target.value) })}
                  className="border rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Base Price"
                  value={newRoute.basePrice || ''}
                  onChange={(e) => setNewRoute({ ...newRoute, basePrice: parseInt(e.target.value) })}
                  className="border rounded-lg px-3 py-2"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddRoute}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setShowAddRoute(false)}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">From</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">To</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Distance</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Base Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Popular</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {routes.map(route => (
                  <tr key={route.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{route.fromCity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{route.toCity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{route.distance} km</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{Math.floor(route.estimatedDuration / 60)}h {route.estimatedDuration % 60}m</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">Rs.{route.basePrice}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={route.popular}
                        onChange={() => {
                          setRoutes(routes.map(r => r.id === route.id ? { ...r, popular: !r.popular } : r))
                        }}
                        className="h-4 w-4 text-primary-600"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${route.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {route.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button className="text-primary-600 hover:text-primary-800 mr-3">Edit</button>
                      <button
                        onClick={() => {
                          setRoutes(routes.map(r => r.id === route.id ? { ...r, active: !r.active } : r))
                        }}
                        className={route.active ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'}
                      >
                        {route.active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pricing Tab */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Outstation Pricing</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vehicle Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Per KM Rate (Rs.)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Driver Allowance/Day (Rs.)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Night Charge (Rs.)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">State Tax (%)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Round Trip Discount (%)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {fares.map((fare, index) => (
                    <tr key={fare.vehicleType}>
                      <td className="px-6 py-4 whitespace-nowrap font-medium">{fare.vehicleType}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          value={fare.perKmRate}
                          onChange={(e) => {
                            const updated = [...fares]
                            updated[index].perKmRate = parseInt(e.target.value)
                            setFares(updated)
                          }}
                          className="w-20 px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          value={fare.driverAllowancePerDay}
                          onChange={(e) => {
                            const updated = [...fares]
                            updated[index].driverAllowancePerDay = parseInt(e.target.value)
                            setFares(updated)
                          }}
                          className="w-20 px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          value={fare.nightCharge}
                          onChange={(e) => {
                            const updated = [...fares]
                            updated[index].nightCharge = parseInt(e.target.value)
                            setFares(updated)
                          }}
                          className="w-20 px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          value={fare.stateTaxPercentage}
                          onChange={(e) => {
                            const updated = [...fares]
                            updated[index].stateTaxPercentage = parseInt(e.target.value)
                            setFares(updated)
                          }}
                          className="w-16 px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          value={fare.roundTripDiscountPercentage}
                          onChange={(e) => {
                            const updated = [...fares]
                            updated[index].roundTripDiscountPercentage = parseInt(e.target.value)
                            setFares(updated)
                          }}
                          className="w-16 px-2 py-1 border rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button className="text-primary-600 hover:text-primary-800 text-sm">Save</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pricing Notes */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 className="font-semibold text-amber-800 mb-2">Pricing Structure</h3>
            <ul className="text-sm text-amber-700 space-y-1">
              <li>One-way: Per KM rate + driver allowance (Rs.300/day)</li>
              <li>Round-trip: Per KM rate (both ways) + driver allowance + 10% discount</li>
              <li>Night charges: Rs.200 (10 PM - 6 AM driving)</li>
              <li>State tax: As applicable (5%)</li>
              <li>Toll/parking: Extra (actual charges)</li>
              <li>Minimum billing: 250 km/day</li>
            </ul>
          </div>
        </div>
      )}

      {/* Drivers Tab */}
      {activeTab === 'drivers' && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold">Outstation Drivers</h2>
            <p className="text-sm text-gray-500 mt-1">Drivers available for long-distance trips</p>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { id: 1, name: 'Vijay Kumar', phone: '9876543210', vehicleType: 'SEDAN', vehicle: 'DL 01 AB 1234', rating: 4.8, outstationTrips: 45, preferredRoutes: ['Delhi-Agra', 'Delhi-Jaipur'], available: true },
                { id: 2, name: 'Ramesh Singh', phone: '9876543211', vehicleType: 'SUV', vehicle: 'MH 12 CD 5678', rating: 4.6, outstationTrips: 32, preferredRoutes: ['Mumbai-Pune', 'Mumbai-Nashik'], available: true },
                { id: 3, name: 'Suresh Yadav', phone: '9876543212', vehicleType: 'PREMIUM', vehicle: 'KA 01 EF 9012', rating: 4.9, outstationTrips: 67, preferredRoutes: ['Bangalore-Mysore', 'Bangalore-Ooty'], available: false },
              ].map(driver => (
                <div key={driver.id} className={`border rounded-lg p-4 ${driver.available ? '' : 'opacity-60'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{driver.name}</h3>
                      <p className="text-sm text-gray-500">{driver.phone}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${driver.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {driver.available ? 'Available' : 'On Trip'}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Vehicle</span>
                      <span className="font-medium">{driver.vehicleType} - {driver.vehicle}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Rating</span>
                      <span className="font-medium">{driver.rating} / 5</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Outstation Trips</span>
                      <span className="font-medium">{driver.outstationTrips}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Preferred Routes:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {driver.preferredRoutes.map((route, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded">
                            {route}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  {driver.available && (
                    <button className="w-full mt-4 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 text-sm">
                      Assign to Booking
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
