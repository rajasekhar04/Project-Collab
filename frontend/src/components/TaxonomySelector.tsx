import { useState } from 'react'
import { Input } from './ui/Input'

interface TaxonomySelectorProps {
  label: string
  value: string | number
  onChange: (value: string | number) => void
  onCustomChange?: (value: string) => void
  options: Array<{ id: number; name: string }>
  placeholder?: string
  allowCustom?: boolean
}

export default function TaxonomySelector({
  label,
  value,
  onChange,
  onCustomChange,
  options,
  placeholder = 'Select...',
  allowCustom = true,
}: TaxonomySelectorProps) {
  const [showCustom, setShowCustom] = useState(false)
  const [customValue, setCustomValue] = useState('')

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = e.target.value
    if (selectedValue === 'other' && allowCustom) {
      setShowCustom(true)
      onChange('')
    } else {
      setShowCustom(false)
      setCustomValue('')
      onChange(selectedValue)
    }
  }

  const handleCustomInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCustomValue(value)
    if (onCustomChange) {
      onCustomChange(value)
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>
      <select
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        value={showCustom ? 'other' : value}
        onChange={handleSelectChange}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
        {allowCustom && (
          <option value="other">Other (Specify...)</option>
        )}
      </select>
      
      {showCustom && (
        <div className="mt-2">
          <Input
            type="text"
            placeholder={`Enter custom ${label.toLowerCase()}...`}
            value={customValue}
            onChange={handleCustomInputChange}
            className="w-full"
          />
          <p className="text-xs text-gray-500 mt-1">
            This will be added to the {label.toLowerCase()} list for future use
          </p>
        </div>
      )}
    </div>
  )
}

