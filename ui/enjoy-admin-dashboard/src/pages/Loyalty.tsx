import { useState, useEffect } from 'react'
import StatsCard from '../components/common/StatsCard'

interface LoyaltyStats {
  totalMembers: number
  totalPointsInCirculation: number
  totalLifetimePointsEarned: number
  pointsEarnedThisMonth: number
  pointsRedeemedThisMonth: number
  rewardsRedeemedThisMonth: number
  rewardsUsedThisMonth: number
  tierDistribution: Record<string, number>
  topRewards: Record<string, number>
}

interface LoyaltyReward {
  id: number
  name: string
  description: string
  pointsCost: number
  discountType: 'FLAT' | 'PERCENTAGE' | 'FREE_RIDE'
  discountValue: number
  maxDiscountValue: number | null
  validDays: number
  minimumTier: string | null
  isActive: boolean
}

const TIER_COLORS: Record<string, string> = {
  BRONZE: '#CD7F32',
  SILVER: '#C0C0C0',
  GOLD: '#FFD700',
  PLATINUM: '#E5E4E2',
}

export default function Loyalty() {
  const [stats, setStats] = useState<LoyaltyStats | null>(null)
  const [rewards, setRewards] = useState<LoyaltyReward[]>([])
  const [loading, setLoading] = useState(true)
  const [showRewardModal, setShowRewardModal] = useState(false)
  const [editingReward, setEditingReward] = useState<LoyaltyReward | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // In production, fetch from API
      // const statsRes = await fetch('/api/loyalty/stats')
      // const rewardsRes = await fetch('/api/loyalty/rewards')

      // Mock data for development
      setStats({
        totalMembers: 45230,
        totalPointsInCirculation: 2450000,
        totalLifetimePointsEarned: 8750000,
        pointsEarnedThisMonth: 125000,
        pointsRedeemedThisMonth: 85000,
        rewardsRedeemedThisMonth: 1245,
        rewardsUsedThisMonth: 890,
        tierDistribution: {
          BRONZE: 28500,
          SILVER: 12000,
          GOLD: 3800,
          PLATINUM: 930,
        },
        topRewards: {
          'Rs 20 Off': 456,
          'Rs 50 Off': 312,
          'Free Ride': 187,
          '10% Off': 156,
          'Airport Transfer': 134,
        },
      })

      setRewards([
        {
          id: 1,
          name: 'Rs 20 Off',
          description: 'Get Rs 20 off on your next ride',
          pointsCost: 100,
          discountType: 'FLAT',
          discountValue: 20,
          maxDiscountValue: null,
          validDays: 30,
          minimumTier: null,
          isActive: true,
        },
        {
          id: 2,
          name: 'Rs 50 Off',
          description: 'Get Rs 50 off on your next ride',
          pointsCost: 250,
          discountType: 'FLAT',
          discountValue: 50,
          maxDiscountValue: null,
          validDays: 30,
          minimumTier: null,
          isActive: true,
        },
        {
          id: 3,
          name: 'Free Ride',
          description: 'Free ride up to Rs 200',
          pointsCost: 500,
          discountType: 'FREE_RIDE',
          discountValue: 100,
          maxDiscountValue: 200,
          validDays: 15,
          minimumTier: 'SILVER',
          isActive: true,
        },
        {
          id: 4,
          name: 'Airport Transfer',
          description: '25% off on airport transfers',
          pointsCost: 1000,
          discountType: 'PERCENTAGE',
          discountValue: 25,
          maxDiscountValue: 500,
          validDays: 60,
          minimumTier: 'GOLD',
          isActive: true,
        },
        {
          id: 5,
          name: '10% Off',
          description: '10% off on any ride',
          pointsCost: 150,
          discountType: 'PERCENTAGE',
          discountValue: 10,
          maxDiscountValue: 100,
          validDays: 30,
          minimumTier: null,
          isActive: true,
        },
        {
          id: 6,
          name: 'Premium Upgrade',
          description: 'Free upgrade to Premium vehicle',
          pointsCost: 2000,
          discountType: 'FLAT',
          discountValue: 0,
          maxDiscountValue: null,
          validDays: 30,
          minimumTier: 'PLATINUM',
          isActive: true,
        },
      ])
    } catch (error) {
      console.error('Error loading loyalty data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTotalMembers = () => {
    if (!stats) return 0
    return Object.values(stats.tierDistribution).reduce((a, b) => a + b, 0)
  }

  const getTierPercentage = (tier: string) => {
    if (!stats) return 0
    const total = getTotalMembers()
    return total > 0 ? ((stats.tierDistribution[tier] || 0) / total) * 100 : 0
  }

  const formatPoints = (points: number) => {
    if (points >= 1000000) {
      return (points / 1000000).toFixed(1) + 'M'
    }
    if (points >= 1000) {
      return (points / 1000).toFixed(1) + 'K'
    }
    return points.toString()
  }

  const handleToggleReward = async (rewardId: number) => {
    // In production, call API
    setRewards(rewards.map(r =>
      r.id === rewardId ? { ...r, isActive: !r.isActive } : r
    ))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Loyalty Program</h1>
        <button
          onClick={() => {
            setEditingReward(null)
            setShowRewardModal(true)
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          + Add Reward
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Members"
          value={stats?.totalMembers?.toLocaleString() || '0'}
          icon="+"
          change="+8% from last month"
          changeType="positive"
        />
        <StatsCard
          title="Points in Circulation"
          value={formatPoints(stats?.totalPointsInCirculation || 0)}
          icon="*"
        />
        <StatsCard
          title="Rewards Redeemed (Month)"
          value={(stats?.rewardsRedeemedThisMonth || 0).toLocaleString()}
          icon="&"
          change="+12% from last month"
          changeType="positive"
        />
        <StatsCard
          title="Rewards Used (Month)"
          value={(stats?.rewardsUsedThisMonth || 0).toLocaleString()}
          icon="#"
          change="71% conversion rate"
          changeType="neutral"
        />
      </div>

      {/* Points Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Points Flow (This Month)</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="text-gray-600">Points Earned</span>
              </div>
              <span className="text-lg font-semibold text-green-600">
                +{(stats?.pointsEarnedThisMonth || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                <span className="text-gray-600">Points Redeemed</span>
              </div>
              <span className="text-lg font-semibold text-red-600">
                -{(stats?.pointsRedeemedThisMonth || 0).toLocaleString()}
              </span>
            </div>
            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 font-medium">Net Change</span>
                <span className="text-lg font-bold text-blue-600">
                  +{((stats?.pointsEarnedThisMonth || 0) - (stats?.pointsRedeemedThisMonth || 0)).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tier Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Tier Distribution</h2>
          <div className="space-y-4">
            {['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'].map((tier) => (
              <div key={tier}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center">
                    <div
                      className="w-4 h-4 rounded-full mr-2"
                      style={{ backgroundColor: TIER_COLORS[tier] }}
                    ></div>
                    <span className="text-sm font-medium">{tier}</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {(stats?.tierDistribution[tier] || 0).toLocaleString()} ({getTierPercentage(tier).toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full"
                    style={{
                      width: `${getTierPercentage(tier)}%`,
                      backgroundColor: TIER_COLORS[tier],
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Rewards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Top Redeemed Rewards (This Month)</h2>
          <div className="space-y-3">
            {stats && Object.entries(stats.topRewards).map(([name, count], index) => (
              <div key={name} className="flex items-center justify-between py-2 border-b last:border-b-0">
                <div className="flex items-center">
                  <span className="text-sm font-bold text-gray-400 w-6">#{index + 1}</span>
                  <span className="text-sm font-medium">{name}</span>
                </div>
                <span className="text-sm text-gray-600">{count} redemptions</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tier Requirements Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Tier Requirements</h2>
          <div className="space-y-4">
            {[
              { tier: 'BRONZE', points: 0, bonus: '0%', benefits: 'Basic rewards' },
              { tier: 'SILVER', points: 500, bonus: '5%', benefits: '+ Priority support' },
              { tier: 'GOLD', points: 2000, bonus: '10%', benefits: '+ Exclusive rewards' },
              { tier: 'PLATINUM', points: 5000, bonus: '15%', benefits: '+ Dedicated support' },
            ].map((item) => (
              <div key={item.tier} className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center mr-4"
                  style={{ backgroundColor: TIER_COLORS[item.tier] }}
                >
                  <span className="text-xs font-bold text-white">{item.tier[0]}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{item.tier}</span>
                    <span className="text-sm text-green-600">+{item.bonus} bonus</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.points.toLocaleString()} lifetime points | {item.benefits}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Manage Rewards */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold">Manage Rewards</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Reward
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Points Cost
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Discount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Validity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Min Tier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rewards.map((reward) => (
                <tr key={reward.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-medium text-gray-900">{reward.name}</div>
                      <div className="text-sm text-gray-500">{reward.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-primary-600">
                      {reward.pointsCost} pts
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm">
                      {reward.discountType === 'FLAT' && `Rs ${reward.discountValue}`}
                      {reward.discountType === 'PERCENTAGE' && `${reward.discountValue}%`}
                      {reward.discountType === 'FREE_RIDE' && 'Free Ride'}
                      {reward.maxDiscountValue && (
                        <span className="text-gray-500"> (max Rs {reward.maxDiscountValue})</span>
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {reward.validDays} days
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {reward.minimumTier ? (
                      <span
                        className="px-2 py-1 text-xs font-semibold rounded"
                        style={{
                          backgroundColor: TIER_COLORS[reward.minimumTier] + '20',
                          color: TIER_COLORS[reward.minimumTier] === '#FFD700' ? '#806600' : TIER_COLORS[reward.minimumTier],
                        }}
                      >
                        {reward.minimumTier}+
                      </span>
                    ) : (
                      <span className="text-gray-400 text-sm">All tiers</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleReward(reward.id)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        reward.isActive ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          reward.isActive ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => {
                        setEditingReward(reward)
                        setShowRewardModal(true)
                      }}
                      className="text-primary-600 hover:text-primary-800 mr-4"
                    >
                      Edit
                    </button>
                    <button className="text-red-600 hover:text-red-800">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Reward Modal */}
      {showRewardModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold">
                {editingReward ? 'Edit Reward' : 'Add New Reward'}
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reward Name
                </label>
                <input
                  type="text"
                  defaultValue={editingReward?.name || ''}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g., Rs 50 Off"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  defaultValue={editingReward?.description || ''}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={2}
                  placeholder="Describe the reward..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Points Cost
                  </label>
                  <input
                    type="number"
                    defaultValue={editingReward?.pointsCost || ''}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Valid Days
                  </label>
                  <input
                    type="number"
                    defaultValue={editingReward?.validDays || 30}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="30"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discount Type
                </label>
                <select
                  defaultValue={editingReward?.discountType || 'FLAT'}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="FLAT">Flat Amount</option>
                  <option value="PERCENTAGE">Percentage</option>
                  <option value="FREE_RIDE">Free Ride</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Discount Value
                  </label>
                  <input
                    type="number"
                    defaultValue={editingReward?.discountValue || ''}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Discount (optional)
                  </label>
                  <input
                    type="number"
                    defaultValue={editingReward?.maxDiscountValue || ''}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Tier
                </label>
                <select
                  defaultValue={editingReward?.minimumTier || ''}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">All Tiers</option>
                  <option value="BRONZE">Bronze</option>
                  <option value="SILVER">Silver</option>
                  <option value="GOLD">Gold</option>
                  <option value="PLATINUM">Platinum</option>
                </select>
              </div>
            </div>
            <div className="p-6 border-t flex justify-end space-x-3">
              <button
                onClick={() => setShowRewardModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // In production, save to API
                  setShowRewardModal(false)
                }}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                {editingReward ? 'Save Changes' : 'Add Reward'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
