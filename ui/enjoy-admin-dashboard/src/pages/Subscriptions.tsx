import { useState } from 'react'
import StatsCard from '../components/common/StatsCard'
import DataTable from '../components/common/DataTable'

interface SubscriptionPlan {
  id: number
  name: string
  price: number
  durationDays: number
  ridesIncluded: number
  discountPercent: number
  priorityBooking: boolean
  activeSubscribers: number
  isActive: boolean
}

interface Subscriber {
  id: number
  userId: number
  userName: string
  phone: string
  planName: string
  startDate: string
  endDate: string
  status: string
  ridesUsed: number
  ridesRemaining: number | null
  autoRenew: boolean
}

export default function Subscriptions() {
  const [activeTab, setActiveTab] = useState<'overview' | 'plans' | 'subscribers'>('overview')
  const [searchTerm, setSearchTerm] = useState('')

  // Mock data - in production, fetch from API
  const stats = {
    totalActiveSubscriptions: 1234,
    monthlyRevenue: 485670,
    basicSubscribers: 456,
    plusSubscribers: 512,
    premiumSubscribers: 266,
    newSubscriptionsThisMonth: 89,
    cancellationsThisMonth: 12,
    renewalRate: 87,
  }

  const plans: SubscriptionPlan[] = [
    {
      id: 1,
      name: 'Basic',
      price: 199,
      durationDays: 30,
      ridesIncluded: 0,
      discountPercent: 5,
      priorityBooking: false,
      activeSubscribers: 456,
      isActive: true,
    },
    {
      id: 2,
      name: 'Plus',
      price: 499,
      durationDays: 30,
      ridesIncluded: 5,
      discountPercent: 10,
      priorityBooking: false,
      activeSubscribers: 512,
      isActive: true,
    },
    {
      id: 3,
      name: 'Premium',
      price: 999,
      durationDays: 30,
      ridesIncluded: 15,
      discountPercent: 15,
      priorityBooking: true,
      activeSubscribers: 266,
      isActive: true,
    },
  ]

  const subscribers: Subscriber[] = [
    {
      id: 1,
      userId: 101,
      userName: 'Rahul Sharma',
      phone: '+91 9876543210',
      planName: 'Premium',
      startDate: '2024-12-15',
      endDate: '2025-01-14',
      status: 'ACTIVE',
      ridesUsed: 8,
      ridesRemaining: 7,
      autoRenew: true,
    },
    {
      id: 2,
      userId: 102,
      userName: 'Priya Patel',
      phone: '+91 9876543211',
      planName: 'Plus',
      startDate: '2024-12-20',
      endDate: '2025-01-19',
      status: 'ACTIVE',
      ridesUsed: 3,
      ridesRemaining: 2,
      autoRenew: false,
    },
    {
      id: 3,
      userId: 103,
      userName: 'Amit Kumar',
      phone: '+91 9876543212',
      planName: 'Basic',
      startDate: '2024-12-10',
      endDate: '2025-01-09',
      status: 'ACTIVE',
      ridesUsed: 0,
      ridesRemaining: null,
      autoRenew: true,
    },
    {
      id: 4,
      userId: 104,
      userName: 'Sneha Reddy',
      phone: '+91 9876543213',
      planName: 'Premium',
      startDate: '2024-11-15',
      endDate: '2024-12-14',
      status: 'EXPIRED',
      ridesUsed: 15,
      ridesRemaining: 0,
      autoRenew: false,
    },
  ]

  const planColumns = [
    { key: 'name', header: 'Plan Name' },
    {
      key: 'price',
      header: 'Price',
      render: (plan: SubscriptionPlan) => `Rs.${plan.price}/month`,
    },
    { key: 'discountPercent', header: 'Discount', render: (plan: SubscriptionPlan) => `${plan.discountPercent}%` },
    { key: 'ridesIncluded', header: 'Free Rides' },
    {
      key: 'priorityBooking',
      header: 'Priority Booking',
      render: (plan: SubscriptionPlan) => (
        <span className={plan.priorityBooking ? 'text-green-600' : 'text-gray-400'}>
          {plan.priorityBooking ? 'Yes' : 'No'}
        </span>
      ),
    },
    { key: 'activeSubscribers', header: 'Active Subscribers' },
    {
      key: 'isActive',
      header: 'Status',
      render: (plan: SubscriptionPlan) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            plan.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}
        >
          {plan.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ]

  const subscriberColumns = [
    { key: 'userId', header: 'User ID' },
    { key: 'userName', header: 'Name' },
    { key: 'phone', header: 'Phone' },
    {
      key: 'planName',
      header: 'Plan',
      render: (sub: Subscriber) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            sub.planName === 'Premium'
              ? 'bg-purple-100 text-purple-800'
              : sub.planName === 'Plus'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {sub.planName}
        </span>
      ),
    },
    { key: 'startDate', header: 'Start Date' },
    { key: 'endDate', header: 'End Date' },
    {
      key: 'status',
      header: 'Status',
      render: (sub: Subscriber) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            sub.status === 'ACTIVE'
              ? 'bg-green-100 text-green-800'
              : sub.status === 'CANCELLED'
              ? 'bg-red-100 text-red-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}
        >
          {sub.status}
        </span>
      ),
    },
    {
      key: 'ridesUsed',
      header: 'Rides Used',
      render: (sub: Subscriber) =>
        sub.ridesRemaining !== null ? `${sub.ridesUsed}/${sub.ridesUsed + sub.ridesRemaining}` : '-',
    },
    {
      key: 'autoRenew',
      header: 'Auto-Renew',
      render: (sub: Subscriber) => (
        <span className={sub.autoRenew ? 'text-green-600' : 'text-gray-400'}>
          {sub.autoRenew ? 'Yes' : 'No'}
        </span>
      ),
    },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
        <div className="flex space-x-4">
          <button className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
            + Add Plan
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {(['overview', 'plans', 'subscribers'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Active Subscriptions"
              value={stats.totalActiveSubscriptions.toLocaleString()}
              icon="*"
              change={`+${stats.newSubscriptionsThisMonth} this month`}
              changeType="positive"
            />
            <StatsCard
              title="Monthly Revenue"
              value={`Rs.${stats.monthlyRevenue.toLocaleString()}`}
              icon="$"
              change="+18% from last month"
              changeType="positive"
            />
            <StatsCard
              title="New Subscriptions"
              value={stats.newSubscriptionsThisMonth}
              icon="+"
              change="This month"
            />
            <StatsCard
              title="Renewal Rate"
              value={`${stats.renewalRate}%`}
              icon="%"
              change="+3% from last month"
              changeType="positive"
            />
          </div>

          {/* Plan Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Subscription Distribution</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-gray-400 rounded-full mr-3"></div>
                    <span className="text-sm">Basic</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                      <div
                        className="bg-gray-400 h-2 rounded-full"
                        style={{ width: `${(stats.basicSubscribers / stats.totalActiveSubscriptions) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{stats.basicSubscribers}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                    <span className="text-sm">Plus</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(stats.plusSubscribers / stats.totalActiveSubscriptions) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{stats.plusSubscribers}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
                    <span className="text-sm">Premium</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${(stats.premiumSubscribers / stats.totalActiveSubscriptions) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{stats.premiumSubscribers}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Revenue by Plan</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Basic (Rs.199)</span>
                  <span className="text-sm font-bold">Rs.{(stats.basicSubscribers * 199).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium">Plus (Rs.499)</span>
                  <span className="text-sm font-bold">Rs.{(stats.plusSubscribers * 499).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <span className="text-sm font-medium">Premium (Rs.999)</span>
                  <span className="text-sm font-bold">Rs.{(stats.premiumSubscribers * 999).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="mt-8 bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Subscription Activity</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <span className="text-sm font-medium">New Subscription</span>
                  <span className="text-xs text-gray-500 ml-2">Rahul Sharma - Premium</span>
                </div>
                <span className="text-xs text-gray-500">2 hours ago</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div>
                  <span className="text-sm font-medium">Renewal</span>
                  <span className="text-xs text-gray-500 ml-2">Priya Patel - Plus</span>
                </div>
                <span className="text-xs text-gray-500">5 hours ago</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div>
                  <span className="text-sm font-medium">Upgrade</span>
                  <span className="text-xs text-gray-500 ml-2">Amit Kumar - Basic to Plus</span>
                </div>
                <span className="text-xs text-gray-500">1 day ago</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <span className="text-sm font-medium">Cancellation</span>
                  <span className="text-xs text-gray-500 ml-2">Sneha Reddy - Premium</span>
                </div>
                <span className="text-xs text-gray-500">2 days ago</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Plans Tab */}
      {activeTab === 'plans' && (
        <div className="bg-white rounded-lg shadow">
          <DataTable data={plans} columns={planColumns} />
        </div>
      )}

      {/* Subscribers Tab */}
      {activeTab === 'subscribers' && (
        <>
          <div className="flex justify-between items-center mb-4">
            <input
              type="text"
              placeholder="Search subscribers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 w-64"
            />
            <div className="flex space-x-2">
              <select className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="">All Plans</option>
                <option value="Basic">Basic</option>
                <option value="Plus">Plus</option>
                <option value="Premium">Premium</option>
              </select>
              <select className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="EXPIRED">Expired</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow">
            <DataTable data={subscribers} columns={subscriberColumns} />
          </div>
        </>
      )}
    </div>
  )
}
