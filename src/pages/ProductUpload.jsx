import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from 'react-query'
import { productsAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Upload as UploadIcon, FileText, X, Sparkles, Cloud, CheckCircle } from 'lucide-react'

const ProductUpload = () => {
  const [file, setFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState('idle')
  const [jobId, setJobId] = useState(null)
  const [importProgress, setImportProgress] = useState(0)
  const navigate = useNavigate()

  const mutation = useMutation(
    ({ formData, onProgress }) => productsAPI.uploadCSV(formData, onProgress),
    {
      onSuccess: (response) => {
        setUploadStatus('uploaded')
        setJobId(response.data.jobId)
        // Start polling for import progress
        pollImportProgress(response.data.jobId)
      },
      onError: (error) => {
        setUploadStatus('idle')
        setUploadProgress(0)
        toast.error(error.response?.data?.message || 'Upload failed')
      }
    }
  )

  const pollImportProgress = async (jobId) => {
    try {
      let eventSource
      try {
        const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://fulfil-backend-1-r6e1.onrender.com'
        const token = localStorage.getItem('token')
        eventSource = new EventSource(`${baseUrl}/api/jobs/${jobId}/progress?token=${token}`)
        
        eventSource.onmessage = (event) => {
          try {
            const status = JSON.parse(event.data)
            
            if (status.error) {
              eventSource.close()
              setUploadStatus('failed')
              toast.error(status.error)
              return
            }
            
            if (status.progress) {
              setImportProgress(status.progress)
            }

            if (status.state === 'completed') {
              eventSource.close()
              setUploadStatus('completed')
              toast.success(`Import completed! ${status.result?.imported || 0} products imported.`)
              setTimeout(() => {
                navigate('/products')
              }, 2000)
            } else if (status.state === 'failed') {
              eventSource.close()
              setUploadStatus('failed')
              toast.error(status.error || 'Import failed')
            }
          } catch (error) {
            console.error('Error parsing SSE data:', error)
          }
        }
        
        eventSource.onerror = (error) => {
          console.error('SSE error:', error)
          eventSource.close()
          // Fallback to polling
          const interval = setInterval(async () => {
            try {
              const status = await productsAPI.getJobStatus(jobId)
              
              if (status.progress) {
                setImportProgress(status.progress)
              }

              if (status.state === 'completed') {
                clearInterval(interval)
                setUploadStatus('completed')
                toast.success(`Import completed! ${status.result?.imported || 0} products imported.`)
                setTimeout(() => {
                  navigate('/products')
                }, 2000)
              } else if (status.state === 'failed') {
                clearInterval(interval)
                setUploadStatus('failed')
                toast.error(status.error || 'Import failed')
              }
            } catch (err) {
              clearInterval(interval)
              setUploadStatus('failed')
              toast.error('Failed to get import status')
            }
          }, 2000)
        }
      } catch (error) {
        toast.error('Failed to start progress tracking')
      }
    } catch (error) {
      toast.error('Failed to start progress tracking')
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFile = (selectedFile) => {
    if (!selectedFile.name.endsWith('.csv')) {
      toast.error('Only CSV files are allowed')
      return
    }

    if (selectedFile.size > 100 * 1024 * 1024) {
      toast.error('File size must be less than 100MB')
      return
    }

    setFile(selectedFile)
  }

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!file) {
      toast.error('Please select a CSV file')
      return
    }

    const formData = new FormData()
    formData.append('file', file)

    setUploadStatus('uploading')
    setUploadProgress(0)

    mutation.mutate({
      formData,
      onProgress: (progress) => {
        setUploadProgress(progress)
        if (progress === 100) {
          setUploadStatus('processing')
        }
      }
    })
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl mb-4 shadow-lg shadow-primary-500/30">
          <Cloud className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Upload CSV Products</h1>
        <p className="text-gray-600 text-lg">Import up to 500,000 products from a CSV file</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-effect rounded-2xl shadow-soft p-8 space-y-6 border border-white/50">
        {/* File Upload Area */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
            <FileText className="w-4 h-4 mr-2 text-primary-600" />
            CSV File
          </label>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
              dragActive
                ? 'border-primary-500 bg-gradient-to-br from-primary-50 to-purple-50 scale-105 shadow-lg'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50/50'
            }`}
          >
            {file ? (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-center">
                  <div className="p-4 bg-gradient-to-br from-primary-100 to-purple-100 rounded-2xl">
                    <FileText className="w-16 h-16 text-primary-600" />
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-lg">{file.name}</p>
                  <p className="text-sm text-gray-500 mt-1">{formatFileSize(file.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="inline-flex items-center px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 mr-1" />
                  Remove file
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="p-6 bg-gradient-to-br from-primary-100 to-purple-100 rounded-2xl">
                    <UploadIcon className="w-16 h-16 text-primary-600" />
                  </div>
                </div>
                <div>
                  <p className="text-base text-gray-700 mb-2">
                    Drag and drop your CSV file here, or{' '}
                    <label className="text-primary-600 hover:text-primary-700 cursor-pointer font-semibold underline decoration-2 underline-offset-2">
                      browse
                      <input
                        type="file"
                        className="hidden"
                        onChange={handleFileInput}
                        accept=".csv"
                      />
                    </label>
                  </p>
                  <p className="text-xs text-gray-500 mt-3">
                    Maximum file size: 100MB | CSV format required
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    Expected columns: SKU, Name, Description, Active
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Upload Progress */}
        {(uploadStatus === 'uploading' || uploadStatus === 'processing' || uploadStatus === 'completed') && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-gray-700 flex items-center">
                {uploadStatus === 'uploading' && (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-600 border-t-transparent mr-2"></div>
                    Uploading file...
                  </>
                )}
                {uploadStatus === 'processing' && (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-purple-600 border-t-transparent mr-2"></div>
                    Processing CSV... ({importProgress} records)
                  </>
                )}
                {uploadStatus === 'completed' && (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    Import complete!
                  </>
                )}
              </span>
              {uploadStatus === 'uploading' && (
                <span className="text-gray-600 font-medium">{uploadProgress}%</span>
              )}
            </div>
            {uploadStatus === 'uploading' && (
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-600 to-purple-600 rounded-full transition-all duration-300 ease-out relative overflow-hidden"
                  style={{ width: `${uploadProgress}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                </div>
              </div>
            )}
            {uploadStatus === 'processing' && (
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-600 to-primary-600 rounded-full animate-pulse relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                </div>
              </div>
            )}
            {uploadStatus === 'completed' && (
              <div className="w-full bg-green-200 rounded-full h-3 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full"></div>
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        <div className="flex items-center justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/products')}
            disabled={mutation.isLoading || uploadStatus === 'processing'}
            className="px-6 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!file || mutation.isLoading || uploadStatus === 'processing' || uploadStatus === 'completed'}
            className="px-8 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 hover:scale-105 font-semibold flex items-center"
          >
            {mutation.isLoading || uploadStatus === 'processing' ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                {uploadStatus === 'processing' ? 'Importing...' : 'Uploading...'}
              </>
            ) : (
              <>
                <UploadIcon className="w-5 h-5 mr-2" />
                Upload & Import
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProductUpload

