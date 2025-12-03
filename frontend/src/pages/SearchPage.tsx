import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import MultiSelectDropdown from '../components/MultiSelectDropdown'
import api from '../lib/axios'
import { SearchResult, TaxonomyItem } from '../types'
import { Search, Filter, TrendingUp, Folder, FileText } from 'lucide-react'
import { formatDate } from '../lib/utils'

interface UniversalSearchResults {
  projects: any[]
  collections: any[]
  documents: any[]
}

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [results, setResults] = useState<SearchResult[]>([])
  const [universalResults, setUniversalResults] = useState<UniversalSearchResults | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchMode, setSearchMode] = useState<'universal' | 'filtered'>('universal')
  const [showFilters, setShowFilters] = useState(false)
  
  const [filters, setFilters] = useState({
    domain_ids: [] as number[],
    technology_ids: [] as number[],
    methodology_ids: [] as number[],
    category_ids: [] as number[],
    tech_stack_ids: [] as number[],
    api_framework: undefined as string | undefined,
    has_microservices: undefined as boolean | undefined,
    has_tests: undefined as boolean | undefined,
    has_docs: undefined as boolean | undefined,
    has_license: undefined as boolean | undefined,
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
    // Auto-search if query parameter is present
    const urlQuery = searchParams.get('q')
    if (urlQuery) {
      handleSearch()
    }
  }, [])
  
  // Update query when URL changes
  useEffect(() => {
    const urlQuery = searchParams.get('q')
    if (urlQuery && urlQuery !== query) {
      setQuery(urlQuery)
      handleSearch()
    }
  }, [searchParams])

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

  const handleSearch = async () => {
    setLoading(true)
    try {
      if (searchMode === 'universal') {
        // Universal search across everything
        const response = await api.get(`/search/all?q=${encodeURIComponent(query || '')}`)
        setUniversalResults(response.data)
        setResults([])
      } else {
        // Filtered project search
        const response = await api.post('/search/', {
          query: query || undefined,
          ...filters,
          domain_ids: filters.domain_ids.length > 0 ? filters.domain_ids : undefined,
          category_ids: filters.category_ids.length > 0 ? filters.category_ids : undefined,
          tech_stack_ids: filters.tech_stack_ids.length > 0 ? filters.tech_stack_ids : undefined,
        })
        setResults(response.data)
        setUniversalResults(null)
      }
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleModeChange = (mode: 'universal' | 'filtered') => {
    setSearchMode(mode)
    setShowFilters(mode === 'filtered')
  }

  const toggleSelection = (array: number[], value: number) => {
    if (array.includes(value)) {
      return array.filter((v) => v !== value)
    } else {
      return [...array, value]
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Universal Search</h1>
        <p className="text-gray-600 mt-1">
          Search across projects, document collections, and documents
        </p>
      </div>

      <div className="flex gap-2">
        <Button
          variant={searchMode === 'universal' ? 'default' : 'outline'}
          onClick={() => handleModeChange('universal')}
        >
          Universal Search
        </Button>
        <Button
          variant={searchMode === 'filtered' ? 'default' : 'outline'}
          onClick={() => handleModeChange('filtered')}
        >
          Filtered Project Search
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder={searchMode === 'universal' ? "Search everything..." : "Search projects by description, technology, or keywords..."}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </Button>
            {searchMode === 'filtered' && (
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            )}
          </div>

          {showFilters && searchMode === 'filtered' && (
            <div className="mt-6 space-y-4 pt-4 border-t">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MultiSelectDropdown
                  label="Domains"
                  options={taxonomy.domains}
                  selectedIds={filters.domain_ids}
                  onChange={(ids) => setFilters({ ...filters, domain_ids: ids })}
                  placeholder="Select domains..."
                  color="blue"
                />

                <MultiSelectDropdown
                  label="Technologies"
                  options={taxonomy.technologies}
                  selectedIds={filters.technology_ids}
                  onChange={(ids) => setFilters({ ...filters, technology_ids: ids })}
                  placeholder="Select technologies..."
                  color="green"
                />

                <MultiSelectDropdown
                  label="Methodologies"
                  options={taxonomy.methodologies}
                  selectedIds={filters.methodology_ids}
                  onChange={(ids) => setFilters({ ...filters, methodology_ids: ids })}
                  placeholder="Select methodologies..."
                  color="purple"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">API Framework</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={filters.api_framework || ''}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        api_framework: e.target.value || undefined,
                      })
                    }
                  >
                    <option value="">All frameworks</option>
                    <option value="FastAPI">FastAPI</option>
                    <option value="Flask">Flask</option>
                    <option value="Express">Express.js</option>
                    <option value="Spring Boot">Spring Boot</option>
                    <option value="Laravel">Laravel</option>
                    <option value="GraphQL">GraphQL</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Repository Features</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={filters.has_microservices === true}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            has_microservices: e.target.checked ? true : undefined,
                          })
                        }
                        className="rounded border-gray-300"
                      />
                      <span>Has Microservices</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={filters.has_tests === true}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            has_tests: e.target.checked ? true : undefined,
                          })
                        }
                        className="rounded border-gray-300"
                      />
                      <span>Has Tests</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={filters.has_docs === true}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            has_docs: e.target.checked ? true : undefined,
                          })
                        }
                        className="rounded border-gray-300"
                      />
                      <span>Has Documentation</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={filters.has_license === true}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            has_license: e.target.checked ? true : undefined,
                          })
                        }
                        className="rounded border-gray-300"
                      />
                      <span>Has License</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Universal Search Results */}
      {universalResults && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Found {(universalResults.projects.length || 0) + (universalResults.collections.length || 0) + (universalResults.documents.length || 0)} total results
            </p>
          </div>

          {/* Projects Section */}
          {universalResults.projects.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Git Projects ({universalResults.projects.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {universalResults.projects.map((item: any) => (
                  <Link key={item.project.id} to={`/projects/${item.project.id}`}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardHeader>
                        <CardTitle className="text-lg">{item.project.name}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {item.project.description || 'No description'}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Collections Section */}
          {universalResults.collections.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Document Collections ({universalResults.collections.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {universalResults.collections.map((item: any) => (
                  <Link key={item.collection.id} to={`/document-library/${item.collection.id}`}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <Folder className="w-5 h-5 text-primary" />
                          <CardTitle className="text-lg">{item.collection.name}</CardTitle>
                        </div>
                        <CardDescription className="line-clamp-2">
                          {item.collection.description || 'No description'}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Documents Section */}
          {universalResults.documents.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Documents ({universalResults.documents.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {universalResults.documents.map((item: any) => (
                  <Link key={item.document.id} to={`/document-library/${item.document.collection_id}`}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <FileText className="w-5 h-5 text-primary" />
                          <CardTitle className="text-lg">{item.document.filename}</CardTitle>
                        </div>
                        <CardDescription className="line-clamp-3">
                          {item.document.ai_summary || 'No summary available'}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {universalResults.projects.length === 0 && universalResults.collections.length === 0 && universalResults.documents.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No results found</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Filtered Project Search Results */}
      {results.length > 0 && !universalResults && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Found {results.length} project{results.length !== 1 ? 's' : ''}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((result) => (
              <Link key={result.project.id} to={`/projects/${result.project.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-lg">{result.project.name}</CardTitle>
                      {result.project.is_public ? (
                        <Badge variant="secondary">Public</Badge>
                      ) : (
                        <Badge variant="outline">Private</Badge>
                      )}
                    </div>
                    <CardDescription className="line-clamp-2">
                      {result.project.description || 'No description provided'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {result.project.technology && (
                        <div className="flex items-center text-gray-600">
                          <TrendingUp className="w-4 h-4 mr-2" />
                          {result.project.technology.name}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {result.project.domains.slice(0, 2).map((domain) => (
                          <Badge key={domain.id} variant="outline" className="text-xs">
                            {domain.name}
                          </Badge>
                        ))}
                        {result.project.domains.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{result.project.domains.length - 2}
                          </Badge>
                        )}
                      </div>
                      {result.matched_documents.length > 0 && (
                        <p className="text-xs text-primary mt-2">
                          {result.matched_documents.length} matching document(s)
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Updated {formatDate(result.project.updated_at)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {!loading && results.length === 0 && !universalResults && query && (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No results found</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

