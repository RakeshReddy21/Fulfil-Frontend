import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { webhooksAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Webhook as WebhookIcon, Plus, Edit, Trash2, Play, CheckCircle, XCircle, Clock, Globe } from 'lucide-react'

const Webhooks = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [testingId, setTestingId] = useState(null)

  const { data, isLoading } = useQuery('webhooks', async () => {
    const response = await webhooksAPI.getAll()
    return response.data
  })
  const webhooks = Array.isArray(data) ? data : []

  const deleteMutation = useMutation(
    (id) => webhooksAPI.delete(id),
    {
      onSuccess: () => {
        toast.success('Webhook deleted successfully')
        queryClient.invalidateQueries('webhooks')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete webhook')
      }
    }
  )

  const testMutation = useMutation(
    (id) => webhooksAPI.test(id),
    {
      onSuccess: (data) => {
        if (data.success) {
          toast.success(`Webhook test successful! Status: ${data.statusCode}, Response time: ${data.responseTime}ms`)
        } else {
          toast.error(`Webhook test failed: ${data.error}`)
        }
        queryClient.invalidateQueries('webhooks')
        setTestingId(null)
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to test webhook')
        setTestingId(null)
      }
    }
  )

  const handleDelete = async (id, url) => {
    if (window.confirm(`Are you sure you want to delete webhook "${url}"?`)) {
      deleteMutation.mutate(id)
    }
  }

  const handleTest = (id) => {
    setTestingId(id)
    testMutation.mutate(id)
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
            <WebhookIcon className="w-10 h-10 mr-3 text-primary-600" />
            Webhooks
          </h1>
          <p className="text-gray-600">Configure webhooks to receive notifications</p>
        </div>
        <button
          onClick={() => navigate('/webhooks/new')}
          className="px-6 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Webhook
        </button>
      </div>

      {/* Webhooks List */}
      <div className="glass-effect rounded-2xl shadow-soft border border-white/50 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading webhooks...</p>
          </div>
        ) : webhooks.length === 0 ? (
          <div className="p-12 text-center">
            <WebhookIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No webhooks configured</p>
            <button
              onClick={() => navigate('/webhooks/new')}
              className="mt-4 px-6 py-2 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all duration-300"
            >
              Add Your First Webhook
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {webhooks.map((webhook) => (
              <div key={webhook._id} className="p-6 hover:bg-gray-50/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <Globe className="w-5 h-5 text-primary-600" />
                      <a
                        href={webhook.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-semibold text-primary-600 hover:text-primary-700 hover:underline"
                      >
                        {webhook.url}
                      </a>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                        webhook.enabled
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {webhook.enabled ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Enabled
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 mr-1" />
                            Disabled
                          </>
                        )}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Event Type</p>
                        <p className="text-sm font-medium text-gray-900">{webhook.eventType}</p>
                      </div>
                      {webhook.lastTriggered && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Last Triggered</p>
                          <p className="text-sm font-medium text-gray-900 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(webhook.lastTriggered).toLocaleString()}
                          </p>
                        </div>
                      )}
                      {webhook.lastResponseCode && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Last Response</p>
                          <p className="text-sm font-medium text-gray-900">
                            {webhook.lastResponseCode} {webhook.lastResponseTime ? `(${webhook.lastResponseTime}ms)` : ''}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleTest(webhook._id)}
                      disabled={testingId === webhook._id}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Test webhook"
                    >
                      {testingId === webhook._id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-600 border-t-transparent"></div>
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => navigate(`/webhooks/${webhook._id}/edit`)}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(webhook._id, webhook.url)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Webhooks

