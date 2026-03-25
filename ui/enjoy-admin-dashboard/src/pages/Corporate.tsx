import { useState } from 'react'

interface CorporateAccount {
  id: number
  companyName: string
  gstin: string | null
  billingEmail: string
  contactPerson: string
  contactPhone: string
  creditLimit: number
  usedCredit: number
  availableCredit: number
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'CLOSED'
  employeeCount: number
  activeEmployeeCount: number
  createdAt: string
}

interface CorporateEmployee {
  id: number
  corporateId: number
  userId: number
  employeeId: string
  name: string
  email: string
  department: string
  monthlyRideLimit: number
  usedRideLimit: number
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
}

interface CorporateInvoice {
  id: number
  invoiceNumber: string
  corporateId: number
  billingMonth: string
  totalRides: number
  totalAmount: number
  taxAmount: number
  netAmount: number
  status: 'DRAFT' | 'GENERATED' | 'SENT' | 'PAID' | 'OVERDUE'
  dueDate: string
  paidAt: string | null
}

interface CorporatePolicy {
  id: number
  corporateId: number
  maxFarePerRide: number
  maxFarePerDay: number
  maxFarePerMonth: number
  allowedVehicleTypes: string[]
  allowedStartTime: string
  allowedEndTime: string
  allowedDays: string[]
  requireApproval: boolean
  approvalThreshold: number
  requirePurpose: boolean
  maxRidesPerDay: number
}

// Mock data
const mockCorporates: CorporateAccount[] = [
  {
    id: 1,
    companyName: 'Acme Corporation',
    gstin: '22AAAAA0000A1Z5',
    billingEmail: 'billing@acme.com',
    contactPerson: 'John Smith',
    contactPhone: '+91 98765 43210',
    creditLimit: 500000,
    usedCredit: 125000,
    availableCredit: 375000,
    status: 'ACTIVE',
    employeeCount: 45,
    activeEmployeeCount: 42,
    createdAt: '2024-06-15T10:30:00',
  },
  {
    id: 2,
    companyName: 'TechStart Solutions',
    gstin: '29BBBBB0000B2Y4',
    billingEmail: 'accounts@techstart.in',
    contactPerson: 'Priya Sharma',
    contactPhone: '+91 87654 32109',
    creditLimit: 200000,
    usedCredit: 45000,
    availableCredit: 155000,
    status: 'ACTIVE',
    employeeCount: 22,
    activeEmployeeCount: 20,
    createdAt: '2024-08-20T14:00:00',
  },
  {
    id: 3,
    companyName: 'Global Enterprises',
    gstin: null,
    billingEmail: 'finance@global.com',
    contactPerson: 'Rajesh Kumar',
    contactPhone: '+91 76543 21098',
    creditLimit: 100000,
    usedCredit: 0,
    availableCredit: 100000,
    status: 'PENDING',
    employeeCount: 0,
    activeEmployeeCount: 0,
    createdAt: '2025-01-02T09:15:00',
  },
]

const mockEmployees: CorporateEmployee[] = [
  { id: 1, corporateId: 1, userId: 101, employeeId: 'EMP001', name: 'Alice Johnson', email: 'alice@acme.com', department: 'Engineering', monthlyRideLimit: 15000, usedRideLimit: 4500, status: 'ACTIVE' },
  { id: 2, corporateId: 1, userId: 102, employeeId: 'EMP002', name: 'Bob Williams', email: 'bob@acme.com', department: 'Sales', monthlyRideLimit: 20000, usedRideLimit: 12000, status: 'ACTIVE' },
  { id: 3, corporateId: 1, userId: 103, employeeId: 'EMP003', name: 'Carol Davis', email: 'carol@acme.com', department: 'Marketing', monthlyRideLimit: 10000, usedRideLimit: 8500, status: 'ACTIVE' },
]

const mockInvoices: CorporateInvoice[] = [
  { id: 1, invoiceNumber: 'INV-1-202412-1234', corporateId: 1, billingMonth: '2024-12', totalRides: 156, totalAmount: 45600, taxAmount: 8208, netAmount: 53808, status: 'SENT', dueDate: '2025-01-15T00:00:00', paidAt: null },
  { id: 2, invoiceNumber: 'INV-1-202411-5678', corporateId: 1, billingMonth: '2024-11', totalRides: 142, totalAmount: 41250, taxAmount: 7425, netAmount: 48675, status: 'PAID', dueDate: '2024-12-15T00:00:00', paidAt: '2024-12-10T11:30:00' },
  { id: 3, invoiceNumber: 'INV-2-202412-9012', corporateId: 2, billingMonth: '2024-12', totalRides: 78, totalAmount: 22400, taxAmount: 4032, netAmount: 26432, status: 'GENERATED', dueDate: '2025-01-15T00:00:00', paidAt: null },
]

export default function Corporate() {
  const [activeTab, setActiveTab] = useState<'accounts' | 'employees' | 'invoices' | 'policies'>('accounts')
  const [corporates, setCorporates] = useState<CorporateAccount[]>(mockCorporates)
  const [employees, setEmployees] = useState<CorporateEmployee[]>(mockEmployees)
  const [invoices] = useState<CorporateInvoice[]>(mockInvoices)
  const [selectedCorporate, setSelectedCorporate] = useState<CorporateAccount | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEmployeeModal, setShowEmployeeModal] = useState(false)
  const [showPolicyModal, setShowPolicyModal] = useState(false)

  // Form states
  const [newCorporate, setNewCorporate] = useState({
    companyName: '',
    gstin: '',
    billingEmail: '',
    contactPerson: '',
    contactPhone: '',
    creditLimit: 0,
  })

  const [newEmployee, setNewEmployee] = useState({
    userId: '',
    employeeId: '',
    name: '',
    email: '',
    department: '',
    monthlyRideLimit: 10000,
  })

  const [policy, setPolicy] = useState<CorporatePolicy>({
    id: 0,
    corporateId: 0,
    maxFarePerRide: 5000,
    maxFarePerDay: 10000,
    maxFarePerMonth: 50000,
    allowedVehicleTypes: ['MINI', 'SEDAN', 'SUV'],
    allowedStartTime: '06:00',
    allowedEndTime: '23:00',
    allowedDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
    requireApproval: false,
    approvalThreshold: 2000,
    requirePurpose: true,
    maxRidesPerDay: 4,
  })

  const handleAddCorporate = () => {
    const newAccount: CorporateAccount = {
      id: corporates.length + 1,
      ...newCorporate,
      gstin: newCorporate.gstin || null,
      usedCredit: 0,
      availableCredit: newCorporate.creditLimit,
      status: 'PENDING',
      employeeCount: 0,
      activeEmployeeCount: 0,
      createdAt: new Date().toISOString(),
    }
    setCorporates([...corporates, newAccount])
    setShowAddModal(false)
    setNewCorporate({
      companyName: '',
      gstin: '',
      billingEmail: '',
      contactPerson: '',
      contactPhone: '',
      creditLimit: 0,
    })
  }

  const handleApproveCorporate = (id: number) => {
    setCorporates(corporates.map(c =>
      c.id === id ? { ...c, status: 'ACTIVE' as const } : c
    ))
  }

  const handleSuspendCorporate = (id: number) => {
    setCorporates(corporates.map(c =>
      c.id === id ? { ...c, status: 'SUSPENDED' as const } : c
    ))
  }

  const handleAddEmployee = () => {
    if (!selectedCorporate) return
    const newEmp: CorporateEmployee = {
      id: employees.length + 1,
      corporateId: selectedCorporate.id,
      userId: parseInt(newEmployee.userId),
      employeeId: newEmployee.employeeId,
      name: newEmployee.name,
      email: newEmployee.email,
      department: newEmployee.department,
      monthlyRideLimit: newEmployee.monthlyRideLimit,
      usedRideLimit: 0,
      status: 'ACTIVE',
    }
    setEmployees([...employees, newEmp])
    setShowEmployeeModal(false)
    setNewEmployee({
      userId: '',
      employeeId: '',
      name: '',
      email: '',
      department: '',
      monthlyRideLimit: 10000,
    })
  }

  const handleSavePolicy = () => {
    // In real app, this would call the API
    console.log('Saving policy:', policy)
    setShowPolicyModal(false)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
      case 'PAID':
        return 'bg-green-100 text-green-800'
      case 'PENDING':
      case 'GENERATED':
        return 'bg-yellow-100 text-yellow-800'
      case 'SUSPENDED':
      case 'OVERDUE':
        return 'bg-red-100 text-red-800'
      case 'SENT':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Stats
  const totalCorporates = corporates.length
  const activeCorporates = corporates.filter(c => c.status === 'ACTIVE').length
  const totalEmployees = employees.length
  const pendingInvoices = invoices.filter(i => i.status === 'SENT' || i.status === 'GENERATED').length

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Corporate Accounts</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2"
        >
          <span>+</span>
          Add Corporate
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Corporates</p>
              <p className="text-2xl font-bold text-gray-900">{totalCorporates}</p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
              <span className="text-indigo-600 text-xl">Building</span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Accounts</p>
              <p className="text-2xl font-bold text-green-600">{activeCorporates}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-600 text-xl">Check</span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Employees</p>
              <p className="text-2xl font-bold text-gray-900">{totalEmployees}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-xl">Users</span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Invoices</p>
              <p className="text-2xl font-bold text-yellow-600">{pendingInvoices}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <span className="text-yellow-600 text-xl">Invoice</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b">
          <nav className="flex -mb-px">
            {[
              { id: 'accounts', label: 'Accounts' },
              { id: 'employees', label: 'Employees' },
              { id: 'invoices', label: 'Invoices' },
              { id: 'policies', label: 'Policies' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Accounts Tab */}
        {activeTab === 'accounts' && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">GSTIN</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Credit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employees</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {corporates.map((corporate) => (
                  <tr key={corporate.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{corporate.companyName}</div>
                      <div className="text-sm text-gray-500">{corporate.billingEmail}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {corporate.gstin || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{corporate.contactPerson}</div>
                      <div className="text-sm text-gray-500">{corporate.contactPhone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatCurrency(corporate.availableCredit)}</div>
                      <div className="text-xs text-gray-500">of {formatCurrency(corporate.creditLimit)}</div>
                      <div className="w-24 h-2 bg-gray-200 rounded-full mt-1">
                        <div
                          className="h-2 bg-primary-500 rounded-full"
                          style={{ width: `${(corporate.usedCredit / corporate.creditLimit) * 100}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{corporate.activeEmployeeCount} active</div>
                      <div className="text-xs text-gray-500">{corporate.employeeCount} total</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(corporate.status)}`}>
                        {corporate.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedCorporate(corporate)
                            setActiveTab('employees')
                          }}
                          className="text-primary-600 hover:text-primary-800"
                        >
                          View
                        </button>
                        {corporate.status === 'PENDING' && (
                          <button
                            onClick={() => handleApproveCorporate(corporate.id)}
                            className="text-green-600 hover:text-green-800"
                          >
                            Approve
                          </button>
                        )}
                        {corporate.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleSuspendCorporate(corporate.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Suspend
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedCorporate(corporate)
                            setShowPolicyModal(true)
                          }}
                          className="text-gray-600 hover:text-gray-800"
                        >
                          Policy
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Employees Tab */}
        {activeTab === 'employees' && (
          <div>
            <div className="p-4 border-b flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <select
                  className="border rounded-lg px-3 py-2 text-sm"
                  value={selectedCorporate?.id || ''}
                  onChange={(e) => {
                    const corp = corporates.find(c => c.id === parseInt(e.target.value))
                    setSelectedCorporate(corp || null)
                  }}
                >
                  <option value="">All Companies</option>
                  {corporates.map((corp) => (
                    <option key={corp.id} value={corp.id}>{corp.companyName}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setShowEmployeeModal(true)}
                disabled={!selectedCorporate}
                className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                + Add Employee
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monthly Limit</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {employees
                    .filter(e => !selectedCorporate || e.corporateId === selectedCorporate.id)
                    .map((employee) => (
                      <tr key={employee.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900">{employee.name}</div>
                          <div className="text-sm text-gray-500">{employee.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {employee.employeeId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {employee.department}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatCurrency(employee.monthlyRideLimit - employee.usedRideLimit)} left
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatCurrency(employee.usedRideLimit)} used of {formatCurrency(employee.monthlyRideLimit)}
                          </div>
                          <div className="w-24 h-2 bg-gray-200 rounded-full mt-1">
                            <div
                              className={`h-2 rounded-full ${
                                (employee.usedRideLimit / employee.monthlyRideLimit) > 0.9
                                  ? 'bg-red-500'
                                  : 'bg-green-500'
                              }`}
                              style={{ width: `${(employee.usedRideLimit / employee.monthlyRideLimit) * 100}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(employee.status)}`}>
                            {employee.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button className="text-primary-600 hover:text-primary-800 mr-3">Edit</button>
                          <button className="text-red-600 hover:text-red-800">Remove</button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Invoices Tab */}
        {activeTab === 'invoices' && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rides</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {invoices.map((invoice) => {
                  const corporate = corporates.find(c => c.id === invoice.corporateId)
                  return (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{invoice.invoiceNumber}</div>
                        <div className="text-sm text-gray-500">Due: {formatDate(invoice.dueDate)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {corporate?.companyName || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {invoice.billingMonth}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {invoice.totalRides}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{formatCurrency(invoice.netAmount)}</div>
                        <div className="text-xs text-gray-500">
                          {formatCurrency(invoice.totalAmount)} + {formatCurrency(invoice.taxAmount)} tax
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button className="text-primary-600 hover:text-primary-800 mr-3">View</button>
                        {invoice.status === 'GENERATED' && (
                          <button className="text-blue-600 hover:text-blue-800 mr-3">Send</button>
                        )}
                        {(invoice.status === 'SENT' || invoice.status === 'OVERDUE') && (
                          <button className="text-green-600 hover:text-green-800">Mark Paid</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Policies Tab */}
        {activeTab === 'policies' && (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {corporates.filter(c => c.status === 'ACTIVE').map((corporate) => (
                <div key={corporate.id} className="border rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">{corporate.companyName}</h3>
                    <button
                      onClick={() => {
                        setSelectedCorporate(corporate)
                        setShowPolicyModal(true)
                      }}
                      className="text-primary-600 hover:text-primary-800 text-sm"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Max fare/ride</span>
                      <span className="font-medium">{formatCurrency(5000)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Max rides/day</span>
                      <span className="font-medium">4</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Allowed hours</span>
                      <span className="font-medium">6:00 - 23:00</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Vehicle types</span>
                      <span className="font-medium">Mini, Sedan, SUV</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Approval required</span>
                      <span className="font-medium">Above {formatCurrency(2000)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Corporate Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">Add New Corporate Account</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2"
                  value={newCorporate.companyName}
                  onChange={(e) => setNewCorporate({ ...newCorporate, companyName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">GSTIN</label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2"
                  value={newCorporate.gstin}
                  onChange={(e) => setNewCorporate({ ...newCorporate, gstin: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Billing Email *</label>
                <input
                  type="email"
                  className="w-full border rounded-lg px-3 py-2"
                  value={newCorporate.billingEmail}
                  onChange={(e) => setNewCorporate({ ...newCorporate, billingEmail: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person *</label>
                  <input
                    type="text"
                    className="w-full border rounded-lg px-3 py-2"
                    value={newCorporate.contactPerson}
                    onChange={(e) => setNewCorporate({ ...newCorporate, contactPerson: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone *</label>
                  <input
                    type="tel"
                    className="w-full border rounded-lg px-3 py-2"
                    value={newCorporate.contactPhone}
                    onChange={(e) => setNewCorporate({ ...newCorporate, contactPhone: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Credit Limit (INR)</label>
                <input
                  type="number"
                  className="w-full border rounded-lg px-3 py-2"
                  value={newCorporate.creditLimit}
                  onChange={(e) => setNewCorporate({ ...newCorporate, creditLimit: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div className="p-6 border-t flex justify-end space-x-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCorporate}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Add Corporate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showEmployeeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">Add Employee to {selectedCorporate?.companyName}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">User ID *</label>
                  <input
                    type="text"
                    className="w-full border rounded-lg px-3 py-2"
                    value={newEmployee.userId}
                    onChange={(e) => setNewEmployee({ ...newEmployee, userId: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID *</label>
                  <input
                    type="text"
                    className="w-full border rounded-lg px-3 py-2"
                    value={newEmployee.employeeId}
                    onChange={(e) => setNewEmployee({ ...newEmployee, employeeId: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2"
                  value={newEmployee.name}
                  onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  className="w-full border rounded-lg px-3 py-2"
                  value={newEmployee.email}
                  onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2"
                  value={newEmployee.department}
                  onChange={(e) => setNewEmployee({ ...newEmployee, department: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Ride Limit (INR)</label>
                <input
                  type="number"
                  className="w-full border rounded-lg px-3 py-2"
                  value={newEmployee.monthlyRideLimit}
                  onChange={(e) => setNewEmployee({ ...newEmployee, monthlyRideLimit: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div className="p-6 border-t flex justify-end space-x-3">
              <button
                onClick={() => setShowEmployeeModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddEmployee}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Add Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Policy Modal */}
      {showPolicyModal && selectedCorporate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">Ride Policy - {selectedCorporate.companyName}</h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Fare/Ride</label>
                  <input
                    type="number"
                    className="w-full border rounded-lg px-3 py-2"
                    value={policy.maxFarePerRide}
                    onChange={(e) => setPolicy({ ...policy, maxFarePerRide: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Fare/Day</label>
                  <input
                    type="number"
                    className="w-full border rounded-lg px-3 py-2"
                    value={policy.maxFarePerDay}
                    onChange={(e) => setPolicy({ ...policy, maxFarePerDay: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Fare/Month</label>
                  <input
                    type="number"
                    className="w-full border rounded-lg px-3 py-2"
                    value={policy.maxFarePerMonth}
                    onChange={(e) => setPolicy({ ...policy, maxFarePerMonth: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Allowed Vehicle Types</label>
                <div className="flex flex-wrap gap-2">
                  {['MINI', 'SEDAN', 'SUV', 'PREMIUM', 'AUTO', 'BIKE'].map((type) => (
                    <label key={type} className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-2"
                        checked={policy.allowedVehicleTypes.includes(type)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setPolicy({ ...policy, allowedVehicleTypes: [...policy.allowedVehicleTypes, type] })
                          } else {
                            setPolicy({ ...policy, allowedVehicleTypes: policy.allowedVehicleTypes.filter(t => t !== type) })
                          }
                        }}
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    className="w-full border rounded-lg px-3 py-2"
                    value={policy.allowedStartTime}
                    onChange={(e) => setPolicy({ ...policy, allowedStartTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="time"
                    className="w-full border rounded-lg px-3 py-2"
                    value={policy.allowedEndTime}
                    onChange={(e) => setPolicy({ ...policy, allowedEndTime: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Allowed Days</label>
                <div className="flex flex-wrap gap-2">
                  {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day) => (
                    <label key={day} className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-2"
                        checked={policy.allowedDays.includes(day)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setPolicy({ ...policy, allowedDays: [...policy.allowedDays, day] })
                          } else {
                            setPolicy({ ...policy, allowedDays: policy.allowedDays.filter(d => d !== day) })
                          }
                        }}
                      />
                      {day}
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Rides/Day</label>
                  <input
                    type="number"
                    className="w-full border rounded-lg px-3 py-2"
                    value={policy.maxRidesPerDay}
                    onChange={(e) => setPolicy({ ...policy, maxRidesPerDay: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Approval Threshold</label>
                  <input
                    type="number"
                    className="w-full border rounded-lg px-3 py-2"
                    value={policy.approvalThreshold}
                    onChange={(e) => setPolicy({ ...policy, approvalThreshold: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={policy.requireApproval}
                    onChange={(e) => setPolicy({ ...policy, requireApproval: e.target.checked })}
                  />
                  <span className="text-sm">Require approval for rides above threshold</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={policy.requirePurpose}
                    onChange={(e) => setPolicy({ ...policy, requirePurpose: e.target.checked })}
                  />
                  <span className="text-sm">Require purpose/reason for all rides</span>
                </label>
              </div>
            </div>
            <div className="p-6 border-t flex justify-end space-x-3">
              <button
                onClick={() => setShowPolicyModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePolicy}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Save Policy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
