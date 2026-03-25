import { useState, useEffect } from 'react'
import DataTable from '../components/common/DataTable'
import StatsCard from '../components/common/StatsCard'

interface Notification {
  id: number
  userId: number
  type: string
  title: string
  body: string
  read: boolean
  createdAt: string
}

interface NotificationTemplate {
  id: number
  type: string
  titleTemplate: string
  bodyTemplate: string
  pushEnabled: boolean
  smsEnabled: boolean
  emailEnabled: boolean
}

const API_BASE_URL = 'http://localhost:8088/api'

const notificationTypes = [
  'DRIVER_ASSIGNED',
  'DRIVER_ARRIVED',
  'RIDE_STARTED',
  'RIDE_COMPLETED',
  'RIDE_CANCELLED_BY_DRIVER',
  'NEW_RIDE_REQUEST',
  'RIDE_CANCELLED_BY_USER',
  'PAYMENT_RECEIVED',
  'PROMO_CODE',
  'BROADCAST',
  'KYC_APPROVED',
  'KYC_REJECTED',
]

export default function Notifications() {
  const [activeTab, setActiveTab] = useState<'broadcast' | 'history' | 'templates'>('broadcast')
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [templates, setTemplates] = useState<NotificationTemplate[]>([])
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)

  // Broadcast form state
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    body: '',
    targetAudience: 'all',
    sendPush: true,
    sendSms: false,
    sendEmail: false,
  })

  // Template form state
  const [templateForm, setTemplateForm] = useState({
    type: 'BROADCAST',
    titleTemplate: '',
    bodyTemplate: '',
    pushEnabled: true,
    smsEnabled: false,
    emailEnabled: false,
  })

  // Stats
  const [stats, setStats] = useState({
    totalSent: 0,
    sentToday: 0,
    activeDevices: 0,
    readRate: 0,
  })

  useEffect(() => {
    // Mock stats - in production, fetch from API
    setStats({
      totalSent: 45230,
      sentToday: 1234,
      activeDevices: 8542,
      readRate: 67.5,
    })

    // Mock notifications
    setNotifications([
      {
        id: 1,
        userId: 101,
        type: 'BROADCAST',
        title: 'New Year Offer!',
        body: 'Get 20% off on all rides this weekend',
        read: true,
        createdAt: '2024-01-03T10:30:00',
      },
      {
        id: 2,
        userId: 102,
        type: 'DRIVER_ASSIGNED',
        title: 'Driver Assigned',
        body: 'Your driver Rahul is on the way!',
        read: false,
        createdAt: '2024-01-03T09:15:00',
      },
      {
        id: 3,
        userId: 103,
        type: 'RIDE_COMPLETED',
        title: 'Ride Completed',
        body: 'Your ride is complete. Fare: Rs.245',
        read: true,
        createdAt: '2024-01-03T08:45:00',
      },
    ])

    // Mock templates
    setTemplates([
      {
        id: 1,
        type: 'DRIVER_ASSIGNED',
        titleTemplate: 'Driver Assigned',
        bodyTemplate: 'Your driver {driverName} is on the way! Vehicle: {vehicleNumber}',
        pushEnabled: true,
        smsEnabled: true,
        emailEnabled: false,
      },
      {
        id: 2,
        type: 'RIDE_COMPLETED',
        titleTemplate: 'Ride Completed',
        bodyTemplate: 'Your ride is complete. Fare: Rs.{fare}. Thank you for riding with us!',
        pushEnabled: true,
        smsEnabled: false,
        emailEnabled: true,
      },
    ])
  }, [])

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)

    try {
      const response = await fetch(`${API_BASE_URL}/notifications/broadcast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: broadcastForm.title,
          body: broadcastForm.body,
          targetAudience: broadcastForm.targetAudience,
          sendPush: broadcastForm.sendPush,
          sendSms: broadcastForm.sendSms,
          sendEmail: broadcastForm.sendEmail,
          type: 'BROADCAST',
        }),
      })

      if (response.ok) {
        alert('Broadcast notification sent successfully!')
        setBroadcastForm({
          title: '',
          body: '',
          targetAudience: 'all',
          sendPush: true,
          sendSms: false,
          sendEmail: false,
        })
      } else {
        alert('Failed to send broadcast notification')
      }
    } catch (error) {
      console.error('Error sending broadcast:', error)
      alert('Failed to send broadcast notification')
    } finally {
      setSending(false)
    }
  }

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/notifications/templates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateForm),
      })

      if (response.ok) {
        alert('Template saved successfully!')
        setTemplateForm({
          type: 'BROADCAST',
          titleTemplate: '',
          bodyTemplate: '',
          pushEnabled: true,
          smsEnabled: false,
          emailEnabled: false,
        })
      } else {
        alert('Failed to save template')
      }
    } catch (error) {
      console.error('Error saving template:', error)
      alert('Failed to save template')
    } finally {
      setLoading(false)
    }
  }

  const notificationColumns = [
    { key: 'id', label: 'ID' },
    { key: 'userId', label: 'User ID' },
    { key: 'type', label: 'Type', render: (value: string) => (
      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
        {value}
      </span>
    )},
    { key: 'title', label: 'Title' },
    { key: 'body', label: 'Body', render: (value: string) => (
      <span className="truncate max-w-xs block">{value}</span>
    )},
    { key: 'read', label: 'Status', render: (value: boolean) => (
      <span className={`px-2 py-1 text-xs font-medium rounded ${
        value ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
      }`}>
        {value ? 'Read' : 'Unread'}
      </span>
    )},
    { key: 'createdAt', label: 'Sent At', render: (value: string) => (
      new Date(value).toLocaleString()
    )},
  ]

  const templateColumns = [
    { key: 'type', label: 'Type', render: (value: string) => (
      <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
        {value}
      </span>
    )},
    { key: 'titleTemplate', label: 'Title Template' },
    { key: 'bodyTemplate', label: 'Body Template', render: (value: string) => (
      <span className="truncate max-w-md block text-sm">{value}</span>
    )},
    { key: 'pushEnabled', label: 'Push', render: (value: boolean) => (
      <span className={value ? 'text-green-600' : 'text-gray-400'}>{value ? 'Yes' : 'No'}</span>
    )},
    { key: 'smsEnabled', label: 'SMS', render: (value: boolean) => (
      <span className={value ? 'text-green-600' : 'text-gray-400'}>{value ? 'Yes' : 'No'}</span>
    )},
    { key: 'emailEnabled', label: 'Email', render: (value: boolean) => (
      <span className={value ? 'text-green-600' : 'text-gray-400'}>{value ? 'Yes' : 'No'}</span>
    )},
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Notifications</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Sent"
          value={stats.totalSent.toLocaleString()}
          icon="Notifications"
        />
        <StatsCard
          title="Sent Today"
          value={stats.sentToday.toLocaleString()}
          icon="Today"
          change="+12% from yesterday"
          changeType="positive"
        />
        <StatsCard
          title="Active Devices"
          value={stats.activeDevices.toLocaleString()}
          icon="Devices"
        />
        <StatsCard
          title="Read Rate"
          value={`${stats.readRate}%`}
          icon="Visibility"
          change="+3% from last week"
          changeType="positive"
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('broadcast')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'broadcast'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Send Broadcast
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'history'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Notification History
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'templates'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Templates
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Broadcast Tab */}
          {activeTab === 'broadcast' && (
            <form onSubmit={handleBroadcast} className="max-w-2xl">
              <h2 className="text-lg font-semibold mb-4">Send Broadcast Notification</h2>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={broadcastForm.title}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter notification title"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message Body
                </label>
                <textarea
                  value={broadcastForm.body}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, body: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={4}
                  placeholder="Enter notification message"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Audience
                </label>
                <select
                  value={broadcastForm.targetAudience}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, targetAudience: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="all">All Users & Drivers</option>
                  <option value="users">Users Only</option>
                  <option value="drivers">Drivers Only</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Delivery Channels
                </label>
                <div className="flex gap-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={broadcastForm.sendPush}
                      onChange={(e) => setBroadcastForm({ ...broadcastForm, sendPush: e.target.checked })}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Push Notification</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={broadcastForm.sendSms}
                      onChange={(e) => setBroadcastForm({ ...broadcastForm, sendSms: e.target.checked })}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">SMS</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={broadcastForm.sendEmail}
                      onChange={(e) => setBroadcastForm({ ...broadcastForm, sendEmail: e.target.checked })}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Email</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? 'Sending...' : 'Send Broadcast'}
              </button>
            </form>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Recent Notifications</h2>
              <DataTable
                columns={notificationColumns}
                data={notifications}
              />
            </div>
          )}

          {/* Templates Tab */}
          {activeTab === 'templates' && (
            <div>
              <div className="mb-8">
                <h2 className="text-lg font-semibold mb-4">Manage Templates</h2>
                <form onSubmit={handleSaveTemplate} className="max-w-2xl bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notification Type
                      </label>
                      <select
                        value={templateForm.type}
                        onChange={(e) => setTemplateForm({ ...templateForm, type: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      >
                        {notificationTypes.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title Template
                      </label>
                      <input
                        type="text"
                        value={templateForm.titleTemplate}
                        onChange={(e) => setTemplateForm({ ...templateForm, titleTemplate: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="e.g., Driver Assigned"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Body Template
                    </label>
                    <textarea
                      value={templateForm.bodyTemplate}
                      onChange={(e) => setTemplateForm({ ...templateForm, bodyTemplate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      rows={3}
                      placeholder="Use {placeholder} for dynamic values, e.g., Your driver {driverName} is arriving"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Available placeholders: {'{driverName}'}, {'{vehicleNumber}'}, {'{fare}'}, {'{otp}'}, {'{pickupAddress}'}, {'{dropAddress}'}
                    </p>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Enabled Channels
                    </label>
                    <div className="flex gap-6">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={templateForm.pushEnabled}
                          onChange={(e) => setTemplateForm({ ...templateForm, pushEnabled: e.target.checked })}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Push</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={templateForm.smsEnabled}
                          onChange={(e) => setTemplateForm({ ...templateForm, smsEnabled: e.target.checked })}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">SMS</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={templateForm.emailEnabled}
                          onChange={(e) => setTemplateForm({ ...templateForm, emailEnabled: e.target.checked })}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Email</span>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Template'}
                  </button>
                </form>
              </div>

              <h3 className="text-lg font-semibold mb-4">Existing Templates</h3>
              <DataTable
                columns={templateColumns}
                data={templates}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
