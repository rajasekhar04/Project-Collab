import { useState } from 'react'
import { Input } from './ui/Input'
import { Button } from './ui/Button'
import { X } from 'lucide-react'

interface MultiTaxonomySelectorProps {
  label: string
  selectedIds: number[]
  onChange: (ids: number[]) => void
  customValues: string[]
  onCustomChange?: (values: string[]) => void
  options: Array<{ id: number; name: string }>
  allowCustom?: boolean
}

export default function MultiTaxonomySelector({
  label,
  selectedIds,
  onChange,
  customValues,
  onCustomChange,
  options,
  allowCustom = true,
}: MultiTaxonomySelectorProps) {
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [customInputValue, setCustomInputValue] = useState('')

  const toggleSelection = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((v) => v !== id))
    } else {
      onChange([...selectedIds, id])
    }
  }

  const handleAddCustom = () => {
    if (customInputValue.trim() && onCustomChange) {
      onCustomChange([...customValues, customInputValue.trim()])
      setCustomInputValue('')
      setShowCustomInput(false)
    }
  }

  const handleRemoveCustom = (index: number) => {
    if (onCustomChange) {
      const newValues = customValues.filter((_, i) => i !== index)
      onCustomChange(newValues)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label} (select multiple)</label>
        {allowCustom && !showCustomInput && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowCustomInput(true)}
          >
            + Add Custom
          </Button>
        )}
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => (
          <label key={option.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedIds.includes(option.id)}
              onChange={() => toggleSelection(option.id)}
              className="rounded border-gray-300"
            />
            <span className="text-sm">{option.name}</span>
          </label>
        ))}
      </div>

      {/* Custom values display */}
      {customValues.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {customValues.map((value, index) => (
            <div
              key={index}
              className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-sm"
            >
              <span>{value}</span>
              <button
                type="button"
                onClick={() => handleRemoveCustom(index)}
                className="hover:bg-blue-200 rounded"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Custom input field */}
      {showCustomInput && (
        <div className="mt-2 space-y-2">
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder={`Enter custom ${label.toLowerCase()}...`}
              value={customInputValue}
              onChange={(e) => setCustomInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCustom()}
              className="flex-1"
            />
            <Button type="button" onClick={handleAddCustom} size="sm">
              Add
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCustomInput(false)}
              size="sm"
            >
              Cancel
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            Press Enter or click Add. This will be added to the {label.toLowerCase()} list for future use.
          </p>
        </div>
      )}
    </div>
  )
}

