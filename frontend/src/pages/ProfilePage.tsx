import { useAuthStore } from '../store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { User, Building, Mail, Calendar } from 'lucide-react'
import { formatDate } from '../lib/utils'

export default function ProfilePage() {
  const { user } = useAuthStore()

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-1">Your account information</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white text-2xl font-bold">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <CardTitle>{user.full_name || user.username}</CardTitle>
              <CardDescription className="capitalize">
                {user.role} Account
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <User className="w-4 h-4" />
                Username
              </p>
              <p className="font-medium">{user.username}</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </p>
              <p className="font-medium">{user.email}</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Building className="w-4 h-4" />
                Company
              </p>
              <p className="font-medium">{user.company?.name || 'Not assigned'}</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Member Since
              </p>
              <p className="font-medium">{formatDate(user.created_at)}</p>
            </div>
          </div>

          <div className="pt-6 border-t">
            <p className="text-sm font-medium text-gray-700 mb-2">Role</p>
            <Badge
              variant={
                user.role === 'admin'
                  ? 'default'
                  : user.role === 'contributor'
                  ? 'secondary'
                  : 'outline'
              }
              className="capitalize"
            >
              {user.role}
            </Badge>
          </div>

          <div className="pt-6 border-t">
            <p className="text-sm font-medium text-gray-700 mb-3">Permissions</p>
            <div className="space-y-2 text-sm">
              {user.role === 'admin' && (
                <>
                  <p className="text-green-700">✓ Full platform access</p>
                  <p className="text-green-700">✓ Manage users and companies</p>
                  <p className="text-green-700">✓ Manage taxonomy (domains, technologies, etc.)</p>
                  <p className="text-green-700">✓ Create, edit, and delete all projects</p>
                  <p className="text-green-700">✓ Upload and download documents</p>
                  <p className="text-green-700">✓ Full semantic search access</p>
                </>
              )}
              {user.role === 'contributor' && (
                <>
                  <p className="text-green-700">✓ Create new projects via Git URL</p>
                  <p className="text-green-700">✓ Edit and manage your own projects</p>
                  <p className="text-green-700">✓ Upload documents to your projects</p>
                  <p className="text-green-700">✓ Download code and documents</p>
                  <p className="text-green-700">✓ Full semantic search access</p>
                  <p className="text-gray-500">✗ Cannot manage users or companies</p>
                  <p className="text-gray-500">✗ Cannot modify others' projects</p>
                </>
              )}
              {user.role === 'viewer' && (
                <>
                  <p className="text-green-700">✓ Search and browse projects</p>
                  <p className="text-green-700">✓ View project details and AI summaries</p>
                  <p className="text-green-700">✓ Read document metadata</p>
                  <p className="text-gray-500">✗ Cannot create or edit projects</p>
                  <p className="text-gray-500">✗ Cannot upload documents</p>
                  <p className="text-gray-500">✗ Cannot download files</p>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {user.company && (
        <Card>
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="font-medium text-lg">{user.company.name}</p>
              <p className="text-sm text-gray-600">
                {user.company.description || 'No description available'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

