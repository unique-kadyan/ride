import { useState } from 'react'

interface Incentive {
  id: number
  name: string
  description: string
  type: string
  target: number
  bonusAmount: number
  multiplier?: number
  startDate: string
  endDate: string
  peakStartTime?: string
  peakEndTime?: string
  active: boolean
  maxParticipants: number
  currentParticipants: number
}

interface IncentiveStats {
  incentiveId: number
  name: string
  totalParticipants: number
  completedCount: number
  claimedCount: number
  totalBonusPaid: number
  potentialCost: number
  isActive: boolean
}

interface IncentiveFormData {
  name: string
  description: string
  type: string
  target: number
  bonusAmount: number
  multiplier?: number
  startDate: string
  endDate: string
  peakStartTime?: string
  peakEndTime?: string
  maxParticipants: number
}

const incentiveTypes = [
  { value: 'RIDES_COUNT', label: 'Rides Count' },
  { value: 'EARNINGS_TARGET', label: 'Earnings Target' },
  { value: 'PEAK_HOURS', label: 'Peak Hours' },
  { value: 'STREAK', label: 'Streak' },
  { value: 'ACCEPTANCE_RATE', label: 'Acceptance Rate' },
  { value: 'REFERRAL', label: 'Referral' },
  { value: 'WEEKLY_TARGET', label: 'Weekly Target' },
]

const sampleIncentives: Incentive[] = [
  {
    id: 1,
    name: 'Complete 10 Rides Today',
    description: 'Complete 10 rides today to earn a bonus',
    type: 'RIDES_COUNT',
    target: 10,
    bonusAmount: 200,
    startDate: '2024-01-15',
    endDate: '2024-01-15',
    active: true,
    maxParticipants: 0,
    currentParticipants: 450,
  },
  {
    id: 2,
    name: '5-Ride Streak',
    description: 'Complete 5 consecutive rides without rejection',
    type: 'STREAK',
    target: 5,
    bonusAmount: 100,
    startDate: '2024-01-15',
    endDate: '2024-01-21',
    active: true,
    maxParticipants: 0,
    currentParticipants: 320,
  },
  {
    id: 3,
    name: 'Peak Hour Bonus',
    description: '1.5x earnings during peak hours',
    type: 'PEAK_HOURS',
    target: 5,
    bonusAmount: 0,
    multiplier: 1.5,
    startDate: '2024-01-15',
    endDate: '2024-01-31',
    peakStartTime: '08:00',
    peakEndTime: '10:00',
    active: true,
    maxParticipants: 0,
    currentParticipants: 890,
  },
  {
    id: 4,
    name: 'Weekly Target: 50 Rides',
    description: 'Complete 50 rides this week',
    type: 'WEEKLY_TARGET',
    target: 50,
    bonusAmount: 500,
    startDate: '2024-01-15',
    endDate: '2024-01-21',
    active: true,
    maxParticipants: 0,
    currentParticipants: 680,
  },
  {
    id: 5,
    name: 'Weekly Target: 100 Rides',
    description: 'Complete 100 rides this week',
    type: 'WEEKLY_TARGET',
    target: 100,
    bonusAmount: 1500,
    startDate: '2024-01-15',
    endDate: '2024-01-21',
    active: true,
    maxParticipants: 0,
    currentParticipants: 210,
  },
  {
    id: 6,
    name: '95%+ Acceptance Rate',
    description: 'Maintain 95%+ acceptance rate for the week',
    type: 'ACCEPTANCE_RATE',
    target: 95,
    bonusAmount: 300,
    startDate: '2024-01-15',
    endDate: '2024-01-21',
    active: true,
    maxParticipants: 0,
    currentParticipants: 540,
  },
]

const sampleStats: IncentiveStats[] = [
  { incentiveId: 1, name: 'Complete 10 Rides Today', totalParticipants: 450, completedCount: 180, claimedCount: 175, totalBonusPaid: 35000, potentialCost: 90000, isActive: true },
  { incentiveId: 2, name: '5-Ride Streak', totalParticipants: 320, completedCount: 145, claimedCount: 140, totalBonusPaid: 14000, potentialCost: 32000, isActive: true },
  { incentiveId: 4, name: 'Weekly Target: 50 Rides', totalParticipants: 680, completedCount: 95, claimedCount: 90, totalBonusPaid: 45000, potentialCost: 340000, isActive: true },
  { incentiveId: 5, name: 'Weekly Target: 100 Rides', totalParticipants: 210, completedCount: 25, claimedCount: 22, totalBonusPaid: 33000, potentialCost: 315000, isActive: true },
  { incentiveId: 6, name: '95%+ Acceptance Rate', totalParticipants: 540, completedCount: 120, claimedCount: 115, totalBonusPaid: 34500, potentialCost: 162000, isActive: true },
]

export default function Incentives() {
  const [incentives, setIncentives] = useState<Incentive[]>(sampleIncentives)
  const [stats] = useState<IncentiveStats[]>(sampleStats)
  const [showForm, setShowForm] = useState(false)
  const [editingIncentive, setEditingIncentive] = useState<Incentive | null>(null)
  const [activeTab, setActiveTab] = useState<'active' | 'all' | 'stats'>('active')

  const [formData, setFormData] = useState<IncentiveFormData>({
    name: '',
    description: '',
    type: 'RIDES_COUNT',
    target: 10,
    bonusAmount: 100,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    maxParticipants: 0,
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingIncentive) {
      setIncentives(prev => prev.map(inc =>
        inc.id === editingIncentive.id
          ? { ...inc, ...formData, active: inc.active, currentParticipants: inc.currentParticipants }
          : inc
      ))
    } else {
      const newIncentive: Incentive = {
        ...formData,
        id: Date.now(),
        active: true,
        currentParticipants: 0,
      }
      setIncentives(prev => [...prev, newIncentive])
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'RIDES_COUNT',
      target: 10,
      bonusAmount: 100,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      maxParticipants: 0,
    })
    setEditingIncentive(null)
    setShowForm(false)
  }

  const handleEdit = (incentive: Incentive) => {
    setEditingIncentive(incentive)
    setFormData({
      name: incentive.name,
      description: incentive.description,
      type: incentive.type,
      target: incentive.target,
      bonusAmount: incentive.bonusAmount,
      multiplier: incentive.multiplier,
      startDate: incentive.startDate,
      endDate: incentive.endDate,
      peakStartTime: incentive.peakStartTime,
      peakEndTime: incentive.peakEndTime,
      maxParticipants: incentive.maxParticipants,
    })
    setShowForm(true)
  }

  const handleToggleActive = (id: number) => {
    setIncentives(prev => prev.map(inc =>
      inc.id === id ? { ...inc, active: !inc.active } : inc
    ))
  }

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      RIDES_COUNT: 'bg-green-100 text-green-800',
      EARNINGS_TARGET: 'bg-blue-100 text-blue-800',
      PEAK_HOURS: 'bg-yellow-100 text-yellow-800',
      STREAK: 'bg-red-100 text-red-800',
      ACCEPTANCE_RATE: 'bg-purple-100 text-purple-800',
      REFERRAL: 'bg-pink-100 text-pink-800',
      WEEKLY_TARGET: 'bg-indigo-100 text-indigo-800',
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  const totalBonusPaid = stats.reduce((sum, s) => sum + s.totalBonusPaid, 0)
  const totalPotentialCost = stats.reduce((sum, s) => sum + s.potentialCost, 0)
  const totalParticipants = stats.reduce((sum, s) => sum + s.totalParticipants, 0)
  const totalCompleted = stats.reduce((sum, s) => sum + s.completedCount, 0)

  const filteredIncentives = activeTab === 'active'
    ? incentives.filter(i => i.active)
    : incentives

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Driver Incentives</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2"
        >
          <span>+</span> Create Incentive
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Total Bonus Paid</p>
          <p className="text-2xl font-bold text-green-600">{'\u20B9'}{totalBonusPaid.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Potential Cost</p>
          <p className="text-2xl font-bold text-orange-600">{'\u20B9'}{totalPotentialCost.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Total Participants</p>
          <p className="text-2xl font-bold text-blue-600">{totalParticipants.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-purple-600">{totalCompleted.toLocaleString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {(['active', 'all', 'stats'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  activeTab === tab
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'active' ? 'Active Incentives' : tab === 'all' ? 'All Incentives' : 'Statistics'}
              </button>
            ))}
          </nav>
        </div>

        {/* Incentives List */}
        {activeTab !== 'stats' && (
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Target</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bonus</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Participants</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredIncentives.map(incentive => (
                    <tr key={incentive.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{incentive.name}</p>
                          <p className="text-sm text-gray-500">{incentive.description}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(incentive.type)}`}>
                          {incentive.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-gray-900">
                        {incentive.target}
                        {incentive.type === 'ACCEPTANCE_RATE' ? '%' : ''}
                      </td>
                      <td className="px-4 py-4 text-gray-900">
                        {incentive.multiplier
                          ? `${incentive.multiplier}x`
                          : `${'\u20B9'}${incentive.bonusAmount}`}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {incentive.startDate} to {incentive.endDate}
                        {incentive.peakStartTime && (
                          <div className="text-xs">
                            ({incentive.peakStartTime} - {incentive.peakEndTime})
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-gray-900">
                        {incentive.currentParticipants.toLocaleString()}
                        {incentive.maxParticipants > 0 && (
                          <span className="text-gray-500"> / {incentive.maxParticipants}</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          incentive.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {incentive.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(incentive)}
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleToggleActive(incentive.id)}
                            className={`text-sm ${
                              incentive.active ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'
                            }`}
                          >
                            {incentive.active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Statistics Tab */}
        {activeTab === 'stats' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">Cost Analysis</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Incentive</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Participants</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Completed</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Claimed</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bonus Paid</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Potential Cost</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Completion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {stats.map(stat => (
                    <tr key={stat.incentiveId} className="hover:bg-gray-50">
                      <td className="px-4 py-4 font-medium text-gray-900">{stat.name}</td>
                      <td className="px-4 py-4 text-gray-900">{stat.totalParticipants.toLocaleString()}</td>
                      <td className="px-4 py-4 text-gray-900">{stat.completedCount.toLocaleString()}</td>
                      <td className="px-4 py-4 text-gray-900">{stat.claimedCount.toLocaleString()}</td>
                      <td className="px-4 py-4 text-green-600 font-medium">
                        {'\u20B9'}{stat.totalBonusPaid.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 text-orange-600">
                        {'\u20B9'}{stat.potentialCost.toLocaleString()}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-500 rounded-full"
                              style={{ width: `${(stat.completedCount / stat.totalParticipants) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">
                            {((stat.completedCount / stat.totalParticipants) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold">
                {editingIncentive ? 'Edit Incentive' : 'Create New Incentive'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., Complete 10 Rides Today"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={2}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Describe the incentive..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    {incentiveTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Target</label>
                  <input
                    type="number"
                    name="target"
                    value={formData.target}
                    onChange={handleInputChange}
                    required
                    min={1}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bonus Amount ({'\u20B9'})</label>
                  <input
                    type="number"
                    name="bonusAmount"
                    value={formData.bonusAmount}
                    onChange={handleInputChange}
                    required
                    min={0}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                {formData.type === 'PEAK_HOURS' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Multiplier</label>
                    <input
                      type="number"
                      name="multiplier"
                      value={formData.multiplier || ''}
                      onChange={handleInputChange}
                      step={0.1}
                      min={1}
                      max={5}
                      placeholder="e.g., 1.5"
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                {formData.type === 'PEAK_HOURS' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Peak Start Time</label>
                      <input
                        type="time"
                        name="peakStartTime"
                        value={formData.peakStartTime || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Peak End Time</label>
                      <input
                        type="time"
                        name="peakEndTime"
                        value={formData.peakEndTime || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants (0 = unlimited)</label>
                  <input
                    type="number"
                    name="maxParticipants"
                    value={formData.maxParticipants}
                    onChange={handleInputChange}
                    min={0}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-700 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  {editingIncentive ? 'Update Incentive' : 'Create Incentive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
