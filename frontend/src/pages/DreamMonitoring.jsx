import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import EEGWaveform from '../components/EEGWaveform'
import axios from 'axios'

const DreamMonitoring = () => {
  const location = useLocation()
  const [electrodeCount] = useState(location.state?.electrodeCount || 8)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [sleepStages, setSleepStages] = useState({ rem: 0, deep: 0, light: 0 })
  const [dreamData, setDreamData] = useState(null)
  const [showDreamResults, setShowDreamResults] = useState(false)

  const sidebarItems = [
    { path: '/dream/monitoring', label: 'Live Monitoring' },
    { path: '/dream/recorded-eeg', label: 'Recorded EEG' },
  ]

  const getCurrentStage = () => {
    const entries = [
      ['REM', sleepStages.rem],
      ['Deep', sleepStages.deep],
      ['Light', sleepStages.light],
    ]
    entries.sort((a, b) => b[1] - a[1])
    return entries[0]?.[0] || 'Light'
  }
  const currentStage = getCurrentStage()

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(async () => {
        try {
          const response = await axios.get('/api/dream/monitoring/data', {
            params: { electrode_count: electrodeCount },
          })
          setSleepStages(response.data.sleep_stages)

          // Check if deep sleep reached
          if (response.data.sleep_stages.deep > 18) {
            handleStop()
          }
        } catch (error) {
          console.error('Error fetching monitoring data:', error)
        }
      }, 2000)

      return () => clearInterval(interval)
    }
  }, [isMonitoring, electrodeCount])

  const handleStart = async () => {
    try {
      await axios.post('/api/dream/monitoring/start', {
        electrode_count: electrodeCount,
      })
      setIsMonitoring(true)
      setDreamData(null)
      setShowDreamResults(false)
    } catch (error) {
      console.error('Error starting monitoring:', error)
    }
  }

  const handleStop = async () => {
    try {
      setIsMonitoring(false)
      const response = await axios.post('/api/dream/monitoring/stop', null, {
        params: { electrode_count: electrodeCount },
      })
      setDreamData(response.data)
      setShowDreamResults(true)

      // Save to local dream history for dashboard panels.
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
    } catch (error) {
      console.error('Error stopping monitoring:', error)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <div className="flex">
        <Sidebar items={sidebarItems} />
        <div className="flex-1 p-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-6">
            Dream Image Synthesis
          </h1>

          <div className="mb-6">
            <EEGWaveform isActive={isMonitoring} electrodeCount={electrodeCount} />
          </div>

          {isMonitoring && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 mb-6">
              <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
                Current sleep stage
              </div>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold text-slate-100">{currentStage}</div>
                <div className="text-sm text-slate-400">
                  Auto-stops when Deep Sleep is reached
                </div>
              </div>
              <div className="mt-3 text-sm text-slate-400">
                (No stage percentages shown during monitoring.)
              </div>
            </div>
          )}

          {showDreamResults && dreamData && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 mb-6">
              <h2 className="text-2xl font-semibold text-slate-100 mb-4">
                Dream Analysis Results
              </h2>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-slate-100 mb-2">
                  Synthesized Dream Image
                </h3>
                <img
                  src={dreamData.dream_image}
                  alt="Dream visualization"
                  className="max-w-full h-auto rounded-xl border border-slate-800"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-100 mb-2">
                    Dream Topic
                  </h3>
                  <p className="text-2xl font-bold text-teal-300">
                    {dreamData.topic}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-100 mb-2">
                    Confidence Score
                  </h3>
                  <p className="text-2xl font-bold text-teal-300">
                    {(dreamData.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex space-x-4">
            <button
              onClick={handleStart}
              disabled={isMonitoring}
              className="bg-green-600 text-white py-3 px-8 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Start Monitoring
            </button>
            <button
              onClick={handleStop}
              disabled={!isMonitoring}
              className="bg-red-600 text-white py-3 px-8 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Stop & Generate Dream Image
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DreamMonitoring
