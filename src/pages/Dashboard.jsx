import { useQuery } from 'react-query'
import { documentsAPI } from '../services/api'
import { FileText, Upload, Clock, CheckCircle, TrendingUp, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

const Dashboard = () => {
  const { data, isLoading } = useQuery('documents', () => documentsAPI.getAll({ limit: 5 }))

  const stats = [
    {
      name: 'Total Documents',
      value: data?.data?.pagination?.total || 0,
      icon: FileText,
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-50 to-cyan-50',
      textColor: 'text-blue-600'
    },
    {
      name: 'Completed',
      value: data?.data?.documents?.filter(d => d.status === 'completed').length || 0,
      icon: CheckCircle,
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-50 to-emerald-50',
      textColor: 'text-green-600'
    },
    {
      name: 'Processing',
      value: data?.data?.documents?.filter(d => d.status === 'parsing').length || 0,
      icon: Clock,
      gradient: 'from-yellow-500 to-orange-500',
      bgGradient: 'from-yellow-50 to-orange-50',
      textColor: 'text-yellow-600'
    }
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome Back! 👋
          </h1>
          <p className="text-gray-600 text-lg">Manage and analyze your documents with ease</p>
        </div>
        <Link
          to="/upload"
          className="group flex items-center px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 hover:scale-105"
        >
          <Upload className="w-5 h-5 mr-2 group-hover:animate-bounce" />
          Upload Document
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div 
              key={stat.name} 
              className={`bg-gradient-to-br ${stat.bgGradient} rounded-2xl shadow-soft p-6 hover-lift border border-white/50 animate-slide-up`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.name}</p>
                  <p className={`text-4xl font-bold ${stat.textColor} mt-2`}>{stat.value}</p>
                </div>
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.gradient} shadow-lg`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-xs text-gray-500">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>All time</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Documents */}
      <div className="glass-effect rounded-2xl shadow-soft overflow-hidden border border-white/50">
        <div className="p-6 border-b border-gray-200/50 bg-gradient-to-r from-gray-50 to-transparent">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Recent Documents</h2>
          </div>
        </div>
        <div className="p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600"></div>
              <p className="text-gray-500 mt-4">Loading documents...</p>
            </div>
          ) : data?.data?.documents?.length > 0 ? (
            <div className="space-y-3">
              {data.data.documents.map((doc, index) => (
                <Link
                  key={doc._id}
                  to={`/documents/${doc._id}`}
                  className="group block p-5 border border-gray-200/50 rounded-xl hover:border-primary-300 hover:bg-gradient-to-r hover:from-primary-50/50 hover:to-purple-50/30 transition-all duration-300 hover-lift"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="p-3 bg-gradient-to-br from-primary-100 to-purple-100 rounded-xl group-hover:from-primary-200 group-hover:to-purple-200 transition-colors">
                        <FileText className="w-6 h-6 text-primary-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                          {doc.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1 flex items-center space-x-2">
                          <span>{format(new Date(doc.createdAt), 'MMM dd, yyyy')}</span>
                          <span>•</span>
                          <span className="px-2 py-0.5 bg-gray-100 rounded-md text-xs">{doc.fileType}</span>
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-4 py-2 rounded-full text-xs font-semibold shadow-sm ${
                        doc.status === 'completed'
                          ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border border-green-200'
                          : doc.status === 'parsing'
                          ? 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-700 border border-yellow-200 animate-pulse-slow'
                          : doc.status === 'failed'
                          ? 'bg-gradient-to-r from-red-100 to-pink-100 text-red-700 border border-red-200'
                          : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-100 to-purple-100 rounded-2xl mb-6">
                <FileText className="w-10 h-10 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No documents yet</h3>
              <p className="text-gray-500 mb-6">Get started by uploading your first document</p>
              <Link
                to="/upload"
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-primary-500/30 hover:shadow-xl hover:scale-105"
              >
                <Upload className="w-5 h-5 mr-2" />
                Upload Your First Document
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard

