import { useParams, Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { documentsAPI } from '../services/api'
import { ArrowLeft, Download, FileText, Calendar, Sparkles } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const DocumentDetail = () => {
  const { id } = useParams()
  const { data, isLoading } = useQuery(['document', id], () => documentsAPI.getById(id))

  const handleDownload = async () => {
    try {
      const response = await documentsAPI.download(id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', data?.data?.document?.originalName)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Download started')
    } catch (error) {
      toast.error('Failed to download document')
    }
  }

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    )
  }

  const document = data?.data?.document

  if (!document) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Document not found</p>
        <Link to="/documents" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
          Back to Documents
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <Link
          to="/documents"
          className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Documents
        </Link>
        <button
          onClick={handleDownload}
          className="flex items-center px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-primary-500/30 hover:shadow-xl hover:scale-105 font-semibold"
        >
          <Download className="w-5 h-5 mr-2" />
          Download
        </button>
      </div>

      <div className="glass-effect rounded-2xl shadow-soft p-8 border border-white/50">
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-4 bg-gradient-to-br from-primary-100 to-purple-100 rounded-2xl shadow-md">
              <FileText className="w-10 h-10 text-primary-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{document.title}</h1>
              <p className="text-gray-500 text-lg">{document.originalName}</p>
            </div>
          </div>
          <span
            className={`px-4 py-2 rounded-full text-sm font-semibold shadow-sm ${
              document.status === 'completed'
                ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border border-green-200'
                : document.status === 'parsing'
                ? 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-700 border border-yellow-200 animate-pulse-slow'
                : document.status === 'failed'
                ? 'bg-gradient-to-r from-red-100 to-pink-100 text-red-700 border border-red-200'
                : 'bg-gray-100 text-gray-700 border border-gray-200'
            }`}
          >
            {document.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="flex items-center space-x-3 p-4 bg-gradient-to-br from-gray-50 to-primary-50/30 rounded-xl border border-gray-200/50">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Calendar className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Uploaded</p>
              <p className="font-semibold text-gray-900 mt-1">
                {format(new Date(document.createdAt), 'MMMM dd, yyyy HH:mm')}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 bg-gradient-to-br from-gray-50 to-purple-50/30 rounded-xl border border-gray-200/50">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FileText className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">File Type</p>
              <p className="font-semibold text-gray-900 mt-1">{document.fileType}</p>
            </div>
          </div>
        </div>

        {document.parsedContent && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-primary-600" />
              Parsed Content
            </h2>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-6 max-h-96 overflow-y-auto border border-gray-200/50 shadow-inner">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                {document.parsedContent}
              </pre>
            </div>
          </div>
        )}

        {document.extractedData && Object.keys(document.extractedData).length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-primary-600" />
              Extracted Data
            </h2>
            <div className="bg-gradient-to-br from-primary-50/50 to-purple-50/30 rounded-xl p-6 border border-primary-200/50">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono">
                {JSON.stringify(document.extractedData, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DocumentDetail

