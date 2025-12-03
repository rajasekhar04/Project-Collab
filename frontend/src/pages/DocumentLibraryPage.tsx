import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import QuickSearch from '../components/QuickSearch'
import api from '../lib/axios'
import { Plus, FileText, Folder } from 'lucide-react'
import { formatDate } from '../lib/utils'

interface DocumentCollection {
  id: number
  name: string
  description: string | null
  is_public: boolean
  technology_id: number | null
  methodology_id: number | null
  document_count?: number
  created_at: string
  domains: any[]
  categories: any[]
  tech_stacks: any[]
  technology: any | null
  methodology: any | null
}

export default function DocumentLibraryPage() {
  const { user } = useAuthStore()
  const [collections, setCollections] = useState<DocumentCollection[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCollections()
  }, [])

  const loadCollections = async () => {
    try {
      const response = await api.get('/document-library/')
      setCollections(response.data)
    } catch (error) {
      console.error('Failed to load collections:', error)
    } finally {
      setLoading(false)
    }
  }

  const canCreate = user?.role === 'admin' || user?.role === 'contributor'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Document Library</h1>
          <p className="text-gray-600 mt-1">
            Upload and manage documents without Git repositories
          </p>
        </div>
        {canCreate && (
          <Link to="/document-library/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Collection
            </Button>
          </Link>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900">Document-Only Collaboration</h3>
            <p className="text-sm text-blue-700 mt-1">
              Perfect for architects, product owners, and stakeholders. Upload PDFs, DOCX, diagrams, 
              and specifications. No Git repository required! Each document gets AI-powered analysis.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Search */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="pt-6">
          <QuickSearch placeholder="Search documents, collections, projects..." />
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : collections.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Folder className="w-16 h-16 text-gray-300 mb-4" />
            <p className="text-gray-600 mb-4">No document collections yet</p>
            {canCreate && (
              <Link to="/document-library/new">
                <Button>Create Your First Collection</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((collection) => (
            <Link key={collection.id} to={`/document-library/${collection.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Folder className="w-5 h-5 text-primary" />
                      <CardTitle className="text-lg">{collection.name}</CardTitle>
                    </div>
                    {collection.is_public ? (
                      <Badge variant="secondary">Public</Badge>
                    ) : (
                      <Badge variant="outline">Private</Badge>
                    )}
                  </div>
                  <CardDescription className="line-clamp-2">
                    {collection.description || 'No description provided'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    {collection.technology && (
                      <div className="text-gray-600">
                        📚 {collection.technology.name}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {collection.domains.slice(0, 2).map((domain) => (
                        <Badge key={domain.id} variant="outline" className="text-xs">
                          {domain.name}
                        </Badge>
                      ))}
                      {collection.domains.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{collection.domains.length - 2}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t">
                      <span className="text-xs text-gray-500">
                        {collection.document_count || 0} document(s)
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDate(collection.created_at)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

