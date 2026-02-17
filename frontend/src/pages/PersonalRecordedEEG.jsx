import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import DisorderPanel from '../components/DisorderPanel'
import axios from 'axios'

const PersonalRecordedEEG = () => {
  const location = useLocation()
  const [electrodeCount] = useState(location.state?.electrodeCount || 8)
  const [file, setFile] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [disorders, setDisorders] = useState(null)
  const [error, setError] = useState('')

  const sidebarItems = [
    { path: '/personal/live-monitoring', label: 'Live Monitoring' },
    { path: '/personal/recorded-eeg', label: 'Recorded EEG' },
  ]

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
    setDisorders(null)
    setError('')
  }

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a file')
      return
    }

    setAnalyzing(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('electrode_count', electrodeCount)

      const response = await axios.post(
        '/api/personal/recorded-eeg/analyze',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )

      setDisorders(response.data.disorders)
    } catch (err) {
      setError('Error analyzing file. Please try again.')
      console.error(err)
    } finally {
      setAnalyzing(false)
    }
  }

  const handleDownloadReport = async () => {
    if (!disorders) return

    try {
      const response = await axios.get('/api/personal/recorded-eeg/report', {
        params: {
          electrode_count: electrodeCount,
          disorders: JSON.stringify(disorders),
        },
        responseType: 'blob',
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'eeg_analysis_report.pdf')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      console.error('Error downloading report:', error)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <div className="flex">
        <Sidebar items={sidebarItems} />
        <div className="flex-1 p-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-6">
            Recorded EEG Analysis
          </h1>

          <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 mb-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Upload EEG File
              </label>
              <input
                type="file"
                onChange={handleFileChange}
                accept=".csv,.txt,.edf"
                className="w-full px-4 py-2 bg-slate-900/60 border border-slate-700 rounded-lg"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={analyzing || !file}
              className="bg-teal-500/90 text-slate-950 py-2 px-6 rounded-lg hover:bg-teal-400 transition-colors disabled:opacity-50 font-semibold"
            >
              {analyzing ? 'Analyzing...' : 'Analyze'}
            </button>

            {error && (
              <div className="mt-4 text-red-400 text-sm">{error}</div>
            )}
          </div>

          {analyzing && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 mb-6">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-400"></div>
                <span className="ml-4 text-lg text-slate-100">
                  Analyzing EEG data...
                </span>
              </div>
            </div>
          )}

          {disorders && (
            <div className="space-y-6">
              <DisorderPanel disorders={disorders} />

              <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
                <button
                  onClick={handleDownloadReport}
                  className="w-full bg-teal-500/90 text-slate-950 py-3 px-6 rounded-lg hover:bg-teal-400 transition-colors font-semibold"
                >
                  Download PDF Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PersonalRecordedEEG
