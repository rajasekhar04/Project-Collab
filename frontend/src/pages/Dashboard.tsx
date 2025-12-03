import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import api from '../lib/axios'
import { Project } from '../types'
import { FolderGit2, Plus, TrendingUp, Users, Building } from 'lucide-react'
import { formatDate } from '../lib/utils'

export default function Dashboard() {
  const { user } = useAuthStore()
  const [projects, setProjects] = useState<Project[]>([])
  const [stats, setStats] = useState({ total: 0, public: 0, private: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const response = await api.get('/projects/', { params: { limit: 6 } })
      setProjects(response.data)
      
      // Calculate stats
      const total = response.data.length
      const publicCount = response.data.filter((p: Project) => p.is_public).length
      const privateCount = total - publicCount
      setStats({ total, public: publicCount, private: privateCount })
    } catch (error) {
      console.error('Failed to load dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const canCreateProject = user?.role === 'admin' || user?.role === 'contributor'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.full_name || user?.username}!
          </h1>
          <p className="text-gray-600 mt-1">
            Here's what's happening with your projects today.
          </p>
        </div>
        {canCreateProject && (
          <Link to="/projects/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Projects
            </CardTitle>
            <FolderGit2 className="w-5 h-5 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
            <p className="text-xs text-gray-500 mt-1">Accessible to you</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Public Projects
            </CardTitle>
            <Users className="w-5 h-5 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.public}</div>
            <p className="text-xs text-gray-500 mt-1">Visible to all</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Your Role
            </CardTitle>
            <Building className="w-5 h-5 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold capitalize">{user?.role}</div>
            <p className="text-xs text-gray-500 mt-1">{user?.company?.name}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Recent Projects</h2>
          <Link to="/projects">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FolderGit2 className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-600 mb-4">No projects yet</p>
              {canCreateProject && (
                <Link to="/projects/new">
                  <Button>Create Your First Project</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Link key={project.id} to={`/projects/${project.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      {project.is_public ? (
                        <Badge variant="secondary">Public</Badge>
                      ) : (
                        <Badge variant="outline">Private</Badge>
                      )}
                    </div>
                    <CardDescription className="line-clamp-2">
                      {project.description || 'No description provided'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {project.technology && (
                        <div className="flex items-center text-gray-600">
                          <TrendingUp className="w-4 h-4 mr-2" />
                          {project.technology.name}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {project.domains.slice(0, 2).map((domain) => (
                          <Badge key={domain.id} variant="outline" className="text-xs">
                            {domain.name}
                          </Badge>
                        ))}
                        {project.domains.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{project.domains.length - 2}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Updated {formatDate(project.updated_at)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Role-specific info */}
      <Card>
        <CardHeader>
          <CardTitle>Your Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            {user?.role === 'admin' && (
              <>
                <p className="text-green-700">✓ Full platform access</p>
                <p className="text-green-700">✓ Manage users and companies</p>
                <p className="text-green-700">✓ Create and manage all projects</p>
                <p className="text-green-700">✓ Download code and documents</p>
              </>
            )}
            {user?.role === 'contributor' && (
              <>
                <p className="text-green-700">✓ Create and manage your projects</p>
                <p className="text-green-700">✓ Upload documents</p>
                <p className="text-green-700">✓ Download code and documents</p>
                <p className="text-gray-500">✗ Cannot manage users or companies</p>
              </>
            )}
            {user?.role === 'viewer' && (
              <>
                <p className="text-green-700">✓ Search and view projects</p>
                <p className="text-green-700">✓ Read project details and AI summaries</p>
                <p className="text-gray-500">✗ Cannot create or edit projects</p>
                <p className="text-gray-500">✗ Cannot download files</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

