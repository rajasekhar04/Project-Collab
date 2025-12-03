import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Input } from './ui/Input'
import { Button } from './ui/Button'
import { Search } from 'lucide-react'

interface QuickSearchProps {
  placeholder?: string
  className?: string
}

export default function QuickSearch({ 
  placeholder = "Search projects, documents...",
  className = ""
}: QuickSearchProps) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`)
    }
  }

  return (
    <form onSubmit={handleSearch} className={`flex gap-2 ${className}`}>
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>
      <Button type="submit">
        Search
      </Button>
    </form>
  )
}

