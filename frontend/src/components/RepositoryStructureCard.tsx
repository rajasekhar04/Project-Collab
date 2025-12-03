import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Badge } from './ui/Badge'
import {
  Folder,
  File,
  Code,
  Server,
  Settings,
  Package,
  Workflow,
  Container,
  FolderTree,
  Globe,
  Cpu,
} from 'lucide-react'
import { useState } from 'react'

interface FolderNode {
  type: 'file' | 'folder'
  children?: Record<string, FolderNode>
  note?: string
}

interface APIs {
  rest_endpoints: string[]
  graphql_schemas: string[]
  route_files: Array<{ file: string; framework: string; endpoints: number }>
  api_count: number
}

interface Microservices {
  is_microservice: boolean
  services: string[]
  orchestration: string | null
  service_count: number
}

interface ConfigFiles {
  package_managers: string[]
  ci_cd: string[]
  containers: string[]
  frameworks: string[]
}

interface RepositoryStructureProps {
  folderStructure: Record<string, FolderNode>
  apis: APIs
  microservices: Microservices
  configFiles: ConfigFiles
}

export default function RepositoryStructureCard({
  folderStructure,
  apis,
  microservices,
  configFiles,
}: RepositoryStructureProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders)
    if (newExpanded.has(path)) {
      newExpanded.delete(path)
    } else {
      newExpanded.add(path)
    }
    setExpandedFolders(newExpanded)
  }

  const renderTree = (tree: Record<string, FolderNode>, path: string = '', depth: number = 0) => {
    if (depth > 3) return null

    return Object.entries(tree).map(([name, node]) => {
      const currentPath = path ? `${path}/${name}` : name
      const isExpanded = expandedFolders.has(currentPath)

      if (node.type === 'folder') {
        return (
          <div key={currentPath} className="ml-4">
            <div
              className="flex items-center gap-2 py-1 cursor-pointer hover:bg-gray-50 rounded px-2"
              onClick={() => toggleFolder(currentPath)}
            >
              <Folder className={`w-4 h-4 ${isExpanded ? 'text-blue-600' : 'text-yellow-600'}`} />
              <span className="text-sm font-medium text-gray-700">{name}</span>
              {node.note && <Badge variant="outline" className="text-xs">{node.note}</Badge>}
            </div>
            {isExpanded && node.children && (
              <div className="ml-2 border-l-2 border-gray-200 pl-2">
                {renderTree(node.children, currentPath, depth + 1)}
              </div>
            )}
          </div>
        )
      } else {
        return (
          <div key={currentPath} className="flex items-center gap-2 py-1 ml-4 px-2">
            <File className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">{name}</span>
          </div>
        )
      }
    })
  }

  const hasStructure = Object.keys(folderStructure).length > 0
  const hasAPIs = apis.api_count > 0
  const hasMicroservices = microservices.is_microservice
  const hasConfigs =
    configFiles.package_managers.length > 0 ||
    configFiles.ci_cd.length > 0 ||
    configFiles.containers.length > 0 ||
    configFiles.frameworks.length > 0

  return (
    <Card className="border-l-4 border-l-indigo-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-700">
          <FolderTree className="w-5 h-5" />
          Repository Structure & Architecture
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Folder Structure */}
        {hasStructure && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Folder className="w-4 h-4 text-blue-600" />
              Directory Structure
            </h4>
            <div className="bg-gray-50 rounded-lg p-3 max-h-64 overflow-y-auto">
              {renderTree(folderStructure)}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              💡 Click folders to expand/collapse. Heavy directories excluded.
            </p>
          </div>
        )}

        {/* APIs */}
        {hasAPIs && (
          <div className="pt-4 border-t border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Globe className="w-4 h-4 text-green-600" />
              Detected APIs ({apis.api_count})
            </h4>
            
            {apis.route_files.length > 0 && (
              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-2">Route Files:</p>
                <div className="space-y-1">
                  {apis.route_files.map((route, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-green-50 p-2 rounded">
                      <div className="flex items-center gap-2">
                        <Code className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-700">{route.file}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-100 text-green-800 text-xs">{route.framework}</Badge>
                        <Badge variant="outline" className="text-xs">{route.endpoints} endpoints</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {apis.rest_endpoints.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Sample Endpoints:</p>
                <div className="flex flex-wrap gap-1">
                  {apis.rest_endpoints.slice(0, 10).map((endpoint, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs font-mono">
                      {endpoint}
                    </Badge>
                  ))}
                  {apis.rest_endpoints.length > 10 && (
                    <Badge variant="outline" className="text-xs">
                      +{apis.rest_endpoints.length - 10} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {apis.graphql_schemas.length > 0 && (
              <div className="mt-2">
                <Badge className="bg-pink-100 text-pink-800">
                  GraphQL ({apis.graphql_schemas.length} schemas)
                </Badge>
              </div>
            )}
          </div>
        )}

        {/* Microservices */}
        {hasMicroservices && (
          <div className="pt-4 border-t border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Server className="w-4 h-4 text-purple-600" />
              Microservices Architecture
            </h4>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-purple-600" />
                  <span className="font-semibold text-purple-900">
                    {microservices.service_count} Services Detected
                  </span>
                </div>
                {microservices.orchestration && (
                  <Badge className="bg-purple-600 text-white">
                    {microservices.orchestration}
                  </Badge>
                )}
              </div>
              
              {microservices.services.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-purple-900 mb-2">Services:</p>
                  <div className="flex flex-wrap gap-2">
                    {microservices.services.map((service, idx) => (
                      <Badge key={idx} variant="outline" className="bg-white text-purple-700 border-purple-300">
                        {service}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Configuration Files */}
        {hasConfigs && (
          <div className="pt-4 border-t border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Settings className="w-4 h-4 text-orange-600" />
              Configuration & Tools
            </h4>
            
            <div className="grid grid-cols-2 gap-3">
              {configFiles.package_managers.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    <Package className="w-3 h-3" /> Package Managers:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {configFiles.package_managers.map((pm, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {pm}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {configFiles.ci_cd.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    <Workflow className="w-3 h-3" /> CI/CD:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {configFiles.ci_cd.map((ci, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs bg-blue-50 text-blue-700">
                        {ci}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {configFiles.containers.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    <Container className="w-3 h-3" /> Containers:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {configFiles.containers.map((container, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs bg-cyan-50 text-cyan-700">
                        {container}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {configFiles.frameworks.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    <Code className="w-3 h-3" /> Frameworks:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {configFiles.frameworks.map((fw, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs bg-green-50 text-green-700">
                        {fw}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {!hasStructure && !hasAPIs && !hasMicroservices && !hasConfigs && (
          <div className="text-center py-8 text-gray-500">
            <FolderTree className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No detailed structure information available yet.</p>
            <p className="text-sm mt-1">Click "Re-analyze" to extract architecture details.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

