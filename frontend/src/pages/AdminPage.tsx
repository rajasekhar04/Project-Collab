import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import api from '../lib/axios'
import { User, Company, TaxonomyItem } from '../types'
import { Users, Building, Tag, Plus, Trash2, ArrowRight } from 'lucide-react'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'users' | 'companies' | 'taxonomy'>('users')
  const [users, setUsers] = useState<User[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [domains, setDomains] = useState<TaxonomyItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [activeTab])

  const loadData = async () => {
    setLoading(true)
    try {
      if (activeTab === 'users') {
        const response = await api.get('/users/')
        setUsers(response.data)
      } else if (activeTab === 'companies') {
        const response = await api.get('/companies/')
        setCompanies(response.data)
      } else if (activeTab === 'taxonomy') {
        const response = await api.get('/taxonomy/domains')
        setDomains(response.data)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const createCompany = async () => {
    const name = prompt('Enter company name:')
    if (!name) return

    const description = prompt('Enter company description (optional):')

    try {
      await api.post('/companies/', { name, description })
      loadData()
      alert('Company created successfully!')
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to create company')
    }
  }

  const createTaxonomyItem = async () => {
    const name = prompt('Enter domain name:')
    if (!name) return

    const description = prompt('Enter description (optional):')

    try {
      await api.post('/taxonomy/domains', { name, description })
      loadData()
      alert('Domain created successfully!')
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to create domain')
    }
  }

  const tabs = [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'companies', label: 'Companies', icon: Building },
    { id: 'taxonomy', label: 'Taxonomy', icon: Tag },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Manage users, companies, and taxonomy</p>
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex gap-4">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {activeTab === 'users' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>User Management</CardTitle>
                <CardDescription>View and manage all users in the system</CardDescription>
              </div>
              <Link to="/admin/users">
                <Button>
                  <Users className="w-4 h-4 mr-2" />
                  Manage Users
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Users className="w-8 h-8 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Full User Management</h3>
                  <p className="text-sm text-blue-700 mb-4">
                    Access the comprehensive user management interface to:
                  </p>
                  <ul className="text-sm text-blue-700 space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>Add new users with complete details (first name, last name, email, contact, role, company)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>Edit existing user information inline</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>Delete users (with confirmation)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>View users in columnar table format with sortable columns</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>Assign roles and companies</span>
                    </li>
                  </ul>
                  <Link to="/admin/users">
                    <Button className="mt-4">
                      Go to User Management <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="mt-4">
                <p>Loading user summary...</p>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-primary">{users.length}</p>
                      <p className="text-sm text-gray-600 mt-1">Total Users</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-green-600">
                        {users.filter((u) => u.role === 'contributor').length}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">Contributors</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-red-600">
                        {users.filter((u) => u.role === 'admin').length}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">Admins</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'companies' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Companies</CardTitle>
                <CardDescription>Manage organizational entities</CardDescription>
              </div>
              <Button onClick={createCompany}>
                <Plus className="w-4 h-4 mr-2" />
                Add Company
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading...</p>
            ) : (
              <div className="space-y-3">
                {companies.map((company) => (
                  <div
                    key={company.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{company.name}</p>
                      <p className="text-sm text-gray-600">
                        {company.description || 'No description'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'taxonomy' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Taxonomy Management</CardTitle>
                <CardDescription>Manage all classification terms</CardDescription>
              </div>
              <Link to="/admin/taxonomy">
                <Button>
                  <Tag className="w-4 h-4 mr-2" />
                  Manage Taxonomy
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <Tag className="w-8 h-8 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Full Taxonomy Control</h3>
                  <p className="text-sm text-blue-700 mb-4">
                    Manage all taxonomy categories in one place:
                  </p>
                  <ul className="text-sm text-blue-700 space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>Add/Delete Domains, Technologies, Methodologies</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>Add/Delete Categories and Tech Stacks</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>Review contributor-created custom entries</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold">✓</span>
                      <span>See who added custom taxonomy items</span>
                    </li>
                  </ul>
                  <Link to="/admin/taxonomy">
                    <Button className="mt-4">
                      Open Taxonomy Management <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="mt-4">
                <p>Loading taxonomy summary...</p>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-5 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">{domains.length}</p>
                      <p className="text-xs text-gray-600 mt-1">Domains</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">?</p>
                      <p className="text-xs text-gray-600 mt-1">Technologies</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">?</p>
                      <p className="text-xs text-gray-600 mt-1">Methodologies</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">?</p>
                      <p className="text-xs text-gray-600 mt-1">Categories</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">?</p>
                      <p className="text-xs text-gray-600 mt-1">Tech Stacks</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

