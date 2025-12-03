import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import QuickSearch from '../components/QuickSearch'
import api from '../lib/axios'
import { Project } from '../types'
import { Plus, FolderGit2, TrendingUp } from 'lucide-react'
import { formatDate } from '../lib/utils'

export default function ProjectsPage() {
  const { user } = useAuthStore()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    try {
      const response = await api.get('/projects/', { params: { limit: 100 } })
      setProjects(response.data)
    } catch (error) {
      console.error('Failed to load projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const canCreateProject = user?.role === 'admin' || user?.role === 'contributor'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-600 mt-1">Browse and manage your projects</p>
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

      {/* Quick Search */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="pt-6">
          <QuickSearch placeholder="Search projects, documents, repositories..." />
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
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
            <p className="text-gray-600 mb-4">No projects found</p>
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
                    {project.tech_stacks.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {project.tech_stacks.slice(0, 3).map((stack) => (
                          <Badge key={stack.id} variant="secondary" className="text-xs">
                            {stack.name}
                          </Badge>
                        ))}
                      </div>
                    )}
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
  )
}

