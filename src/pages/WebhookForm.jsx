import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { webhooksAPI } from '../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, Webhook as WebhookIcon, Sparkles, Globe } from 'lucide-react'

const WebhookForm = () => {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    url: '',
    eventType: 'product.created',
    enabled: true,
    secret: ''
  })

  const { data: webhook, isLoading } = useQuery(
    ['webhook', id],
    () => webhooksAPI.getById(id),
    {
      enabled: isEdit,
      onSuccess: (data) => {
        setFormData({
          url: data.url || '',
          eventType: data.eventType || 'product.created',
          enabled: data.enabled !== undefined ? data.enabled : true,
          secret: data.secret || ''
        })
      }
    }
  )

  const mutation = useMutation(
    (data) => isEdit ? webhooksAPI.update(id, data) : webhooksAPI.create(data),
    {
      onSuccess: () => {
        toast.success(`Webhook ${isEdit ? 'updated' : 'created'} successfully!`)
        queryClient.invalidateQueries('webhooks')
        navigate('/webhooks')
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} webhook`)
      }
    }
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(formData)
  }

  if (isEdit && isLoading) {
    return (
      <div className="max-w-2xl mx-auto p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading webhook...</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
            <WebhookIcon className="w-10 h-10 mr-3 text-primary-600" />
            {isEdit ? 'Edit Webhook' : 'Create Webhook'}
          </h1>
          <p className="text-gray-600">{isEdit ? 'Update webhook configuration' : 'Configure a new webhook endpoint'}</p>
        </div>
        <button
          onClick={() => navigate('/webhooks')}
          className="px-4 py-2 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="glass-effect rounded-2xl shadow-soft p-8 space-y-6 border border-white/50">
        <div>
          <label htmlFor="url" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
            <Globe className="w-4 h-4 mr-2 text-primary-600" />
            Webhook URL <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            id="url"
            type="url"
            required
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value.trim() })}
            className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-white/50 backdrop-blur-sm"
            placeholder="https://example.com/webhook"
          />
        </div>

        <div>
          <label htmlFor="eventType" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
            <Sparkles className="w-4 h-4 mr-2 text-primary-600" />
            Event Type <span className="text-red-500 ml-1">*</span>
          </label>
          <select
            id="eventType"
            required
            value={formData.eventType}
            onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
            className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-white/50 backdrop-blur-sm"
          >
            <option value="product.created">Product Created</option>
            <option value="product.updated">Product Updated</option>
            <option value="product.deleted">Product Deleted</option>
            <option value="product.bulk_import">Product Bulk Import</option>
            <option value="document.uploaded">Document Uploaded</option>
          </select>
        </div>

        <div>
          <label htmlFor="secret" className="block text-sm font-semibold text-gray-700 mb-2">
            Secret (Optional)
          </label>
          <input
            id="secret"
            type="text"
            value={formData.secret}
            onChange={(e) => setFormData({ ...formData, secret: e.target.value })}
            className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-white/50 backdrop-blur-sm"
            placeholder="Webhook secret for authentication"
          />
          <p className="mt-1 text-xs text-gray-500">Optional secret sent in X-Webhook-Secret header</p>
        </div>

        <div>
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.enabled}
              onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
              className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <span className="text-sm font-semibold text-gray-700">Webhook is enabled</span>
          </label>
        </div>

        <div className="flex items-center justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/webhooks')}
            className="px-6 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isLoading}
            className="px-8 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 hover:scale-105 font-semibold flex items-center"
          >
            {mutation.isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                {isEdit ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                {isEdit ? 'Update Webhook' : 'Create Webhook'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default WebhookForm


