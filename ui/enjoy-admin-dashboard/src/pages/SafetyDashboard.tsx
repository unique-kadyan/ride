import { useState, useEffect } from 'react'
import StatsCard from '../components/common/StatsCard'
// import DataTable from '../components/common/DataTable'

interface SOSAlert {
  id: number
  rideId: number
  userName: string
  userPhone: string
  driverName: string
  location: string
  status: 'ACTIVE' | 'RESPONDING' | 'RESOLVED' | 'CANCELLED' | 'FALSE_ALARM'
  triggeredAt: string
  respondedAt?: string
}

interface SafetyIncident {
  id: number
  rideId: number
  reporterName: string
  type: string
  description: string
  status: 'REPORTED' | 'UNDER_REVIEW' | 'INVESTIGATING' | 'ACTION_TAKEN' | 'RESOLVED' | 'DISMISSED'
  severity: number
  reportedAt: string
}

interface SafetyStats {
  activeSOSAlerts: number
  totalSOSToday: number
  totalSOSThisWeek: number
  openIncidents: number
  incidentsToday: number
  incidentsThisWeek: number
  averageSOSResponseTime: number
}

export default function SafetyDashboard() {
  const [sosAlerts, setSOSAlerts] = useState<SOSAlert[]>([])
  const [incidents, setIncidents] = useState<SafetyIncident[]>([])
  const [stats, setStats] = useState<SafetyStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'sos' | 'incidents'>('sos')

  useEffect(() => {
    fetchSafetyData()
    // Poll for active SOS alerts every 10 seconds
    const interval = setInterval(fetchActiveAlerts, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchSafetyData = async () => {
    try {
      // In production, fetch from API
      // const [statsRes, sosRes, incidentsRes] = await Promise.all([
      //   fetch('/api/safety/stats'),
      //   fetch('/api/safety/sos/active'),
      //   fetch('/api/safety/incidents/open'),
      // ])

      // Mock data
      setStats({
        activeSOSAlerts: 2,
        totalSOSToday: 5,
        totalSOSThisWeek: 23,
        openIncidents: 8,
        incidentsToday: 3,
        incidentsThisWeek: 15,
        averageSOSResponseTime: 2.5,
      })

      setSOSAlerts([
        {
          id: 1,
          rideId: 12345,
          userName: 'Priya Sharma',
          userPhone: '+91 9876543210',
          driverName: 'Rajesh Kumar',
          location: 'MG Road, Bengaluru',
          status: 'ACTIVE',
          triggeredAt: new Date(Date.now() - 5 * 60000).toISOString(),
        },
        {
          id: 2,
          rideId: 12346,
          userName: 'Anjali Patel',
          userPhone: '+91 9876543211',
          driverName: 'Suresh Reddy',
          location: 'Koramangala, Bengaluru',
          status: 'RESPONDING',
          triggeredAt: new Date(Date.now() - 15 * 60000).toISOString(),
          respondedAt: new Date(Date.now() - 12 * 60000).toISOString(),
        },
      ])

      setIncidents([
        {
          id: 1,
          rideId: 12340,
          reporterName: 'Rahul Kumar',
          type: 'UNSAFE_DRIVING',
          description: 'Driver was overspeeding on highway',
          status: 'UNDER_REVIEW',
          severity: 3,
          reportedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
        },
        {
          id: 2,
          rideId: 12339,
          reporterName: 'Meera Singh',
          type: 'HARASSMENT',
          description: 'Driver made inappropriate comments',
          status: 'INVESTIGATING',
          severity: 5,
          reportedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
        },
        {
          id: 3,
          rideId: 12338,
          reporterName: 'Amit Verma',
          type: 'ROUTE_DEVIATION',
          description: 'Driver took longer route without explanation',
          status: 'REPORTED',
          severity: 2,
          reportedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
        },
      ])
    } catch (error) {
      console.error('Error fetching safety data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchActiveAlerts = async () => {
    // In production, fetch active alerts
    // const res = await fetch('/api/safety/sos/active')
    // setSOSAlerts(await res.json())
  }

  const handleRespondToSOS = async (alertId: number) => {
    // In production, call API
    // await fetch(`/api/safety/sos/${alertId}/status?status=RESPONDING`, { method: 'PATCH' })
    setSOSAlerts(prev =>
      prev.map(a =>
        a.id === alertId
          ? { ...a, status: 'RESPONDING' as const, respondedAt: new Date().toISOString() }
          : a
      )
    )
  }

  const handleResolveAlert = async (alertId: number) => {
    // In production, call API
    // await fetch(`/api/safety/sos/${alertId}/status?status=RESOLVED`, { method: 'PATCH' })
    setSOSAlerts(prev => prev.filter(a => a.id !== alertId))
  }

  const handleMarkFalseAlarm = async (alertId: number) => {
    // In production, call API
    setSOSAlerts(prev => prev.filter(a => a.id !== alertId))
  }

  const handleUpdateIncidentStatus = async (incidentId: number, newStatus: string) => {
    // In production, call API
    setIncidents(prev =>
      prev.map(i =>
        i.id === incidentId ? { ...i, status: newStatus as SafetyIncident['status'] } : i
      )
    )
  }

  const getTimeSince = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime()
    const minutes = Math.floor(diff / 60000)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
  }

  const getStatusBadge = (status: string, _isActive = false) => {
    const baseClasses = 'px-2 py-1 rounded-full text-xs font-medium'
    const colorMap: Record<string, string> = {
      ACTIVE: 'bg-red-100 text-red-800 animate-pulse',
      RESPONDING: 'bg-yellow-100 text-yellow-800',
      RESOLVED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-gray-100 text-gray-800',
      FALSE_ALARM: 'bg-gray-100 text-gray-800',
      REPORTED: 'bg-blue-100 text-blue-800',
      UNDER_REVIEW: 'bg-yellow-100 text-yellow-800',
      INVESTIGATING: 'bg-orange-100 text-orange-800',
      ACTION_TAKEN: 'bg-purple-100 text-purple-800',
      DISMISSED: 'bg-gray-100 text-gray-800',
    }
    return `${baseClasses} ${colorMap[status] || 'bg-gray-100 text-gray-800'}`
  }

  const getSeverityBadge = (severity: number) => {
    const colors = {
      1: 'bg-green-100 text-green-800',
      2: 'bg-blue-100 text-blue-800',
      3: 'bg-yellow-100 text-yellow-800',
      4: 'bg-orange-100 text-orange-800',
      5: 'bg-red-100 text-red-800',
    }
    return `px-2 py-1 rounded-full text-xs font-medium ${colors[severity as keyof typeof colors] || colors[1]}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading safety dashboard...</div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Safety Dashboard</h1>
        {stats && stats.activeSOSAlerts > 0 && (
          <div className="flex items-center px-4 py-2 bg-red-100 rounded-lg animate-pulse">
            <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
            <span className="text-red-800 font-semibold">
              {stats.activeSOSAlerts} Active SOS Alert{stats.activeSOSAlerts > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Active SOS Alerts"
            value={stats.activeSOSAlerts}
            icon="!"
            change={stats.activeSOSAlerts > 0 ? 'Requires immediate attention' : 'No active alerts'}
            changeType={stats.activeSOSAlerts > 0 ? 'negative' : 'positive'}
          />
          <StatsCard
            title="SOS Today"
            value={stats.totalSOSToday}
            icon="!"
            change={`${stats.totalSOSThisWeek} this week`}
            changeType="neutral"
          />
          <StatsCard
            title="Open Incidents"
            value={stats.openIncidents}
            icon="*"
            change={`${stats.incidentsToday} reported today`}
            changeType={stats.openIncidents > 10 ? 'negative' : 'neutral'}
          />
          <StatsCard
            title="Avg Response Time"
            value={`${stats.averageSOSResponseTime.toFixed(1)}m`}
            icon="T"
            change="Target: < 3 minutes"
            changeType={stats.averageSOSResponseTime < 3 ? 'positive' : 'negative'}
          />
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('sos')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'sos'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            SOS Alerts
            {sosAlerts.filter(a => a.status === 'ACTIVE').length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-800 rounded-full text-xs">
                {sosAlerts.filter(a => a.status === 'ACTIVE').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('incidents')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'incidents'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Incident Reports
            {incidents.filter(i => i.status === 'REPORTED').length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs">
                {incidents.filter(i => i.status === 'REPORTED').length}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* SOS Alerts Tab */}
      {activeTab === 'sos' && (
        <div className="space-y-4">
          {sosAlerts.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <div className="text-4xl mb-4">OK</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active SOS Alerts</h3>
              <p className="text-gray-500">All clear! There are no active emergency alerts at the moment.</p>
            </div>
          ) : (
            sosAlerts.map(alert => (
              <div
                key={alert.id}
                className={`bg-white rounded-lg shadow p-6 ${
                  alert.status === 'ACTIVE' ? 'border-l-4 border-red-500' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className={getStatusBadge(alert.status)}>{alert.status}</span>
                      <span className="ml-2 text-sm text-gray-500">
                        Ride #{alert.rideId} - {getTimeSince(alert.triggeredAt)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{alert.userName}</h3>
                    <p className="text-sm text-gray-600 mb-2">{alert.userPhone}</p>
                    <div className="flex items-center text-sm text-gray-500 mb-2">
                      <span className="mr-4">Driver: {alert.driverName}</span>
                      <span>Location: {alert.location}</span>
                    </div>
                    {alert.respondedAt && (
                      <p className="text-sm text-green-600">
                        Responded: {getTimeSince(alert.respondedAt)}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col space-y-2">
                    {alert.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleRespondToSOS(alert.id)}
                        className="px-4 py-2 bg-yellow-500 text-white rounded-lg font-medium hover:bg-yellow-600"
                      >
                        Respond
                      </button>
                    )}
                    {(alert.status === 'ACTIVE' || alert.status === 'RESPONDING') && (
                      <>
                        <button
                          onClick={() => handleResolveAlert(alert.id)}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600"
                        >
                          Resolve
                        </button>
                        <button
                          onClick={() => handleMarkFalseAlarm(alert.id)}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
                        >
                          False Alarm
                        </button>
                      </>
                    )}
                    <a
                      href={`tel:${alert.userPhone}`}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 text-center"
                    >
                      Call User
                    </a>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Incidents Tab */}
      {activeTab === 'incidents' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Incident
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reporter
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {incidents.map(incident => (
                <tr key={incident.id} className={incident.severity >= 4 ? 'bg-red-50' : ''}>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      Ride #{incident.rideId}
                    </div>
                    <div className="text-sm text-gray-500 max-w-xs truncate">
                      {incident.description}
                    </div>
                    <div className="text-xs text-gray-400">{getTimeSince(incident.reportedAt)}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{incident.reporterName}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-900">
                      {incident.type.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={getSeverityBadge(incident.severity)}>
                      Level {incident.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={getStatusBadge(incident.status)}>
                      {incident.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      {incident.status === 'REPORTED' && (
                        <button
                          onClick={() => handleUpdateIncidentStatus(incident.id, 'UNDER_REVIEW')}
                          className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded text-sm hover:bg-yellow-200"
                        >
                          Review
                        </button>
                      )}
                      {incident.status === 'UNDER_REVIEW' && (
                        <button
                          onClick={() => handleUpdateIncidentStatus(incident.id, 'INVESTIGATING')}
                          className="px-3 py-1 bg-orange-100 text-orange-800 rounded text-sm hover:bg-orange-200"
                        >
                          Investigate
                        </button>
                      )}
                      {incident.status !== 'RESOLVED' && incident.status !== 'DISMISSED' && (
                        <>
                          <button
                            onClick={() => handleUpdateIncidentStatus(incident.id, 'RESOLVED')}
                            className="px-3 py-1 bg-green-100 text-green-800 rounded text-sm hover:bg-green-200"
                          >
                            Resolve
                          </button>
                          <button
                            onClick={() => handleUpdateIncidentStatus(incident.id, 'DISMISSED')}
                            className="px-3 py-1 bg-gray-100 text-gray-800 rounded text-sm hover:bg-gray-200"
                          >
                            Dismiss
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center">
            <div className="text-2xl mb-2">!</div>
            <div className="text-sm font-medium">Emergency Protocols</div>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center">
            <div className="text-2xl mb-2">C</div>
            <div className="text-sm font-medium">Contact Authorities</div>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center">
            <div className="text-2xl mb-2">R</div>
            <div className="text-sm font-medium">Safety Reports</div>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center">
            <div className="text-2xl mb-2">S</div>
            <div className="text-sm font-medium">Settings</div>
          </button>
        </div>
      </div>
    </div>
  )
}
