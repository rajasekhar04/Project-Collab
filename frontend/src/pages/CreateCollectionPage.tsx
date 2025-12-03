import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import api from '../lib/axios'
import { TaxonomyItem } from '../types'
import { ArrowLeft, Folder } from 'lucide-react'
import TaxonomySelector from '../components/TaxonomySelector'
import MultiTaxonomySelector from '../components/MultiTaxonomySelector'

export default function CreateCollectionPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    is_public: false,
    technology_id: '',
    methodology_id: '',
    domain_ids: [] as number[],
    category_ids: [] as number[],
    tech_stack_ids: [] as number[],
    custom_technology: '',
    custom_methodology: '',
    custom_domains: [] as string[],
  })

  const [taxonomy, setTaxonomy] = useState({
    domains: [] as TaxonomyItem[],
    technologies: [] as TaxonomyItem[],
    methodologies: [] as TaxonomyItem[],
    categories: [] as TaxonomyItem[],
    tech_stacks: [] as TaxonomyItem[],
  })

  useEffect(() => {
    loadTaxonomy()
  }, [])

  const loadTaxonomy = async () => {
    try {
      const [domains, technologies, methodologies, categories, tech_stacks] = await Promise.all([
        api.get('/taxonomy/domains'),
        api.get('/taxonomy/technologies'),
        api.get('/taxonomy/methodologies'),
        api.get('/taxonomy/categories'),
        api.get('/taxonomy/tech-stacks'),
      ])

      setTaxonomy({
        domains: domains.data,
        technologies: technologies.data,
        methodologies: methodologies.data,
        categories: categories.data,
        tech_stacks: tech_stacks.data,
      })
    } catch (error) {
      console.error('Failed to load taxonomy:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        ...formData,
        technology_id: formData.technology_id ? parseInt(formData.technology_id) : null,
        methodology_id: formData.methodology_id ? parseInt(formData.methodology_id) : null,
        custom_technology: formData.custom_technology || null,
        custom_methodology: formData.custom_methodology || null,
        custom_domains: formData.custom_domains.length > 0 ? formData.custom_domains : [],
      }

      const response = await api.post('/document-library/', payload)
      alert('Collection created successfully!')
      navigate(`/document-library/${response.data.id}`)
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to create collection')
    } finally {
      setLoading(false)
    }
  }

  const toggleSelection = (array: number[], value: number) => {
    if (array.includes(value)) {
      return array.filter((v) => v !== value)
    } else {
      return [...array, value]
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/document-library">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create Document Collection</h1>
          <p className="text-gray-600 mt-1">Organize and manage documents without Git</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Collection Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Collection Name *</label>
              <Input
                placeholder="Architecture & Design Documents"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Describe what documents this collection will contain..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.is_public}
                  onChange={(e) => setFormData({ ...formData, is_public: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm">Public Collection</span>
              </label>
            </div>

            <div className="border-t pt-6 space-y-6">
              <h3 className="font-semibold">Taxonomy Classification</h3>

              <MultiTaxonomySelector
                label="Domains"
                selectedIds={formData.domain_ids}
                onChange={(ids) => setFormData({ ...formData, domain_ids: ids })}
                customValues={formData.custom_domains}
                onCustomChange={(vals) => setFormData({ ...formData, custom_domains: vals })}
                options={taxonomy.domains}
                allowCustom={true}
              />

              <TaxonomySelector
                label="Technology"
                value={formData.technology_id}
                onChange={(val) => setFormData({ ...formData, technology_id: val.toString(), custom_technology: '' })}
                onCustomChange={(val) => setFormData({ ...formData, custom_technology: val, technology_id: '' })}
                options={taxonomy.technologies}
                placeholder="Select technology..."
                allowCustom={true}
              />

              <TaxonomySelector
                label="Methodology"
                value={formData.methodology_id}
                onChange={(val) => setFormData({ ...formData, methodology_id: val.toString(), custom_methodology: '' })}
                onCustomChange={(val) => setFormData({ ...formData, custom_methodology: val, methodology_id: '' })}
                options={taxonomy.methodologies}
                placeholder="Select methodology..."
                allowCustom={true}
              />

              <div className="space-y-2">
                <label className="text-sm font-medium">Categories (select multiple)</label>
                <div className="grid grid-cols-2 gap-2">
                  {taxonomy.categories.map((category) => (
                    <label key={category.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.category_ids.includes(category.id)}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            category_ids: toggleSelection(formData.category_ids, category.id),
                          })
                        }
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm">{category.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Tech Stack (select multiple)</label>
                <div className="grid grid-cols-3 gap-2">
                  {taxonomy.tech_stacks.map((stack) => (
                    <label key={stack.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.tech_stack_ids.includes(stack.id)}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            tech_stack_ids: toggleSelection(formData.tech_stack_ids, stack.id),
                          })
                        }
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm">{stack.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Collection'}
              </Button>
              <Link to="/document-library">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}

