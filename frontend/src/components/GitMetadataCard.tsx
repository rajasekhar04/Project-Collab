import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Badge } from './ui/Badge'
import {
  GitBranch,
  Users,
  FileCode,
  GitCommit,
  Calendar,
  Shield,
  TestTube,
  BookOpen,
} from 'lucide-react'

interface GitMetadata {
  branches: string[]
  default_branch: string
  commit_count: number
  last_commit_author: string | null
  last_commit_date: string | null
  last_commit_message: string | null
  contributors: string[]
  contributor_count: number
  file_count: number
  languages: Record<string, number>
  has_license: boolean
  has_tests: boolean
  has_docs: boolean
}

interface GitMetadataCardProps {
  metadata: GitMetadata
}

export default function GitMetadataCard({ metadata }: GitMetadataCardProps) {
  // Get top 3 languages
  const topLanguages = Object.entries(metadata.languages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)

  // Get language color
  const getLanguageColor = (ext: string) => {
    const colors: Record<string, string> = {
      '.js': 'bg-yellow-100 text-yellow-800',
      '.ts': 'bg-blue-100 text-blue-800',
      '.py': 'bg-green-100 text-green-800',
      '.java': 'bg-red-100 text-red-800',
      '.go': 'bg-cyan-100 text-cyan-800',
      '.rs': 'bg-orange-100 text-orange-800',
      '.cpp': 'bg-pink-100 text-pink-800',
      '.rb': 'bg-red-100 text-red-800',
      '.php': 'bg-purple-100 text-purple-800',
      '.swift': 'bg-orange-100 text-orange-800',
    }
    return colors[ext] || 'bg-gray-100 text-gray-800'
  }

  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <GitBranch className="w-5 h-5" />
          Repository Metadata
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Statistics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-blue-700 text-sm font-medium mb-1">
              <FileCode className="w-4 h-4" />
              Files
            </div>
            <div className="text-2xl font-bold text-blue-900">
              {metadata.file_count.toLocaleString()}
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-green-700 text-sm font-medium mb-1">
              <Users className="w-4 h-4" />
              Contributors
            </div>
            <div className="text-2xl font-bold text-green-900">
              {metadata.contributor_count}
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-purple-700 text-sm font-medium mb-1">
              <GitCommit className="w-4 h-4" />
              Commits
            </div>
            <div className="text-2xl font-bold text-purple-900">
              {metadata.commit_count.toLocaleString()}+
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-orange-700 text-sm font-medium mb-1">
              <GitBranch className="w-4 h-4" />
              Branches
            </div>
            <div className="text-2xl font-bold text-orange-900">
              {metadata.branches.length}
            </div>
          </div>
        </div>

        {/* Languages */}
        {topLanguages.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <FileCode className="w-4 h-4" />
              Top Languages
            </p>
            <div className="flex flex-wrap gap-2">
              {topLanguages.map(([ext, count]) => (
                <Badge key={ext} className={getLanguageColor(ext)}>
                  {ext} ({count})
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Quality Indicators */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Project Quality</p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              {metadata.has_license ? (
                <>
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700 font-medium">✓ License file present</span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">No license detected</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              {metadata.has_tests ? (
                <>
                  <TestTube className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700 font-medium">✓ Test suite included</span>
                </>
              ) : (
                <>
                  <TestTube className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">No tests detected</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              {metadata.has_docs ? (
                <>
                  <BookOpen className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700 font-medium">✓ Documentation available</span>
                </>
              ) : (
                <>
                  <BookOpen className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">No documentation detected</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Latest Commit */}
        {metadata.last_commit_author && (
          <div className="pt-3 border-t border-gray-200">
            <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <GitCommit className="w-4 h-4" />
              Latest Commit
            </p>
            <div className="bg-gray-50 p-3 rounded-lg space-y-1.5">
              <div className="flex items-start gap-2">
                <Users className="w-4 h-4 text-gray-600 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-600">Author</p>
                  <p className="text-sm font-medium text-gray-900">{metadata.last_commit_author}</p>
                </div>
              </div>
              {metadata.last_commit_date && (
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-gray-600 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-600">Date</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(metadata.last_commit_date).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
              {metadata.last_commit_message && (
                <div className="mt-2">
                  <p className="text-xs text-gray-600 mb-1">Message</p>
                  <p className="text-sm text-gray-800 italic">"{metadata.last_commit_message}"</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Contributors */}
        {metadata.contributors.length > 0 && (
          <div className="pt-3 border-t border-gray-200">
            <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Contributors ({metadata.contributor_count})
            </p>
            <div className="flex flex-wrap gap-1">
              {metadata.contributors.slice(0, 5).map((contributor, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {contributor}
                </Badge>
              ))}
              {metadata.contributors.length > 5 && (
                <Badge variant="outline" className="text-xs">
                  +{metadata.contributors.length - 5} more
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

