import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import axios from 'axios'

const DreamRecordedEEG = () => {
  const location = useLocation()
  const [electrodeCount] = useState(location.state?.electrodeCount || 8)
  const [file, setFile] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [dreamData, setDreamData] = useState(null)

  const sidebarItems = [
    { path: '/dream/monitoring', label: 'Live Monitoring' },
    { path: '/dream/recorded-eeg', label: 'Recorded EEG' },
  ]

  const handleFileChange = (e) => {
    setFile(e.target.files?.[0] || null)
    setError('')
    setDreamData(null)
  }

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select an EEG file to analyze.')
      return
    }

    setAnalyzing(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('electrode_count', electrodeCount)

      const response = await axios.post('/api/dream/recorded-eeg/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      setDreamData(response.data)

      // Save into the same dream history used by the dashboard.
      const snapshot = {
        id: crypto?.randomUUID ? crypto.randomUUID() : `d_${Date.now()}`,
        timestamp: new Date().toISOString(),
        electrodeCount,
        topic: response.data.topic,
        confidence: response.data.confidence,
        dream_image: response.data.dream_image,
      }
      try {
        const raw = localStorage.getItem('dreamHistory')
        const prev = raw ? JSON.parse(raw) : []
        const next = [snapshot, ...(Array.isArray(prev) ? prev : [])].slice(0, 25)
        localStorage.setItem('dreamHistory', JSON.stringify(next))
      } catch (e) {
        console.warn('Unable to save dream history:', e)
      }
    } catch (e) {
      console.error(e)
      setError('Error analyzing file. Please try again.')
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <div className="flex">
        <Sidebar items={sidebarItems} />
        <div className="flex-1 p-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-6">Recorded EEG → Dream Synthesis</h1>

          <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 mb-6">
            <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">Upload</div>
            <label className="block text-sm font-medium text-slate-200 mb-2">EEG file</label>
            <input
              type="file"
              onChange={handleFileChange}
              accept=".csv,.txt,.edf"
              className="w-full px-4 py-2 bg-slate-900/60 border border-slate-700 rounded-lg"
            />

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleAnalyze}
                disabled={analyzing || !file}
                className="bg-teal-500/90 text-slate-950 py-2 px-6 rounded-lg hover:bg-teal-400 transition-colors disabled:opacity-50 font-semibold"
              >
                {analyzing ? 'Analyzing...' : 'Analyze & Generate'}
              </button>
              <div className="text-sm text-slate-400">Electrodes: {electrodeCount}</div>
            </div>

            {error && <div className="mt-4 text-red-400 text-sm">{error}</div>}
          </div>

          {analyzing && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 mb-6">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-400"></div>
                <span className="ml-4 text-lg text-slate-100">Extracting dream features...</span>
              </div>
            </div>
          )}

          {dreamData && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-slate-100 mb-4">Synthesis Result</h2>
              <img
                src={dreamData.dream_image}
                alt="Dream synthesis"
                className="w-full max-w-2xl rounded-xl border border-slate-800"
              />
              <div className="grid md:grid-cols-2 gap-6 mt-6">
                <div>
                  <div className="text-sm text-slate-400">Dream Topic</div>
                  <div className="text-2xl font-bold text-teal-300 mt-1">{dreamData.topic}</div>
                </div>
                <div>
                  <div className="text-sm text-slate-400">Confidence</div>
                  <div className="text-2xl font-bold text-teal-300 mt-1">
                    {(dreamData.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DreamRecordedEEG

