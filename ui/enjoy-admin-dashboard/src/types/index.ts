export interface User {
  id: number
  phone: string
  email?: string
  name?: string
  status: string
  kycStatus: string
  rating: number
  totalRides: number
  createdAt: string
}

export interface Driver {
  id: number
  phone: string
  email?: string
  name?: string
  kycStatus: string
  subscriptionType: string
  availabilityStatus: string
  rating: number
  totalRides: number
  totalEarnings: number
  createdAt: string
}

export interface Ride {
  id: number
  userId: number
  driverId?: number
  status: string
  vehicleType: string
  pickupAddress: string
  dropAddress: string
  estimatedFare: number
  actualFare?: number
  distance: number
  createdAt: string
  completedAt?: string
}

export interface DashboardStats {
  totalUsers: number
  totalDrivers: number
  activeRides: number
  completedRidesToday: number
  revenueToday: number
  newUsersToday: number
}

export interface Payment {
  id: number
  orderId: string
  userId: number
  rideId?: number
  amount: number
  refundedAmount: number
  paymentMethod: 'UPI' | 'CARD' | 'WALLET' | 'CASH' | 'NET_BANKING'
  status: 'INITIATED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'
  description?: string
  cardLastFour?: string
  cardNetwork?: string
  upiVpa?: string
  createdAt: string
  paidAt?: string
  refundedAt?: string
}

export interface Wallet {
  id: number
  userId: number
  balance: number
  totalCredited: number
  totalDebited: number
  isActive: boolean
  isFrozen: boolean
  freezeReason?: string
  createdAt: string
  lastTransactionAt?: string
}

export interface Transaction {
  id: number
  transactionId: string
  userId: number
  walletId?: number
  paymentId?: number
  rideId?: number
  type: 'WALLET_TOPUP' | 'WALLET_DEBIT' | 'RIDE_PAYMENT' | 'RIDE_REFUND' | 'CASHBACK' | 'PROMOTIONAL_CREDIT' | 'ADJUSTMENT'
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REVERSED'
  amount: number
  balanceBefore?: number
  balanceAfter?: number
  currency: string
  description?: string
  createdAt: string
  completedAt?: string
}
