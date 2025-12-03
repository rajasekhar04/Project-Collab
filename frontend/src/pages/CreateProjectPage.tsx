import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import api from '../lib/axios'
import { TaxonomyItem } from '../types'
import { ArrowLeft, GitBranch } from 'lucide-react'
import TaxonomySelector from '../components/TaxonomySelector'
import MultiTaxonomySelector from '../components/MultiTaxonomySelector'

export default function CreateProjectPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [uploadingDocs, setUploadingDocs] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    git_url: '',
    is_private: false,
    is_public: false,
    git_token: '',
    technology_id: '',
    methodology_id: '',
    domain_ids: [] as number[],
    category_ids: [] as number[],
    tech_stack_ids: [] as number[],
    custom_technology: '',
    custom_methodology: '',
    custom_domains: [] as string[],
    custom_categories: [] as string[],
    custom_tech_stacks: [] as string[],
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

      const response = await api.post('/projects/', payload)
      const projectId = response.data.id

      // Upload documents if any files are selected
      if (selectedFiles && selectedFiles.length > 0) {
        setUploadingDocs(true)
        let successCount = 0
        let failCount = 0

        for (let i = 0; i < selectedFiles.length; i++) {
          const file = selectedFiles[i]
          const docFormData = new FormData()
          docFormData.append('file', file)

          try {
            await api.post(`/documents/${projectId}`, docFormData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            })
            successCount++
          } catch (error) {
            console.error(`Failed to upload ${file.name}:`, error)
            failCount++
          }
        }

        setUploadingDocs(false)
        
        if (successCount > 0) {
          alert(`Project created! ${successCount} document(s) uploaded successfully.${failCount > 0 ? ` ${failCount} failed.` : ''} Analysis started in background.`)
        }
      } else {
        alert('Project created successfully! Analysis started in background.')
      }

      navigate(`/projects/${projectId}`)
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to create project')
    } finally {
      setLoading(false)
      setUploadingDocs(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(e.target.files)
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
        <Link to="/projects">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create New Project</h1>
          <p className="text-gray-600 mt-1">Add a Git repository to the platform</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Project Name *</label>
              <Input
                placeholder="My Awesome Project"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Describe your project..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <GitBranch className="w-4 h-4" />
                Git Repository URL *
              </label>
              <Input
                placeholder="https://github.com/username/repo.git"
                value={formData.git_url}
                onChange={(e) => setFormData({ ...formData, git_url: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Personal Access Token (for private repos)
              </label>
              <Input
                type="password"
                placeholder="ghp_xxxxxxxxxxxx"
                value={formData.git_token}
                onChange={(e) => setFormData({ ...formData, git_token: e.target.value })}
              />
              <p className="text-xs text-gray-500">
                Required only for private repositories
              </p>
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.is_private}
                  onChange={(e) => setFormData({ ...formData, is_private: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm">Private Repository</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.is_public}
                  onChange={(e) => setFormData({ ...formData, is_public: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm">Public Project</span>
              </label>
            </div>

            <div className="border-t pt-6 space-y-6">
              <h3 className="font-semibold">Taxonomy</h3>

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

              <MultiTaxonomySelector
                label="Categories"
                selectedIds={formData.category_ids}
                onChange={(ids) => setFormData({ ...formData, category_ids: ids })}
                customValues={formData.custom_categories}
                onCustomChange={(vals) => setFormData({ ...formData, custom_categories: vals })}
                options={taxonomy.categories}
                allowCustom={true}
              />

              <MultiTaxonomySelector
                label="Tech Stacks"
                selectedIds={formData.tech_stack_ids}
                onChange={(ids) => setFormData({ ...formData, tech_stack_ids: ids })}
                customValues={formData.custom_tech_stacks}
                onCustomChange={(vals) => setFormData({ ...formData, custom_tech_stacks: vals })}
                options={taxonomy.tech_stacks}
                allowCustom={true}
              />
            </div>

            <div className="border-t pt-6 space-y-2">
              <h3 className="font-semibold">Project Documents (Optional)</h3>
              <p className="text-sm text-gray-600">Upload initial documentation files with your project</p>
              <div className="space-y-2">
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100
                    cursor-pointer"
                  accept=".pdf,.doc,.docx,.txt,.md,.png,.jpg,.jpeg"
                />
                {selectedFiles && selectedFiles.length > 0 && (
                  <div className="text-sm text-gray-600">
                    <p className="font-medium">Selected files ({selectedFiles.length}):</p>
                    <ul className="list-disc list-inside text-xs mt-1 max-h-24 overflow-y-auto">
                      {Array.from(selectedFiles).map((file, idx) => (
                        <li key={idx}>{file.name} ({(file.size / 1024).toFixed(1)} KB)</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="text-xs text-gray-500">
                  Accepted formats: PDF, Word, Text, Markdown, Images (PNG, JPG)
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={loading || uploadingDocs}>
                {loading ? 'Creating...' : uploadingDocs ? 'Uploading Documents...' : 'Create Project'}
              </Button>
              <Link to="/projects">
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

