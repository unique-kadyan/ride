import { useState } from 'react'
import StatsCard from '../components/common/StatsCard'
import DataTable from '../components/common/DataTable'

interface ReferralStats {
  totalReferrals: number
  completedReferrals: number
  pendingReferrals: number
  totalPayouts: number
  averageConversionRate: number
  flaggedReferrals: number
}

interface Referral {
  id: number
  referrerName: string
  referrerPhone: string
  refereeName: string
  refereePhone: string
  code: string
  status: 'PENDING' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED'
  referrerReward: number
  refereeDiscount: number
  createdAt: string
  completedAt?: string
}

interface TopReferrer {
  id: number
  name: string
  phone: string
  code: string
  referralCount: number
  completedCount: number
  totalEarnings: number
  conversionRate: number
}

interface FlaggedReferral {
  id: number
  referrerName: string
  refereeName: string
  reason: string
  createdAt: string
  status: 'PENDING_REVIEW' | 'CLEARED' | 'BLOCKED'
}

// Mock data
const mockStats: ReferralStats = {
  totalReferrals: 1250,
  completedReferrals: 890,
  pendingReferrals: 280,
  totalPayouts: 89000,
  averageConversionRate: 71.2,
  flaggedReferrals: 12,
}

const mockReferrals: Referral[] = [
  { id: 1, referrerName: 'Rahul Sharma', referrerPhone: '+91 9876543210', refereeName: 'Priya Gupta', refereePhone: '+91 9876543211', code: 'RAHUL123', status: 'COMPLETED', referrerReward: 100, refereeDiscount: 50, createdAt: '2024-01-15', completedAt: '2024-01-16' },
  { id: 2, referrerName: 'Amit Kumar', referrerPhone: '+91 9876543212', refereeName: 'Sneha Patel', refereePhone: '+91 9876543213', code: 'AMIT2024', status: 'PENDING', referrerReward: 100, refereeDiscount: 50, createdAt: '2024-01-20' },
  { id: 3, referrerName: 'Vikram Singh', referrerPhone: '+91 9876543214', refereeName: 'Neha Verma', refereePhone: '+91 9876543215', code: 'VIKRAM99', status: 'COMPLETED', referrerReward: 100, refereeDiscount: 50, createdAt: '2024-01-10', completedAt: '2024-01-12' },
  { id: 4, referrerName: 'Sanjay Mehta', referrerPhone: '+91 9876543216', refereeName: 'Pooja Shah', refereePhone: '+91 9876543217', code: 'SANJAY01', status: 'EXPIRED', referrerReward: 100, refereeDiscount: 50, createdAt: '2023-12-01' },
  { id: 5, referrerName: 'Deepak Joshi', referrerPhone: '+91 9876543218', refereeName: 'Anita Roy', refereePhone: '+91 9876543219', code: 'DEEPAK77', status: 'PENDING', referrerReward: 100, refereeDiscount: 50, createdAt: '2024-01-22' },
]

const mockTopReferrers: TopReferrer[] = [
  { id: 1, name: 'Rahul Sharma', phone: '+91 9876543210', code: 'RAHUL123', referralCount: 45, completedCount: 38, totalEarnings: 4300, conversionRate: 84.4 },
  { id: 2, name: 'Priya Gupta', phone: '+91 9876543220', code: 'PRIYA456', referralCount: 38, completedCount: 30, totalEarnings: 3500, conversionRate: 78.9 },
  { id: 3, name: 'Amit Kumar', phone: '+91 9876543212', code: 'AMIT2024', referralCount: 32, completedCount: 25, totalEarnings: 3000, conversionRate: 78.1 },
  { id: 4, name: 'Vikram Singh', phone: '+91 9876543214', code: 'VIKRAM99', referralCount: 28, completedCount: 22, totalEarnings: 2700, conversionRate: 78.6 },
  { id: 5, name: 'Neha Verma', phone: '+91 9876543230', code: 'NEHA2024', referralCount: 25, completedCount: 18, totalEarnings: 2300, conversionRate: 72.0 },
]

const mockFlaggedReferrals: FlaggedReferral[] = [
  { id: 1, referrerName: 'Unknown User', refereeName: 'Test Account', reason: 'Multiple signups from same device', createdAt: '2024-01-20', status: 'PENDING_REVIEW' },
  { id: 2, referrerName: 'Suspicious User', refereeName: 'Fake Account', reason: 'Rapid successive referrals', createdAt: '2024-01-19', status: 'BLOCKED' },
  { id: 3, referrerName: 'Regular User', refereeName: 'New User', reason: 'Same IP address as referrer', createdAt: '2024-01-18', status: 'CLEARED' },
]

export default function Referrals() {
  const [activeTab, setActiveTab] = useState<'all' | 'leaderboard' | 'flagged' | 'payouts'>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')

  const filteredReferrals = mockReferrals.filter(r => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false
    if (searchTerm && !r.referrerName.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !r.refereeName.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !r.code.toLowerCase().includes(searchTerm.toLowerCase())) return false
    return true
  })

  const referralColumns = [
    { key: 'id', header: 'ID' },
    { key: 'referrerName', header: 'Referrer' },
    { key: 'refereeName', header: 'Referee' },
    { key: 'code', header: 'Code' },
    {
      key: 'status',
      header: 'Status',
      render: (r: Referral) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          r.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
          r.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
          r.status === 'EXPIRED' ? 'bg-gray-100 text-gray-800' :
          'bg-red-100 text-red-800'
        }`}>
          {r.status}
        </span>
      )
    },
    {
      key: 'referrerReward',
      header: 'Referrer Reward',
      render: (r: Referral) => `Rs.${r.referrerReward}`
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (r: Referral) => new Date(r.createdAt).toLocaleDateString('en-IN')
    },
  ]

  const leaderboardColumns = [
    { key: 'id', header: 'Rank' },
    { key: 'name', header: 'Name' },
    { key: 'phone', header: 'Phone' },
    { key: 'code', header: 'Code' },
    { key: 'referralCount', header: 'Total Referrals' },
    { key: 'completedCount', header: 'Completed' },
    {
      key: 'totalEarnings',
      header: 'Total Earnings',
      render: (r: TopReferrer) => `Rs.${r.totalEarnings}`
    },
    {
      key: 'conversionRate',
      header: 'Conversion',
      render: (r: TopReferrer) => (
        <span className={`font-medium ${r.conversionRate >= 80 ? 'text-green-600' : r.conversionRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
          {r.conversionRate.toFixed(1)}%
        </span>
      )
    },
  ]

  const flaggedColumns = [
    { key: 'id', header: 'ID' },
    { key: 'referrerName', header: 'Referrer' },
    { key: 'refereeName', header: 'Referee' },
    { key: 'reason', header: 'Reason' },
    {
      key: 'status',
      header: 'Status',
      render: (r: FlaggedReferral) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          r.status === 'PENDING_REVIEW' ? 'bg-yellow-100 text-yellow-800' :
          r.status === 'CLEARED' ? 'bg-green-100 text-green-800' :
          'bg-red-100 text-red-800'
        }`}>
          {r.status.replace('_', ' ')}
        </span>
      )
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (r: FlaggedReferral) => new Date(r.createdAt).toLocaleDateString('en-IN')
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r: FlaggedReferral) => (
        <div className="flex gap-2">
          {r.status === 'PENDING_REVIEW' && (
            <>
              <button className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600">
                Clear
              </button>
              <button className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600">
                Block
              </button>
            </>
          )}
          {r.status !== 'PENDING_REVIEW' && (
            <button className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600">
              View Details
            </button>
          )}
        </div>
      )
    },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Referral Management</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        <StatsCard
          title="Total Referrals"
          value={mockStats.totalReferrals.toLocaleString()}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Completed"
          value={mockStats.completedReferrals.toLocaleString()}
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Pending"
          value={mockStats.pendingReferrals.toLocaleString()}
          trend={{ value: 5, isPositive: false }}
        />
        <StatsCard
          title="Total Payouts"
          value={`Rs.${mockStats.totalPayouts.toLocaleString()}`}
          trend={{ value: 15, isPositive: true }}
        />
        <StatsCard
          title="Conversion Rate"
          value={`${mockStats.averageConversionRate}%`}
          trend={{ value: 2.5, isPositive: true }}
        />
        <StatsCard
          title="Flagged"
          value={mockStats.flaggedReferrals.toString()}
          trend={{ value: 3, isPositive: false }}
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'all'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              All Referrals
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'leaderboard'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Top Referrers
            </button>
            <button
              onClick={() => setActiveTab('flagged')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'flagged'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Fraud Detection
              {mockStats.flaggedReferrals > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-full">
                  {mockStats.flaggedReferrals}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('payouts')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'payouts'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Reward Payouts
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'all' && (
            <>
              <div className="flex gap-4 mb-4">
                <input
                  type="text"
                  placeholder="Search by name or code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="EXPIRED">Expired</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
                <button className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600">
                  Export CSV
                </button>
              </div>
              <DataTable data={filteredReferrals} columns={referralColumns} />
            </>
          )}

          {activeTab === 'leaderboard' && (
            <>
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Top Referrers Leaderboard</h3>
                <p className="text-sm text-gray-500">Users with the most successful referrals</p>
              </div>
              <DataTable data={mockTopReferrers} columns={leaderboardColumns} />
            </>
          )}

          {activeTab === 'flagged' && (
            <>
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Fraud Detection</h3>
                <p className="text-sm text-gray-500">Referrals flagged for suspicious activity</p>
              </div>
              <DataTable data={mockFlaggedReferrals} columns={flaggedColumns} />
            </>
          )}

          {activeTab === 'payouts' && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Reward Payout Summary</h3>
                <p className="text-sm text-gray-500">Track referral rewards and payouts</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-green-50 rounded-lg p-6">
                  <h4 className="text-sm font-medium text-green-800">Credited This Month</h4>
                  <p className="text-2xl font-bold text-green-600 mt-2">Rs.24,500</p>
                  <p className="text-sm text-green-700 mt-1">245 rewards</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-6">
                  <h4 className="text-sm font-medium text-yellow-800">Pending Payouts</h4>
                  <p className="text-2xl font-bold text-yellow-600 mt-2">Rs.8,300</p>
                  <p className="text-sm text-yellow-700 mt-1">83 pending rewards</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-6">
                  <h4 className="text-sm font-medium text-blue-800">Total All Time</h4>
                  <p className="text-2xl font-bold text-blue-600 mt-2">Rs.89,000</p>
                  <p className="text-sm text-blue-700 mt-1">890 rewards paid</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-medium text-gray-900 mb-4">Reward Breakdown</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-700">Referrer Rewards (Rs.100 each)</p>
                      <p className="text-sm text-gray-500">Credited after referee's first ride</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">Rs.62,000</p>
                      <p className="text-sm text-gray-500">620 rewards</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-700">Referee Discounts (Rs.50 each)</p>
                      <p className="text-sm text-gray-500">Applied to first ride</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">Rs.18,500</p>
                      <p className="text-sm text-gray-500">370 discounts</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-700">Milestone Bonuses (Rs.500 each)</p>
                      <p className="text-sm text-gray-500">For every 5 successful referrals</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">Rs.8,500</p>
                      <p className="text-sm text-gray-500">17 bonuses</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
