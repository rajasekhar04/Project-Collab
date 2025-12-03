import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import api from '../lib/axios'
import BeautifulAIAnalysis from '../components/BeautifulAIAnalysis'
import {
  ArrowLeft,
  Upload,
  FileText,
  Calendar,
  User,
  Building,
  Sparkles,
  Download,
  Trash2,
} from 'lucide-react'
import { formatDate, formatDateTime } from '../lib/utils'

interface CollectionDocument {
  id: number
  filename: string
  file_type: string | null
  file_size: number | null
  ai_summary: string | null
  ai_insights: string | null
  created_at: string
}

interface DocumentCollection {
  id: number
  name: string
  description: string | null
  is_public: boolean
  creator_id: number
  company_id: number
  document_count: number
  created_at: string
  domains: any[]
  categories: any[]
  tech_stacks: any[]
  technology: any | null
  methodology: any | null
  documents: CollectionDocument[]
}

export default function CollectionDetailPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [collection, setCollection] = useState<DocumentCollection | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedDoc, setSelectedDoc] = useState<CollectionDocument | null>(null)

  useEffect(() => {
    loadCollection()
  }, [id])

  const loadCollection = async () => {
    try {
      const response = await api.get(`/document-library/${id}`)
      setCollection(response.data)
    } catch (error: any) {
      if (error.response?.status === 403) {
        alert('Access denied')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      await api.post(`/document-library/${id}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      loadCollection()
      alert('Document uploaded successfully! AI analysis started.')
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to upload document')
    } finally {
      setUploading(false)
    }
  }

  const handleDownloadDocument = async (docId: number, filename: string) => {
    try {
      const response = await api.get(`/document-library/${id}/documents/${docId}/download`, {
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
      await api.delete(`/document-library/${id}/documents/${docId}`)
      alert('Document deleted successfully!')
      loadCollection()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to delete document')
    }
  }

  const handleDeleteCollection = async () => {
    if (!confirm('Are you sure you want to delete this collection? All documents will be deleted. This action cannot be undone.')) return

    try {
      await api.delete(`/document-library/${id}`)
      alert('Collection deleted successfully!')
      navigate('/document-library')
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to delete collection')
    }
  }

  const canUpload = user?.role === 'admin' || user?.role === 'contributor'
  const canDownload = user?.role === 'admin' || user?.role === 'contributor'
  const canDelete = user?.role === 'admin' || collection?.creator_id === user?.id

  if (loading) {
    return <div className="animate-pulse">Loading...</div>
  }

  if (!collection) {
    return <div>Collection not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/document-library">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{collection.name}</h1>
          <p className="text-gray-600 mt-1">{collection.description}</p>
        </div>
        {canDelete && (
          <Button variant="outline" onClick={handleDeleteCollection} className="text-red-600 hover:text-red-700 hover:bg-red-50">
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Collection
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Documents ({collection.documents.length})</CardTitle>
                {canUpload && (
                  <div>
                    <input
                      type="file"
                      id="file-upload-collection"
                      className="hidden"
                      onChange={handleFileUpload}
                      disabled={uploading}
                    />
                    <label htmlFor="file-upload-collection">
                      <Button 
                        size="sm" 
                        disabled={uploading}
                        onClick={(e) => {
                          e.preventDefault()
                          document.getElementById('file-upload-collection')?.click()
                        }}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        {uploading ? 'Uploading...' : 'Upload Document'}
                      </Button>
                    </label>
                  </div>
                )}
              </div>
              <CardDescription>
                Upload PDF, DOCX, images, diagrams, and more. AI analyzes each document automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {collection.documents.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No documents uploaded yet</p>
                  {canUpload && (
                    <p className="text-sm text-gray-500">
                      Click "Upload Document" to add your first file
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {collection.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                    >
                      <div className="flex items-start justify-between">
                        <div 
                          className="flex items-start gap-3 flex-1 cursor-pointer"
                          onClick={() => setSelectedDoc(doc)}
                        >
                          <FileText className="w-5 h-5 text-primary mt-1" />
                          <div className="flex-1">
                            <p className="font-medium">{doc.filename}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDateTime(doc.created_at)} • {doc.file_size ? `${(doc.file_size / 1024).toFixed(1)} KB` : 'N/A'}
                            </p>
                            {doc.ai_summary && (
                              <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                {doc.ai_summary}
                              </p>
                            )}
                          </div>
                          {doc.ai_insights && (
                            <Badge variant="secondary" className="ml-2">
                              <Sparkles className="w-3 h-3 mr-1" />
                              AI
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-2 ml-2" onClick={(e) => e.stopPropagation()}>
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
                          {canDelete && (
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
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Insights Panel */}
          {selectedDoc && selectedDoc.ai_insights && (
            <BeautifulAIAnalysis
              content={selectedDoc.ai_insights}
              title={`AI Document Analysis: ${selectedDoc.filename}`}
              description="Automated insights, key points, and recommendations"
            />
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Collection Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Visibility</p>
                {collection.is_public ? (
                  <Badge variant="secondary">Public</Badge>
                ) : (
                  <Badge variant="outline">Private</Badge>
                )}
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Documents</p>
                <p className="text-2xl font-bold">{collection.documents.length}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Created</p>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">{formatDate(collection.created_at)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Taxonomy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {collection.domains.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Domains</p>
                  <div className="flex flex-wrap gap-1">
                    {collection.domains.map((domain) => (
                      <Badge key={domain.id} variant="outline">
                        {domain.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {collection.technology && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Technology</p>
                  <Badge>{collection.technology.name}</Badge>
                </div>
              )}

              {collection.methodology && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Methodology</p>
                  <Badge>{collection.methodology.name}</Badge>
                </div>
              )}

              {collection.categories.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Categories</p>
                  <div className="flex flex-wrap gap-1">
                    {collection.categories.map((cat) => (
                      <Badge key={cat.id} variant="secondary">
                        {cat.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {collection.tech_stacks.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Tech Stack</p>
                  <div className="flex flex-wrap gap-1">
                    {collection.tech_stacks.map((stack) => (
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

