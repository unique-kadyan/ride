import { useState } from 'react'

interface VehiclePricing {
  vehicleType: string
  baseFare: number
  perKmRate: number
  perMinuteRate: number
  minimumFare: number
}

export default function Pricing() {
  const [pricing, setPricing] = useState<VehiclePricing[]>([
    { vehicleType: 'MINI', baseFare: 30, perKmRate: 12, perMinuteRate: 1.5, minimumFare: 50 },
    { vehicleType: 'SEDAN', baseFare: 50, perKmRate: 15, perMinuteRate: 2, minimumFare: 80 },
    { vehicleType: 'SUV', baseFare: 80, perKmRate: 20, perMinuteRate: 2.5, minimumFare: 120 },
    { vehicleType: 'PREMIUM', baseFare: 100, perKmRate: 25, perMinuteRate: 3, minimumFare: 150 },
    { vehicleType: 'AUTO', baseFare: 25, perKmRate: 10, perMinuteRate: 1, minimumFare: 40 },
    { vehicleType: 'BIKE', baseFare: 15, perKmRate: 6, perMinuteRate: 0.5, minimumFare: 25 },
  ])

  const [surgeMultiplier, setSurgeMultiplier] = useState(1.0)

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Pricing Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Surge Pricing</h3>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="1"
              max="3"
              step="0.1"
              value={surgeMultiplier}
              onChange={(e) => setSurgeMultiplier(parseFloat(e.target.value))}
              className="flex-1"
            />
            <span className="text-2xl font-bold text-primary-600">{surgeMultiplier}x</span>
          </div>
          <p className="text-sm text-gray-500 mt-2">Current surge multiplier for high-demand areas</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold">Vehicle Pricing</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vehicle Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Base Fare (₹)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Per KM (₹)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Per Min (₹)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Min Fare (₹)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pricing.map((item, index) => (
                <tr key={item.vehicleType}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{item.vehicleType}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={item.baseFare}
                      onChange={(e) => {
                        const updated = [...pricing]
                        updated[index].baseFare = parseFloat(e.target.value)
                        setPricing(updated)
                      }}
                      className="w-20 px-2 py-1 border rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={item.perKmRate}
                      onChange={(e) => {
                        const updated = [...pricing]
                        updated[index].perKmRate = parseFloat(e.target.value)
                        setPricing(updated)
                      }}
                      className="w-20 px-2 py-1 border rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      step="0.5"
                      value={item.perMinuteRate}
                      onChange={(e) => {
                        const updated = [...pricing]
                        updated[index].perMinuteRate = parseFloat(e.target.value)
                        setPricing(updated)
                      }}
                      className="w-20 px-2 py-1 border rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      value={item.minimumFare}
                      onChange={(e) => {
                        const updated = [...pricing]
                        updated[index].minimumFare = parseFloat(e.target.value)
                        setPricing(updated)
                      }}
                      className="w-20 px-2 py-1 border rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-primary-600 hover:text-primary-800 text-sm">
                      Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
