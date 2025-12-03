import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card'
import { Button } from './ui/Button'
import { FileText, ChevronDown, ChevronUp } from 'lucide-react'

interface ReadmeViewerProps {
  content: string
  projectName?: string
}

export default function ReadmeViewer({ content, projectName }: ReadmeViewerProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const isLongReadme = content.length > 3000

  if (!content) {
    return null
  }

  return (
    <Card className="border-l-4 border-l-green-600 bg-gradient-to-br from-white to-green-50/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-green-600" />
            <CardTitle className="text-green-800">README.md</CardTitle>
          </div>
          {isLongReadme && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-green-700 hover:text-green-800"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-4 h-4 mr-1" />
                  Collapse
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4 mr-1" />
                  Expand
                </>
              )}
            </Button>
          )}
        </div>
        <CardDescription className="text-gray-600">
          {projectName ? `Documentation for ${projectName}` : 'Project documentation and setup instructions'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className={`
            bg-white rounded-lg p-6 shadow-sm border border-gray-200
            ${!isExpanded && isLongReadme ? 'max-h-96 overflow-hidden relative' : ''}
          `}
        >
          <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-h1:text-2xl prose-h1:font-bold prose-h1:mb-4 prose-h1:pb-2 prose-h1:border-b prose-h1:border-gray-200 prose-h2:text-xl prose-h2:font-semibold prose-h2:mt-6 prose-h2:mb-3 prose-h3:text-lg prose-h3:font-semibold prose-h3:mt-4 prose-h3:mb-2 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline prose-code:text-pink-600 prose-code:bg-gray-100 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:rounded-lg prose-pre:p-4 prose-pre:overflow-x-auto prose-ul:list-disc prose-ul:pl-6 prose-ul:my-3 prose-ol:list-decimal prose-ol:pl-6 prose-ol:my-3 prose-li:text-gray-700 prose-li:my-1 prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-gray-600 prose-table:w-full prose-table:border-collapse prose-th:border prose-th:border-gray-300 prose-th:bg-gray-100 prose-th:p-2 prose-th:text-left prose-td:border prose-td:border-gray-300 prose-td:p-2 prose-strong:text-gray-900 prose-strong:font-semibold prose-img:rounded-lg prose-img:shadow-md">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content}
            </ReactMarkdown>
          </div>
          
          {!isExpanded && isLongReadme && (
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent flex items-end justify-center pb-4">
              <Button
                onClick={() => setIsExpanded(true)}
                variant="outline"
                size="sm"
                className="shadow-md"
              >
                <ChevronDown className="w-4 h-4 mr-1" />
                Show More
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

