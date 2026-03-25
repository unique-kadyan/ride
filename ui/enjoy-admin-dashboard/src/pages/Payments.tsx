import { useState } from 'react'
import DataTable from '../components/common/DataTable'
import StatsCard from '../components/common/StatsCard'

interface Payment {
  id: number
  orderId: string
  userId: number
  rideId?: number
  amount: number
  refundedAmount: number
  paymentMethod: string
  status: string
  description?: string
  createdAt: string
  paidAt?: string
  refundedAt?: string
}

interface RevenueStats {
  totalRevenue: number
  todayRevenue: number
  completedPayments: number
  pendingPayments: number
  refundedAmount: number
  walletTopups: number
}

export default function Payments() {
  const [dateFilter, setDateFilter] = useState('today')
  const [statusFilter, setStatusFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [showRefundModal, setShowRefundModal] = useState(false)
  const [refundAmount, setRefundAmount] = useState('')
  const [refundReason, setRefundReason] = useState('')

  // Mock data
  const stats: RevenueStats = {
    totalRevenue: 2450000,
    todayRevenue: 125000,
    completedPayments: 1234,
    pendingPayments: 45,
    refundedAmount: 35000,
    walletTopups: 89000,
  }

  const payments: Payment[] = [
    {
      id: 1,
      orderId: 'order_abc123',
      userId: 101,
      rideId: 1001,
      amount: 350,
      refundedAmount: 0,
      paymentMethod: 'UPI',
      status: 'COMPLETED',
      description: 'Ride payment',
      createdAt: '2024-03-15 10:30',
      paidAt: '2024-03-15 10:31',
    },
    {
      id: 2,
      orderId: 'order_def456',
      userId: 102,
      rideId: 1002,
      amount: 250,
      refundedAmount: 0,
      paymentMethod: 'CARD',
      status: 'COMPLETED',
      description: 'Ride payment',
      createdAt: '2024-03-15 11:15',
      paidAt: '2024-03-15 11:16',
    },
    {
      id: 3,
      orderId: 'order_ghi789',
      userId: 103,
      amount: 500,
      refundedAmount: 0,
      paymentMethod: 'UPI',
      status: 'INITIATED',
      description: 'Wallet topup',
      createdAt: '2024-03-15 11:45',
    },
    {
      id: 4,
      orderId: 'order_jkl012',
      userId: 104,
      rideId: 1003,
      amount: 450,
      refundedAmount: 0,
      paymentMethod: 'WALLET',
      status: 'COMPLETED',
      description: 'Ride payment',
      createdAt: '2024-03-15 12:00',
      paidAt: '2024-03-15 12:00',
    },
    {
      id: 5,
      orderId: 'order_mno345',
      userId: 105,
      rideId: 1004,
      amount: 200,
      refundedAmount: 200,
      paymentMethod: 'UPI',
      status: 'REFUNDED',
      description: 'Ride cancelled by driver',
      createdAt: '2024-03-15 09:00',
      paidAt: '2024-03-15 09:01',
      refundedAt: '2024-03-15 09:30',
    },
    {
      id: 6,
      orderId: 'cash_pqr678',
      userId: 106,
      rideId: 1005,
      amount: 175,
      refundedAmount: 0,
      paymentMethod: 'CASH',
      status: 'COMPLETED',
      description: 'Ride payment',
      createdAt: '2024-03-15 08:30',
      paidAt: '2024-03-15 09:00',
    },
  ]

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'INITIATED':
      case 'PROCESSING':
        return 'bg-yellow-100 text-yellow-800'
      case 'FAILED':
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      case 'REFUNDED':
      case 'PARTIALLY_REFUNDED':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'UPI':
        return 'U'
      case 'CARD':
        return 'C'
      case 'WALLET':
        return 'W'
      case 'CASH':
        return '$'
      default:
        return '?'
    }
  }

  const handleRefund = () => {
    if (!selectedPayment) return
    // API call would go here
    console.log('Processing refund:', {
      paymentId: selectedPayment.id,
      amount: refundAmount || selectedPayment.amount,
      reason: refundReason,
    })
    setShowRefundModal(false)
    setSelectedPayment(null)
    setRefundAmount('')
    setRefundReason('')
  }

  const filteredPayments = payments.filter((payment) => {
    if (statusFilter !== 'all' && payment.status !== statusFilter) return false
    if (methodFilter !== 'all' && payment.paymentMethod !== methodFilter) return false
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        payment.orderId.toLowerCase().includes(query) ||
        payment.userId.toString().includes(query) ||
        (payment.rideId?.toString() || '').includes(query)
      )
    }
    return true
  })

  const columns = [
    { key: 'orderId', header: 'Order ID' },
    {
      key: 'paymentMethod',
      header: 'Method',
      render: (payment: Payment) => (
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
            {getMethodIcon(payment.paymentMethod)}
          </span>
          <span>{payment.paymentMethod}</span>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (payment: Payment) => (
        <div>
          <span className="font-semibold">Rs.{payment.amount}</span>
          {payment.refundedAmount > 0 && (
            <span className="text-xs text-red-500 block">
              Refunded: Rs.{payment.refundedAmount}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (payment: Payment) => (
        <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeClass(payment.status)}`}>
          {payment.status}
        </span>
      ),
    },
    { key: 'userId', header: 'User ID' },
    {
      key: 'rideId',
      header: 'Ride ID',
      render: (payment: Payment) => payment.rideId || '-',
    },
    { key: 'createdAt', header: 'Created' },
    {
      key: 'actions',
      header: 'Actions',
      render: (payment: Payment) => (
        <div className="flex gap-2">
          <button
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            onClick={() => setSelectedPayment(payment)}
          >
            View
          </button>
          {payment.status === 'COMPLETED' && payment.refundedAmount < payment.amount && (
            <button
              className="text-red-600 hover:text-red-800 text-sm font-medium"
              onClick={() => {
                setSelectedPayment(payment)
                setShowRefundModal(true)
              }}
            >
              Refund
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <button className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
          Export Report
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Revenue"
          value={`Rs.${(stats.totalRevenue / 100000).toFixed(1)}L`}
          change="+12.5%"
          changeType="positive"
        />
        <StatsCard
          title="Today's Revenue"
          value={`Rs.${(stats.todayRevenue / 1000).toFixed(1)}K`}
          change="+8.2%"
          changeType="positive"
        />
        <StatsCard
          title="Completed Payments"
          value={stats.completedPayments.toString()}
          change="+15%"
          changeType="positive"
        />
        <StatsCard
          title="Refunded Amount"
          value={`Rs.${(stats.refundedAmount / 1000).toFixed(1)}K`}
          change="-2.3%"
          changeType="negative"
        />
      </div>

      {/* Revenue Chart Placeholder */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h2>
        <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
          <div className="text-center text-gray-500">
            <p className="text-lg font-medium">Revenue Chart</p>
            <p className="text-sm">Daily revenue trends would be displayed here</p>
          </div>
        </div>
      </div>

      {/* Payment Method Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-md font-semibold text-gray-900 mb-4">Payment Methods</h3>
          <div className="space-y-3">
            {[
              { method: 'UPI', percentage: 45, color: 'bg-blue-500' },
              { method: 'Card', percentage: 25, color: 'bg-green-500' },
              { method: 'Wallet', percentage: 20, color: 'bg-purple-500' },
              { method: 'Cash', percentage: 10, color: 'bg-yellow-500' },
            ].map((item) => (
              <div key={item.method}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{item.method}</span>
                  <span className="font-medium">{item.percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`${item.color} h-2 rounded-full`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-md font-semibold text-gray-900 mb-4">Payment Status</h3>
          <div className="space-y-3">
            {[
              { status: 'Completed', count: 1234, color: 'text-green-600' },
              { status: 'Pending', count: 45, color: 'text-yellow-600' },
              { status: 'Failed', count: 12, color: 'text-red-600' },
              { status: 'Refunded', count: 28, color: 'text-blue-600' },
            ].map((item) => (
              <div key={item.status} className="flex justify-between items-center">
                <span className="text-gray-600">{item.status}</span>
                <span className={`font-semibold ${item.color}`}>{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-md font-semibold text-gray-900 mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Avg. Transaction</span>
              <span className="font-semibold">Rs.285</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Wallet Topups Today</span>
              <span className="font-semibold">Rs.{(stats.walletTopups / 1000).toFixed(1)}K</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Refund Rate</span>
              <span className="font-semibold text-green-600">1.2%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Success Rate</span>
              <span className="font-semibold text-green-600">98.5%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <input
            type="text"
            placeholder="Search by Order ID, User ID, or Ride ID"
            className="flex-1 min-w-64 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="all">All Time</option>
          </select>
          <select
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="COMPLETED">Completed</option>
            <option value="INITIATED">Pending</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>
          <select
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
          >
            <option value="all">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
            <option value="WALLET">Wallet</option>
            <option value="CASH">Cash</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Transaction History</h2>
        </div>
        <DataTable data={filteredPayments} columns={columns} />
      </div>

      {/* Payment Details Modal */}
      {selectedPayment && !showRefundModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Payment Details</h3>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setSelectedPayment(null)}
              >
                x
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Order ID</span>
                <span className="font-medium">{selectedPayment.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount</span>
                <span className="font-medium">Rs.{selectedPayment.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Method</span>
                <span className="font-medium">{selectedPayment.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeClass(selectedPayment.status)}`}>
                  {selectedPayment.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">User ID</span>
                <span className="font-medium">{selectedPayment.userId}</span>
              </div>
              {selectedPayment.rideId && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Ride ID</span>
                  <span className="font-medium">{selectedPayment.rideId}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Created</span>
                <span className="font-medium">{selectedPayment.createdAt}</span>
              </div>
              {selectedPayment.paidAt && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Paid At</span>
                  <span className="font-medium">{selectedPayment.paidAt}</span>
                </div>
              )}
              {selectedPayment.refundedAmount > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Refunded</span>
                    <span className="font-medium text-red-600">Rs.{selectedPayment.refundedAmount}</span>
                  </div>
                  {selectedPayment.refundedAt && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Refunded At</span>
                      <span className="font-medium">{selectedPayment.refundedAt}</span>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="mt-6 flex gap-3">
              {selectedPayment.status === 'COMPLETED' && selectedPayment.refundedAmount < selectedPayment.amount && (
                <button
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  onClick={() => setShowRefundModal(true)}
                >
                  Process Refund
                </button>
              )}
              <button
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                onClick={() => setSelectedPayment(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {showRefundModal && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Process Refund</h3>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setShowRefundModal(false)
                  setSelectedPayment(null)
                }}
              >
                x
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order ID
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  value={selectedPayment.orderId}
                  disabled
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Original Amount
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  value={`Rs.${selectedPayment.amount}`}
                  disabled
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Refund Amount
                </label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder={`Max: Rs.${selectedPayment.amount - selectedPayment.refundedAmount}`}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Refund
                </label>
                <textarea
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  placeholder="Enter reason for refund"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                onClick={handleRefund}
              >
                Confirm Refund
              </button>
              <button
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                onClick={() => {
                  setShowRefundModal(false)
                  setSelectedPayment(null)
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
