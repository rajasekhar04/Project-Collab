export interface User {
  id: number
  email: string
  username: string
  full_name: string | null
  role: 'admin' | 'contributor' | 'viewer'
  company_id: number | null
  is_active: boolean
  created_at: string
  company?: Company
}

export interface Company {
  id: number
  name: string
  description: string | null
  created_at: string
}

export interface TaxonomyItem {
  id: number
  name: string
  description: string | null
  created_at: string
}

export interface FolderNode {
  type: 'file' | 'folder'
  children?: Record<string, FolderNode>
  note?: string
}

export interface APIs {
  rest_endpoints: string[]
  graphql_schemas: string[]
  route_files: Array<{ file: string; framework: string; endpoints: number }>
  api_count: number
}

export interface Microservices {
  is_microservice: boolean
  services: string[]
  orchestration: string | null
  service_count: number
}

export interface ConfigFiles {
  package_managers: string[]
  ci_cd: string[]
  containers: string[]
  frameworks: string[]
}

export interface GitMetadata {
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
  readme_content?: string | null  // Added README content
  folder_structure?: Record<string, FolderNode>
  apis?: APIs
  microservices?: Microservices
  config_files?: ConfigFiles
}

export interface Project {
  id: number
  name: string
  description: string | null
  git_url: string
  git_provider: string | null
  is_private: boolean
  is_public: boolean
  company_id: number
  creator_id: number
  technology_id: number | null
  methodology_id: number | null
  ai_summary: string | null
  git_metadata: string | null  // JSON string
  created_at: string
  updated_at: string
  last_analyzed: string | null
  domains: TaxonomyItem[]
  categories: TaxonomyItem[]
  tech_stacks: TaxonomyItem[]
  technology: TaxonomyItem | null
  methodology: TaxonomyItem | null
  company?: Company
  creator?: User
  document_count?: number
}

export interface Document {
  id: number
  project_id: number
  filename: string
  file_type: string | null
  file_size: number | null
  ai_summary: string | null
  uploaded_by: number | null
  created_at: string
}

export interface SearchFilters {
  query?: string
  company_id?: number
  domain_ids?: number[]
  technology_id?: number
  methodology_id?: number
  category_ids?: number[]
  tech_stack_ids?: number[]
  creator_id?: number
  is_public?: boolean
}

export interface SearchResult {
  project: Project
  similarity_score: number
  matched_documents: Document[]
}

