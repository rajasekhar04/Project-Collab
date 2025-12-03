import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import api from '../lib/axios'
import { Plus, Trash2, Edit, Save, X } from 'lucide-react'
import { formatDate } from '../lib/utils'

interface Company {
  id: number
  name: string
}

interface User {
  id: number
  email: string
  username: string
  first_name: string | null
  last_name: string | null
  full_name: string | null
  contact_no: string | null
  role: string
  company_id: number | null
  company: Company | null
  is_active: boolean
  created_at: string
}

export default function UsersManagementPage() {
  const { user: currentUser } = useAuthStore()
  const [users, setUsers] = useState<User[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    first_name: '',
    last_name: '',
    contact_no: '',
    role: 'viewer',
    company_id: '',
  })

  useEffect(() => {
    if (currentUser?.role !== 'admin') {
      alert('Access denied. Admin only.')
      window.location.href = '/dashboard'
      return
    }
    loadData()
  }, [currentUser])

  const loadData = async () => {
    try {
      const [usersRes, companiesRes] = await Promise.all([
        api.get('/users/'),
        api.get('/companies/'),
      ])
      setUsers(usersRes.data)
      setCompanies(companiesRes.data)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        ...formData,
        company_id: formData.company_id ? parseInt(formData.company_id) : null,
      }
      await api.post('/users/', payload)
      alert('User created successfully!')
      setShowAddForm(false)
      setFormData({
        email: '',
        username: '',
        password: '',
        first_name: '',
        last_name: '',
        contact_no: '',
        role: 'viewer',
        company_id: '',
      })
      loadData()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to create user')
    }
  }

  const handleDelete = async (userId: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return

    try {
      await api.delete(`/users/${userId}`)
      alert('User deleted successfully!')
      loadData()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to delete user')
    }
  }

  const handleUpdate = async (userId: number) => {
    const user = users.find((u) => u.id === userId)
    if (!user) return

    try {
      await api.put(`/users/${userId}`, {
        first_name: user.first_name,
        last_name: user.last_name,
        contact_no: user.contact_no,
        role: user.role,
        company_id: user.company_id,
        is_active: user.is_active,
      })
      alert('User updated successfully!')
      setEditingId(null)
      loadData()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to update user')
    }
  }

  const updateUserField = (userId: number, field: string, value: any) => {
    setUsers(
      users.map((u) =>
        u.id === userId ? { ...u, [field]: value } : u
      )
    )
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin':
        return 'destructive'
      case 'contributor':
        return 'default'
      default:
        return 'secondary'
    }
  }

  if (loading) {
    return <div className="animate-pulse">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">Manage users and their roles</p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New User</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">First Name</label>
                  <Input
                    value={formData.first_name}
                    onChange={(e) =>
                      setFormData({ ...formData, first_name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Last Name</label>
                  <Input
                    value={formData.last_name}
                    onChange={(e) =>
                      setFormData({ ...formData, last_name: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email *</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Username *</label>
                  <Input
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Contact Number</label>
                  <Input
                    value={formData.contact_no}
                    onChange={(e) =>
                      setFormData({ ...formData, contact_no: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Password *</label>
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Role *</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    required
                  >
                    <option value="viewer">Viewer</option>
                    <option value="contributor">Contributor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Company</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.company_id}
                    onChange={(e) =>
                      setFormData({ ...formData, company_id: e.target.value })
                    }
                  >
                    <option value="">Select company...</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="submit">Create User</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Users ({users.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    First Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact No
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">
                      {editingId === user.id ? (
                        <Input
                          value={user.first_name || ''}
                          onChange={(e) =>
                            updateUserField(user.id, 'first_name', e.target.value)
                          }
                          className="h-8"
                        />
                      ) : (
                        user.first_name || '-'
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {editingId === user.id ? (
                        <Input
                          value={user.last_name || ''}
                          onChange={(e) =>
                            updateUserField(user.id, 'last_name', e.target.value)
                          }
                          className="h-8"
                        />
                      ) : (
                        user.last_name || '-'
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {user.email}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {editingId === user.id ? (
                        <Input
                          value={user.contact_no || ''}
                          onChange={(e) =>
                            updateUserField(user.id, 'contact_no', e.target.value)
                          }
                          className="h-8"
                        />
                      ) : (
                        user.contact_no || '-'
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {editingId === user.id ? (
                        <select
                          className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                          value={user.role}
                          onChange={(e) =>
                            updateUserField(user.id, 'role', e.target.value)
                          }
                        >
                          <option value="viewer">Viewer</option>
                          <option value="contributor">Contributor</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <Badge variant={getRoleBadgeVariant(user.role)}>
                          {user.role}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {user.company?.name || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <Badge variant={user.is_active ? 'default' : 'secondary'}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(user.created_at)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        {editingId === user.id ? (
                          <>
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleUpdate(user.id)}
                            >
                              <Save className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingId(null)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingId(user.id)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(user.id)}
                              disabled={user.id === currentUser?.id}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

