import { useState, useRef, useEffect } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { Badge } from './ui/Badge'

interface Option {
  id: number
  name: string
}

interface MultiSelectDropdownProps {
  label: string
  options: Option[]
  selectedIds: number[]
  onChange: (ids: number[]) => void
  placeholder?: string
  color?: 'blue' | 'green' | 'purple'
}

export default function MultiSelectDropdown({
  label,
  options,
  selectedIds,
  onChange,
  placeholder = 'Select...',
  color = 'blue'
}: MultiSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const colorClasses = {
    blue: {
      badge: 'bg-blue-100 text-blue-800',
      checkbox: 'text-blue-600 focus:ring-blue-500',
      hover: 'hover:bg-blue-50'
    },
    green: {
      badge: 'bg-green-100 text-green-800',
      checkbox: 'text-green-600 focus:ring-green-500',
      hover: 'hover:bg-green-50'
    },
    purple: {
      badge: 'bg-purple-100 text-purple-800',
      checkbox: 'text-purple-600 focus:ring-purple-500',
      hover: 'hover:bg-purple-50'
    }
  }

  const colors = colorClasses[color]

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleSelection = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter(selectedId => selectedId !== id))
    } else {
      onChange([...selectedIds, id])
    }
  }

  const clearAll = () => {
    onChange([])
  }

  const selectedOptions = options.filter(opt => selectedIds.includes(opt.id))
  const displayText = selectedIds.length === 0 
    ? placeholder 
    : `${selectedIds.length} selected`

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      
      {/* Dropdown Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className={`text-sm ${selectedIds.length === 0 ? 'text-gray-500' : 'text-gray-900 font-medium'}`}>
            {displayText}
          </span>
          {selectedIds.length > 0 && (
            <div className="flex gap-1 flex-wrap">
              {selectedOptions.slice(0, 2).map(opt => (
                <Badge key={opt.id} className={colors.badge}>
                  {opt.name}
                </Badge>
              ))}
              {selectedIds.length > 2 && (
                <Badge className="bg-gray-200 text-gray-700">
                  +{selectedIds.length - 2}
                </Badge>
              )}
            </div>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-hidden">
          {/* Header with Clear All */}
          {selectedIds.length > 0 && (
            <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <span className="text-xs font-medium text-gray-600">
                {selectedIds.length} item{selectedIds.length !== 1 ? 's' : ''} selected
              </span>
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear all
              </button>
            </div>
          )}

          {/* Options List */}
          <div className="max-h-56 overflow-y-auto">
            {options.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500 text-center">
                No options available
              </div>
            ) : (
              options.map(option => (
                <label
                  key={option.id}
                  className={`flex items-center px-4 py-2 cursor-pointer transition-colors ${colors.hover}`}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(option.id)}
                    onChange={() => toggleSelection(option.id)}
                    className={`w-4 h-4 rounded border-gray-300 ${colors.checkbox}`}
                  />
                  <span className="ml-3 text-sm text-gray-700">
                    {option.name}
                  </span>
                </label>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

