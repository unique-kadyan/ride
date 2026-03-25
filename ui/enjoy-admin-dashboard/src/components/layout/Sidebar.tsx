import { Link, useLocation } from 'react-router-dom'

const navigation = [
  { name: 'Dashboard', href: '/', icon: '📊' },
  { name: 'Users', href: '/users', icon: '👥' },
  { name: 'Drivers', href: '/drivers', icon: '🚗' },
  { name: 'Rides', href: '/rides', icon: '📍' },
  { name: 'Scheduled Rides', href: '/scheduled-rides', icon: '📅' },
  { name: 'Outstation', href: '/outstation', icon: 'o' },
  { name: 'Rentals', href: '/rentals', icon: 'R' },
  { name: 'Corporate', href: '/corporate', icon: '🏢' },
  { name: 'Payments', href: '/payments', icon: '💳' },
  { name: 'Subscriptions', href: '/subscriptions', icon: '*' },
  { name: 'Loyalty', href: '/loyalty', icon: '+' },
  { name: 'Incentives', href: '/incentives', icon: '🏆' },
  { name: 'Referrals', href: '/referrals', icon: '🎁' },
  { name: 'Safety', href: '/safety', icon: '!' },
  { name: 'Notifications', href: '/notifications', icon: 'N' },
  { name: 'Pricing', href: '/pricing', icon: '💰' },
]

export default function Sidebar() {
  const location = useLocation()

  return (
    <div className="w-64 bg-gray-900 text-white">
      <div className="p-4">
        <h1 className="text-xl font-bold">Enjoy Ride Admin</h1>
      </div>
      <nav className="mt-4">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href
          return (
            <Link
              key={item.name}
              to={item.href}
              className={`flex items-center px-4 py-3 text-sm ${
                isActive
                  ? 'bg-gray-800 border-l-4 border-primary-500'
                  : 'hover:bg-gray-800'
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.name}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
