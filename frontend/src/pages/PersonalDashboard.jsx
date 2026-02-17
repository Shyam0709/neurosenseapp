import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import axios from 'axios'

const PersonalDashboard = () => {
  const [electrodeCount, setElectrodeCount] = useState(8)
  const [history, setHistory] = useState([])
  const navigate = useNavigate()

  const sidebarItems = [
    { path: '/personal/live-monitoring', label: 'Live Monitoring' },
    { path: '/personal/recorded-eeg', label: 'Recorded EEG' },
  ]

  useEffect(() => {
    try {
      const raw = localStorage.getItem('personalHistory')
      const parsed = raw ? JSON.parse(raw) : []
      const arr = Array.isArray(parsed) ? parsed : []
      if (arr.length === 0) {
        const now = Date.now()
        const seed = [
          {
            id: `seed_${now}`,
            timestamp: new Date(now - 1000 * 60 * 60 * 6).toISOString(),
            electrodeCount: 8,
            currentStage: 'Light',
            sleepStages: { rem: 22.1, deep: 16.8, light: 61.1 },
            disorders: { insomnia: 0.18, sleep_apnea: 0.09, restless_legs: 0.12, narcolepsy: 0.04 },
            sleepScore: 78.6,
          },
          {
            id: `seed_${now + 1}`,
            timestamp: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
            electrodeCount: 12,
            currentStage: 'Deep',
            sleepStages: { rem: 24.0, deep: 19.1, light: 56.9 },
            disorders: { insomnia: 0.12, sleep_apnea: 0.07, restless_legs: 0.08, narcolepsy: 0.03 },
            sleepScore: 84.2,
          },
        ]
        localStorage.setItem('personalHistory', JSON.stringify(seed))
        setHistory(seed)
      } else {
        setHistory(arr)
      }
    } catch {
      setHistory([])
    }
  }, [])

  const lastSession = useMemo(() => (history?.length ? history[0] : null), [history])

  const handleNavigation = (path) => {
    navigate(path, { state: { electrodeCount } })
  }

  const handleDownloadSessionReport = async (session) => {
    try {
      const response = await axios.get('/api/personal/live-monitoring/report', {
        params: {
          electrode_count: session.electrodeCount,
          sleep_stages: JSON.stringify(session.sleepStages),
          disorders: JSON.stringify(session.disorders),
          sleep_score: session.sleepScore,
        },
        responseType: 'blob',
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `sleep_report_${session.timestamp}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (e) {
      console.error('Error downloading report:', e)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <div className="flex">
        <Sidebar items={sidebarItems} />
        <div className="flex-1 p-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-6">
            Personal Dashboard
          </h1>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-lg">
              <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
                Config
              </div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
              Number of Electrodes
              </label>
              <input
                type="number"
                min="1"
                max="64"
                value={electrodeCount}
                onChange={(e) => setElectrodeCount(parseInt(e.target.value))}
                className="px-4 py-2 bg-slate-900/60 border border-slate-700 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-transparent outline-none w-32"
              />
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-lg">
              <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
                Latest session
              </div>
              <div className="text-sm text-slate-300">Sleep quality</div>
              <div className="text-4xl font-bold text-teal-300 mt-2">
                {lastSession ? `${lastSession.sleepScore.toFixed(1)}/100` : '—'}
              </div>
              <div className="text-sm text-slate-400 mt-2">
                {lastSession ? `Stage: ${lastSession.currentStage}` : 'No sessions yet'}
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-lg">
              <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
                Reports
              </div>
              <div className="text-sm text-slate-300">
                Download PDF reports from your recent sessions.
              </div>
              <div className="text-sm text-slate-400 mt-2">
                Tip: Run a live session and press Stop to store it.
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div
              onClick={() => handleNavigation('/personal/live-monitoring')}
              className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 cursor-pointer hover:border-teal-500/40 hover:shadow-xl transition"
            >
              <h2 className="text-2xl font-bold text-slate-100 mb-2">
                Live Monitoring
              </h2>
              <p className="text-slate-300">
                Real-time sleep stage analysis and monitoring
              </p>
            </div>

            <div
              onClick={() => handleNavigation('/personal/recorded-eeg')}
              className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 cursor-pointer hover:border-teal-500/40 hover:shadow-xl transition"
            >
              <h2 className="text-2xl font-bold text-slate-100 mb-2">
                Recorded EEG
              </h2>
              <p className="text-slate-300">
                Upload and analyze recorded EEG files
              </p>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-100">Recent Sessions</h2>
              <div className="text-sm text-slate-400">
                Showing {Math.min(history.length, 5)} of {history.length}
              </div>
            </div>
            {history.length === 0 ? (
              <div className="text-slate-400">
                No session history yet. Start a live monitoring session and press Stop.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-400 border-b border-slate-800">
                      <th className="py-2 pr-4 font-medium">Timestamp</th>
                      <th className="py-2 pr-4 font-medium">Electrodes</th>
                      <th className="py-2 pr-4 font-medium">Stage</th>
                      <th className="py-2 pr-4 font-medium">Score</th>
                      <th className="py-2 pr-0 font-medium text-right">Report</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 5).map((s) => (
                      <tr key={s.id} className="border-b border-slate-900/60">
                        <td className="py-3 pr-4 text-slate-200">{new Date(s.timestamp).toLocaleString()}</td>
                        <td className="py-3 pr-4 text-slate-200">{s.electrodeCount}</td>
                        <td className="py-3 pr-4 text-slate-200">{s.currentStage}</td>
                        <td className="py-3 pr-4 text-teal-300 font-semibold">{s.sleepScore.toFixed(1)}</td>
                        <td className="py-3 pr-0 text-right">
                          <button
                            onClick={() => handleDownloadSessionReport(s)}
                            className="px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 hover:border-teal-500/40 hover:bg-slate-900 transition text-slate-100"
                          >
                            Download PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PersonalDashboard
