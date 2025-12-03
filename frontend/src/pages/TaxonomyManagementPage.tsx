import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import api from '../lib/axios'
import { Plus, Trash2, Tag } from 'lucide-react'

interface TaxonomyItem {
  id: number
  name: string
  description: string | null
  created_at: string
}

type TaxonomyType = 'domains' | 'technologies' | 'methodologies' | 'categories' | 'tech-stacks'

const TAXONOMY_CONFIG = {
  domains: { label: 'Domains', singular: 'Domain', endpoint: 'domains' },
  technologies: { label: 'Technologies', singular: 'Technology', endpoint: 'technologies' },
  methodologies: { label: 'Methodologies', singular: 'Methodology', endpoint: 'methodologies' },
  categories: { label: 'Categories', singular: 'Category', endpoint: 'categories' },
  'tech-stacks': { label: 'Tech Stacks', singular: 'Tech Stack', endpoint: 'tech-stacks' },
}

export default function TaxonomyManagementPage() {
  const { user: currentUser } = useAuthStore()
  const [activeTab, setActiveTab] = useState<TaxonomyType>('technologies')
  const [items, setItems] = useState<TaxonomyItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', description: '' })

  useEffect(() => {
    if (currentUser?.role !== 'admin') {
      alert('Access denied. Admin only.')
      window.location.href = '/dashboard'
      return
    }
    loadItems()
  }, [currentUser, activeTab])

  const loadItems = async () => {
    setLoading(true)
    try {
      const response = await api.get(`/taxonomy/${TAXONOMY_CONFIG[activeTab].endpoint}`)
      setItems(response.data)
    } catch (error) {
      console.error('Failed to load items:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post(`/taxonomy/${TAXONOMY_CONFIG[activeTab].endpoint}`, formData)
      alert(`${TAXONOMY_CONFIG[activeTab].singular} created successfully!`)
      setShowAddForm(false)
      setFormData({ name: '', description: '' })
      loadItems()
    } catch (error: any) {
      alert(error.response?.data?.detail || `Failed to create ${TAXONOMY_CONFIG[activeTab].singular.toLowerCase()}`)
    }
  }

  const handleDelete = async (itemId: number) => {
    if (!confirm(`Are you sure you want to delete this ${TAXONOMY_CONFIG[activeTab].singular.toLowerCase()}?`)) return

    try {
      await api.delete(`/taxonomy/${TAXONOMY_CONFIG[activeTab].endpoint}/${itemId}`)
      alert(`${TAXONOMY_CONFIG[activeTab].singular} deleted successfully!`)
      loadItems()
    } catch (error: any) {
      alert(error.response?.data?.detail || `Failed to delete ${TAXONOMY_CONFIG[activeTab].singular.toLowerCase()}`)
    }
  }

  if (loading && items.length === 0) {
    return <div className="animate-pulse">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Taxonomy Management</h1>
          <p className="text-gray-600 mt-1">Manage classification terms across the platform</p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Tag className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900">Growing Taxonomy System</h3>
            <p className="text-sm text-blue-700 mt-1">
              Contributors can add custom entries via "Other" option when creating projects/collections. 
              You can review and manage all entries here. Entries with "Added by [username]" in description 
              were contributor-created.
            </p>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex gap-2">
          {(Object.keys(TAXONOMY_CONFIG) as TaxonomyType[]).map((type) => (
            <button
              key={type}
              onClick={() => {
                setActiveTab(type)
                setShowAddForm(false)
              }}
              className={`px-4 py-3 border-b-2 font-medium text-sm transition-colors ${
                activeTab === type
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {TAXONOMY_CONFIG[type].label}
            </button>
          ))}
        </nav>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{TAXONOMY_CONFIG[activeTab].label}</CardTitle>
              <CardDescription>
                Manage {TAXONOMY_CONFIG[activeTab].label.toLowerCase()} available for project classification
              </CardDescription>
            </div>
            <Button onClick={() => setShowAddForm(!showAddForm)}>
              <Plus className="w-4 h-4 mr-2" />
              Add {TAXONOMY_CONFIG[activeTab].singular}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showAddForm && (
            <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={`Enter ${TAXONOMY_CONFIG[activeTab].singular.toLowerCase()} name...`}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Optional description..."
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit">Create</Button>
                <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {loading ? (
            <p>Loading...</p>
          ) : (
            <div className="space-y-2">
              {items.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  No {TAXONOMY_CONFIG[activeTab].label.toLowerCase()} yet
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        className="ml-2"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-6 pt-4 border-t">
            <p className="text-sm text-gray-600">
              Total {TAXONOMY_CONFIG[activeTab].label}: <span className="font-semibold">{items.length}</span>
            </p>
            <p className="text-xs text-gray-500 mt-2">
              💡 Tip: Entries with "Added by [username]" are contributor-created via the "Other" option
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

