import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card'
import { Sparkles } from 'lucide-react'

interface BeautifulAIAnalysisProps {
  content: string
  title?: string
  description?: string
}

export default function BeautifulAIAnalysis({
  content,
  title = 'AI Analysis',
  description = 'Automated insights and recommendations',
}: BeautifulAIAnalysisProps) {
  // Parse markdown-like content
  const renderContent = (text: string) => {
    if (!text) return []
    
    const lines = text.split('\n')
    const elements: JSX.Element[] = []
    
    lines.forEach((line, idx) => {
      const originalLine = line
      line = line.trim()
      
      if (!line) {
        elements.push(<div key={`space-${idx}`} className="h-2" />)
        return
      }

      // Numbered/lettered section headers (## 1. Repository Metadata or ## a. Folder Structure)
      if (line.startsWith('## ')) {
        const headerText = line.substring(3).trim()
        elements.push(
          <h2 key={idx} className="text-xl font-bold text-blue-700 mt-6 mb-3 pb-2 border-b-2 border-blue-200">
            {headerText}
          </h2>
        )
        return
      }

      // Subheaders with emoji or **Header:** format
      if (line.startsWith('**') && line.includes(':**')) {
        // Handle **Header:** format (like **Architecture Type:** Docker Compose)
        const parts = line.split(':**')
        const headerPart = parts[0].replace(/^\*\*/, '').trim()
        const contentPart = parts[1] ? parts[1].trim() : ''
        
        elements.push(
          <p key={idx} className="text-gray-800 leading-relaxed mb-2 mt-3">
            <strong className="font-bold text-blue-600">{headerPart}:</strong>
            <span className="text-gray-900 ml-2">{contentPart}</span>
          </p>
        )
        return
      }

      // Bold text (**text**)
      if (line.includes('**')) {
        const parts = line.split('**')
        const rendered = parts.map((part, i) => {
          if (i % 2 === 1) {
            return <strong key={i} className="font-semibold text-gray-900">{part}</strong>
          }
          return <span key={i}>{part}</span>
        })
        elements.push(
          <p key={idx} className="text-gray-800 leading-relaxed mb-2">
            {rendered}
          </p>
        )
        return
      }

      // Bullet points (•)
      if (line.startsWith('•') || line.startsWith('-')) {
        const text = line.substring(1).trim()
        elements.push(
          <div key={idx} className="flex items-start gap-2 ml-2 mb-1.5">
            <span className="text-blue-600 mt-1.5">●</span>
            <p className="text-gray-800 leading-relaxed flex-1">{formatInlineStyles(text)}</p>
          </div>
        )
        return
      }

      // Numbered lists (1.)
      if (/^\d+\./.test(line) && !line.match(/^## \d+\./)) {
        const match = line.match(/^(\d+)\.\s*(.*)/)
        if (match) {
          const [, number, text] = match
          elements.push(
            <div key={idx} className="flex items-start gap-2 ml-2 mb-1.5">
              <span className="text-blue-600 font-semibold min-w-[24px]">{number}.</span>
              <p className="text-gray-800 leading-relaxed flex-1">{formatInlineStyles(text)}</p>
            </div>
          )
          return
        }
      }

      // Check marks (✓)
      if (line.includes('✓') || line.includes('✅')) {
        elements.push(
          <div key={idx} className="flex items-start gap-2 ml-2 mb-1">
            <span className="text-green-600">✓</span>
            <p className="text-gray-800 leading-relaxed">{line.replace(/[✓✅]\s*/, '')}</p>
          </div>
        )
        return
      }

      // Regular paragraph
      elements.push(
        <p key={idx} className="text-gray-800 leading-relaxed mb-2">
          {formatInlineStyles(line)}
        </p>
      )
    })

    return elements
  }

  const formatInlineStyles = (text: string) => {
    // Handle bold
    if (text.includes('**')) {
      const parts = text.split('**')
      return parts.map((part, i) => {
        if (i % 2 === 1) {
          return <strong key={i} className="font-semibold text-gray-900">{part}</strong>
        }
        return <span key={i}>{part}</span>
      })
    }
    return text
  }

  const getEmojiForHeader = (text: string) => {
    if (text.includes('Overview')) return '📊'
    if (text.includes('Technology') || text.includes('Stack')) return '💻'
    if (text.includes('Quality')) return '✅'
    if (text.includes('Activity') || text.includes('Commit')) return '🔄'
    if (text.includes('Goal') || text.includes('Purpose')) return '🎯'
    if (text.includes('Document')) return '📋'
    if (text.includes('Highlight')) return '💡'
    if (text.includes('Detail') || text.includes('Important')) return '🔍'
    if (text.includes('Recommendation')) return '✨'
    return ''
  }

  return (
    <Card className="border-l-4 border-l-blue-600 bg-gradient-to-br from-white to-blue-50/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-800">
          <Sparkles className="w-5 h-5 text-blue-600" />
          {title}
        </CardTitle>
        {description && (
          <CardDescription className="text-gray-600">{description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm max-w-none">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            {renderContent(content)}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

