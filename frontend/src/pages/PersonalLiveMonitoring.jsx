import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import EEGWaveform from '../components/EEGWaveform'
import SleepStageCard from '../components/SleepStageCard'
import DisorderPanel from '../components/DisorderPanel'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import axios from 'axios'

const PersonalLiveMonitoring = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [electrodeCount] = useState(location.state?.electrodeCount || 8)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [sleepStages, setSleepStages] = useState({ rem: 0, deep: 0, light: 0 })
  const [disorders, setDisorders] = useState({})
  const [sleepScore, setSleepScore] = useState(0)
  const [timeline, setTimeline] = useState([])

  const sidebarItems = [
    { path: '/personal/live-monitoring', label: 'Live Monitoring' },
    { path: '/personal/recorded-eeg', label: 'Recorded EEG' },
  ]

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(async () => {
        try {
          const response = await axios.get('/api/personal/live-monitoring/data', {
            params: { electrode_count: electrodeCount, session_id: sessionId || undefined },
          })
          setSleepStages(response.data.sleep_stages)
          setDisorders(response.data.disorders)
          setSleepScore(response.data.sleep_score)
          setTimeline(response.data.timeline)
        } catch (error) {
          console.error('Error fetching monitoring data:', error)
        }
      }, 2000) // Update every 2 seconds

      return () => clearInterval(interval)
    }
  }, [isMonitoring, electrodeCount, sessionId])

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
  const stageColor =
    currentStage === 'Deep'
      ? '#2dd4bf'
      : currentStage === 'REM'
        ? '#60a5fa'
        : '#a78bfa'

  const handleStart = async () => {
    try {
      const res = await axios.post('/api/personal/live-monitoring/start', {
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
      await axios.post('/api/personal/live-monitoring/stop')
      setIsMonitoring(false)
      setSessionId(null)

      // Save a snapshot into local history for the dashboard.
      const snapshot = {
        id: crypto?.randomUUID ? crypto.randomUUID() : `s_${Date.now()}`,
        timestamp: new Date().toISOString(),
        electrodeCount,
        currentStage,
        sleepStages,
        disorders,
        sleepScore,
      }
      try {
        const raw = localStorage.getItem('personalHistory')
        const prev = raw ? JSON.parse(raw) : []
        const next = [snapshot, ...(Array.isArray(prev) ? prev : [])].slice(0, 25)
        localStorage.setItem('personalHistory', JSON.stringify(next))
      } catch (e) {
        console.warn('Unable to save personal history:', e)
      }
    } catch (error) {
      console.error('Error stopping monitoring:', error)
    }
  }

  const handleDownloadReport = async () => {
    try {
      const response = await axios.get('/api/personal/live-monitoring/report', {
        params: {
          electrode_count: electrodeCount,
          sleep_stages: JSON.stringify(sleepStages),
          disorders: JSON.stringify(disorders),
          sleep_score: sleepScore,
        },
        responseType: 'blob',
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'sleep_report.pdf')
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
              <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
                <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
                  Current sleep stage
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-slate-100">{currentStage}</div>
                  <div
                    className="px-3 py-1 rounded-full text-xs font-semibold border"
                    style={{
                      borderColor: `${stageColor}55`,
                      color: stageColor,
                      background: `${stageColor}14`,
                    }}
                  >
                    {isMonitoring ? 'Live' : 'Idle'}
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <SleepStageCard stage="REM" color="#60a5fa" isActive={currentStage === 'REM'} showPercentage={false} />
                  <SleepStageCard stage="Deep" color="#2dd4bf" isActive={currentStage === 'Deep'} showPercentage={false} />
                  <SleepStageCard stage="Light" color="#a78bfa" isActive={currentStage === 'Light'} showPercentage={false} />
                </div>
              </div>

              <div className="mt-6 bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
                <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
                  Sleep quality
                </div>
                <div className="text-4xl font-bold text-teal-300">
                  {sleepScore.toFixed(1)}/100
                </div>
                <div className="text-sm text-slate-400 mt-2">
                  Updates every ~2 seconds during monitoring.
                </div>
              </div>
            </div>

            <div>
              <DisorderPanel disorders={disorders} />

              <div className="mt-6 bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
                <button
                  onClick={handleDownloadReport}
                  className="w-full bg-teal-500/90 text-slate-950 py-3 px-6 rounded-lg hover:bg-teal-400 transition-colors font-semibold"
                >
                  Download Report (PDF)
                </button>
              </div>
            </div>
          </div>

          {timeline.length > 0 && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 mb-6">
              <h2 className="text-xl font-semibold text-slate-100 mb-4">
                Timeline Graph (90 min simulation)
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={timeline.map((d) => {
                    const map = { Light: 1, Deep: 2, REM: 3 }
                    return { ...d, stageValue: map[d.stage] ?? 0 }
                  })}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis
                    dataKey="timestamp"
                    tick={{ fill: 'rgba(148,163,184,0.8)', fontSize: 10 }}
                    tickFormatter={(v) => new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  />
                  <YAxis
                    domain={[0, 3]}
                    ticks={[1, 2, 3]}
                    tick={{ fill: 'rgba(148,163,184,0.8)', fontSize: 11 }}
                    tickFormatter={(v) => (v === 1 ? 'Light' : v === 2 ? 'Deep' : 'REM')}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(2,6,23,0.9)',
                      border: '1px solid rgba(148,163,184,0.2)',
                      borderRadius: 12,
                      color: '#e5e7eb',
                    }}
                    formatter={(value) => (value === 1 ? 'Light' : value === 2 ? 'Deep' : 'REM')}
                    labelFormatter={(v) => new Date(v).toLocaleString()}
                  />
                  <Line
                    type="monotone"
                    dataKey="stageValue"
                    stroke="rgba(45,212,191,0.9)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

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

export default PersonalLiveMonitoring
