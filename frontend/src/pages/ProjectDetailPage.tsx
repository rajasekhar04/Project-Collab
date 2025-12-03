import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs'
import api from '../lib/axios'
import { Project, Document, GitMetadata } from '../types'
import GitMetadataCard from '../components/GitMetadataCard'
import BeautifulAIAnalysis from '../components/BeautifulAIAnalysis'
import RepositoryStructureCard from '../components/RepositoryStructureCard'
import ReadmeViewer from '../components/ReadmeViewer'
import {
  ArrowLeft,
  GitBranch,
  Calendar,
  User,
  Building,
  FileText,
  Upload,
  Download,
  Trash2,
  RefreshCw,
} from 'lucide-react'
import { formatDate, formatDateTime } from '../lib/utils'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [project, setProject] = useState<Project | null>(null)
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    loadProject()
    loadDocuments()
  }, [id])

  const loadProject = async () => {
    try {
      const response = await api.get(`/projects/${id}`)
      console.log('📡 Project Data Loaded:', {
        id: response.data.id,
        name: response.data.name,
        creator_id: response.data.creator_id,
        creator_id_type: typeof response.data.creator_id
      })
      setProject(response.data)
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert('Access denied')
        navigate('/projects')
      }
    } finally {
      setLoading(false)
    }
  }

  const loadDocuments = async () => {
    try {
      const response = await api.get(`/documents/project/${id}`)
      setDocuments(response.data)
    } catch (error) {
      console.error('Failed to load documents:', error)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      await api.post(`/documents/upload/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      loadDocuments()
      alert('Document uploaded successfully!')
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to upload document')
    } finally {
      setUploading(false)
    }
  }

  const handleReanalyze = async () => {
    try {
      await api.post(`/projects/${id}/reanalyze`)
      alert('Project analysis started. This may take a few minutes.')
    } catch (error) {
      alert('Failed to start analysis')
    }
  }

  const handleDownloadProject = async () => {
    try {
      const response = await api.get(`/projects/${id}/download`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${project?.name || 'project'}_code.zip`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to download project code')
    }
  }

  const handleDownloadDocument = async (docId: number, filename: string) => {
    try {
      const response = await api.get(`/documents/${docId}/content`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to download document')
    }
  }

  const handleDeleteDocument = async (docId: number) => {
    if (!confirm('Are you sure you want to delete this document?')) return
    
    try {
      await api.delete(`/documents/${docId}`)
      alert('Document deleted successfully!')
      loadDocuments()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to delete document')
    }
  }

  const handleDeleteProject = async () => {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) return

    try {
      await api.delete(`/projects/${id}`)
      alert('Project deleted successfully!')
      navigate('/projects')
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to delete project')
    }
  }

  const canEdit = user?.role === 'admin' || project?.creator_id === user?.id
  const canUpload = user?.role === 'admin' || user?.role === 'contributor'
  const canDownload = user?.role === 'admin' || user?.role === 'contributor'
  const canReanalyze = user?.role === 'admin' || project?.creator_id === user?.id
  
  // Enhanced debug permissions with type checking
  console.log('👤 DETAILED Permission Check:', {
    user: {
      role: user?.role,
      id: user?.id,
      id_type: typeof user?.id
    },
    project: {
      creator_id: project?.creator_id,
      creator_id_type: typeof project?.creator_id
    },
    comparison: {
      ids_match: project?.creator_id === user?.id,
      strict_equal: project?.creator_id === user?.id,
      loose_equal: project?.creator_id == user?.id,
      is_admin: user?.role === 'admin',
      is_contributor: user?.role === 'contributor'
    },
    permissions: {
      canEdit,
      canUpload,
      canDownload,
      canReanalyze
    }
  })

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="h-64 bg-gray-200 rounded"></div>
      </div>
    )
  }

  if (!project) {
    return <div>Project not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/projects">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
        </div>
        <div className="flex gap-2">
          {canDownload && (
            <Button variant="outline" onClick={handleDownloadProject}>
              <Download className="w-4 h-4 mr-2" />
              Download Code
            </Button>
          )}
          {canReanalyze && (
            <Button variant="outline" onClick={handleReanalyze}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Re-analyze
            </Button>
          )}
          {canEdit && (
            <Button variant="outline" onClick={handleDeleteProject} className="text-red-600 hover:text-red-700 hover:bg-red-50">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Project
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">
                {project.description || 'No description provided'}
              </p>
            </CardContent>
          </Card>

          {/* Tabbed View: README & AI Analysis */}
          {(() => {
            let hasReadme = false
            let readmeContent = ''
            
            if (project.git_metadata) {
              try {
                const metadata: GitMetadata = JSON.parse(project.git_metadata)
                hasReadme = !!metadata.readme_content && metadata.readme_content.length > 0
                readmeContent = metadata.readme_content || ''
                console.log('🔍 README Check:', {
                  has_readme: hasReadme,
                  readme_length: readmeContent.length,
                  readme_preview: readmeContent.substring(0, 100)
                })
              } catch (error) {
                console.error('❌ Error parsing git_metadata:', error)
              }
            }

            const hasAI = !!project.ai_summary
            
            // Only show tabs if we have at least one of README or AI
            if (!hasReadme && !hasAI) {
              return null
            }

            // Determine default tab
            const defaultTab = hasReadme ? 'readme' : 'ai'

            return (
              <Card className="shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-xl flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    Documentation & Analysis
                  </CardTitle>
                  <CardDescription>
                    Comprehensive insights and documentation for this repository
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue={defaultTab} className="w-full">
                    <TabsList className="inline-flex w-full">
                      {hasReadme && (
                        <TabsTrigger value="readme" className="flex-1 flex items-center justify-center gap-2">
                          <FileText className="w-4 h-4" />
                          README.md
                        </TabsTrigger>
                      )}
                      {hasAI && (
                        <TabsTrigger value="ai" className="flex-1 flex items-center justify-center gap-2">
                          <GitBranch className="w-4 h-4" />
                          AI Repository Analysis
                        </TabsTrigger>
                      )}
                    </TabsList>
                    
                    {hasReadme && (
                      <TabsContent value="readme" className="mt-4">
                        <ReadmeViewer content={readmeContent} projectName={project.name} />
                      </TabsContent>
                    )}
                    
                    {hasAI && (
                      <TabsContent value="ai" className="mt-4">
                        <BeautifulAIAnalysis
                          content={project.ai_summary}
                          title="AI Repository Analysis"
                          description="Automated insights from code analysis"
                        />
                      </TabsContent>
                    )}
                  </Tabs>
                </CardContent>
              </Card>
            )
          })()}

          {project.git_metadata && (() => {
            try {
              const metadata: GitMetadata = JSON.parse(project.git_metadata)
              
              // 🔍 DEBUG LOGGING - Check what metadata we have
              console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
              console.log('📊 Git Metadata Parsed Successfully')
              console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
              console.log('🔸 Has folder_structure?', !!metadata.folder_structure)
              if (metadata.folder_structure) {
                console.log('  → Keys:', Object.keys(metadata.folder_structure).length, 'items')
                console.log('  → Sample:', Object.keys(metadata.folder_structure).slice(0, 5))
              }
              console.log('🔸 Has apis?', !!metadata.apis)
              if (metadata.apis) {
                console.log('  → APIs object:', metadata.apis)
                console.log('  → API count:', metadata.apis.api_count || 0)
              }
              console.log('🔸 Has microservices?', !!metadata.microservices)
              if (metadata.microservices) {
                console.log('  → Microservices object:', metadata.microservices)
                console.log('  → Is microservice?', metadata.microservices.is_microservice)
              }
              console.log('🔸 Has config_files?', !!metadata.config_files)
              if (metadata.config_files) {
                console.log('  → Config files object:', metadata.config_files)
              }
              console.log('🔸 Has readme_content?', !!metadata.readme_content)
              if (metadata.readme_content) {
                console.log('  → README length:', metadata.readme_content.length, 'chars')
              }
              
              // Check if we should render RepositoryStructureCard
              const hasStructure = metadata.folder_structure && Object.keys(metadata.folder_structure).length > 0
              const hasAPIs = metadata.apis && Object.keys(metadata.apis).length > 0
              const hasMicroservices = metadata.microservices && Object.keys(metadata.microservices).length > 0
              const hasConfigs = metadata.config_files && Object.keys(metadata.config_files).length > 0
              const shouldRenderStructureCard = hasStructure || hasAPIs || hasMicroservices || hasConfigs
              
              console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
              console.log('🎯 Render Decisions:')
              console.log('  → hasStructure:', hasStructure)
              console.log('  → hasAPIs:', hasAPIs)
              console.log('  → hasMicroservices:', hasMicroservices)
              console.log('  → hasConfigs:', hasConfigs)
              console.log('  → shouldRenderStructureCard:', shouldRenderStructureCard)
              console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
              
              return (
                <>
                  <GitMetadataCard metadata={metadata} />
                  {shouldRenderStructureCard ? (
                    <RepositoryStructureCard
                      folderStructure={metadata.folder_structure || {}}
                      apis={metadata.apis || { rest_endpoints: [], graphql_schemas: [], route_files: [], api_count: 0 }}
                      microservices={metadata.microservices || { is_microservice: false, services: [], orchestration: null, service_count: 0 }}
                      configFiles={metadata.config_files || { package_managers: [], ci_cd: [], containers: [], frameworks: [] }}
                    />
                  ) : (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        ⚠️ Repository structure data is empty. Re-analyze the project to extract folder structure, APIs, and microservices.
                      </p>
                    </div>
                  )}
                </>
              )
            } catch (error) {
              console.error('❌ Error parsing git_metadata:', error)
              console.error('Raw git_metadata:', project.git_metadata)
              return (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">
                    ❌ Error parsing repository metadata. Check console for details.
                  </p>
                </div>
              )
            }
          })()}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Documents</CardTitle>
                {canUpload && (
                  <div>
                    <input
                      type="file"
                      id="file-upload"
                      className="hidden"
                      onChange={handleFileUpload}
                      disabled={uploading}
                    />
                    <label htmlFor="file-upload">
                      <Button 
                        size="sm" 
                        disabled={uploading}
                        onClick={(e) => {
                          e.preventDefault()
                          document.getElementById('file-upload')?.click()
                        }}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        {uploading ? 'Uploading...' : 'Upload'}
                      </Button>
                    </label>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No documents uploaded yet</p>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-sm">{doc.filename}</p>
                          <p className="text-xs text-gray-500">
                            {formatDateTime(doc.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {canDownload && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadDocument(doc.id, doc.filename)}
                            title="Download document"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        )}
                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteDocument(doc.id)}
                            title="Delete document"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Repository</p>
                <a
                  href={project.git_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  <GitBranch className="w-4 h-4" />
                  {project.git_provider}
                </a>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Visibility</p>
                {project.is_public ? (
                  <Badge variant="secondary">Public</Badge>
                ) : (
                  <Badge variant="outline">Private</Badge>
                )}
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Creator</p>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{project.creator?.username}</span>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Company</p>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{project.company?.name}</span>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Created</p>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{formatDate(project.created_at)}</span>
                </div>
              </div>

              {project.last_analyzed && (
                <div>
                  <p className="text-sm text-gray-600 mb-1">Last Analyzed</p>
                  <span className="text-sm">{formatDateTime(project.last_analyzed)}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Taxonomy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {project.domains.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Domains</p>
                  <div className="flex flex-wrap gap-1">
                    {project.domains.map((domain) => (
                      <Badge key={domain.id} variant="outline">
                        {domain.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {project.technology && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Technology</p>
                  <Badge>{project.technology.name}</Badge>
                </div>
              )}

              {project.methodology && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Methodology</p>
                  <Badge>{project.methodology.name}</Badge>
                </div>
              )}

              {project.categories.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Categories</p>
                  <div className="flex flex-wrap gap-1">
                    {project.categories.map((cat) => (
                      <Badge key={cat.id} variant="secondary">
                        {cat.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {project.tech_stacks.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Tech Stack</p>
                  <div className="flex flex-wrap gap-1">
                    {project.tech_stacks.map((stack) => (
                      <Badge key={stack.id} variant="outline">
                        {stack.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

