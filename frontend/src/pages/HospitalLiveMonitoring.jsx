import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import EEGWaveform from '../components/EEGWaveform'
import DisorderPanel from '../components/DisorderPanel'
import BandStrengthCard from '../components/BandStrengthCard'
import axios from 'axios'

const HospitalLiveMonitoring = () => {
  const location = useLocation()
  const [electrodeCount] = useState(location.state?.electrodeCount || 8)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [disorders, setDisorders] = useState({})
  const [bandStrengths, setBandStrengths] = useState({})

  const sidebarItems = [
    { path: '/hospital/live-monitoring', label: 'Live Monitoring' },
  ]

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(async () => {
        try {
          const response = await axios.get('/api/hospital/live-monitoring/data', {
            params: { electrode_count: electrodeCount, session_id: sessionId || undefined },
          })
          setDisorders(response.data.disorders)
          setBandStrengths(response.data.band_strengths)
        } catch (error) {
          console.error('Error fetching monitoring data:', error)
        }
      }, 2000)

      return () => clearInterval(interval)
    }
  }, [isMonitoring, electrodeCount, sessionId])

  const handleStart = async () => {
    try {
      const res = await axios.post('/api/hospital/live-monitoring/start', {
        electrode_count: electrodeCount,
      })
      setSessionId(res.data.session_id)
      setIsMonitoring(true)
    } catch (error) {
      console.error('Error starting monitoring:', error)
    }
  }

  const handleStop = async () => {
    try {
      await axios.post('/api/hospital/live-monitoring/stop')
      setIsMonitoring(false)
      setSessionId(null)
    } catch (error) {
      console.error('Error stopping monitoring:', error)
    }
  }

  const handleDownloadReport = async () => {
    try {
      const response = await axios.get('/api/hospital/live-monitoring/report', {
        params: {
          electrode_count: electrodeCount,
          disorders: JSON.stringify(disorders),
          band_strengths: JSON.stringify(bandStrengths),
        },
        responseType: 'blob',
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'medical_report.pdf')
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
            Live Monitoring
          </h1>

          <div className="mb-6">
            <EEGWaveform isActive={isMonitoring} electrodeCount={electrodeCount} />
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <DisorderPanel disorders={disorders} />

              <div className="mt-6">
                <h2 className="text-xl font-semibold text-slate-100 mb-4">
                  Band Strengths
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <BandStrengthCard
                    band="Alpha"
                    strength={bandStrengths.alpha || 0}
                    frequency="8-13 Hz"
                  />
                  <BandStrengthCard
                    band="Beta"
                    strength={bandStrengths.beta || 0}
                    frequency="13-30 Hz"
                  />
                  <BandStrengthCard
                    band="Theta"
                    strength={bandStrengths.theta || 0}
                    frequency="4-8 Hz"
                  />
                  <BandStrengthCard
                    band="Delta"
                    strength={bandStrengths.delta || 0}
                    frequency="0.5-4 Hz"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-slate-100 mb-4">
                  Medical Report
                </h3>
                <button
                  onClick={handleDownloadReport}
                  className="w-full bg-teal-500/90 text-slate-950 py-3 px-6 rounded-lg hover:bg-teal-400 transition-colors font-semibold"
                >
                  Download Medical Report (PDF)
                </button>
              </div>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={handleStart}
              disabled={isMonitoring}
              className="bg-green-600 text-white py-3 px-8 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Start
            </button>
            <button
              onClick={handleStop}
              disabled={!isMonitoring}
              className="bg-red-600 text-white py-3 px-8 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Stop
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HospitalLiveMonitoring
