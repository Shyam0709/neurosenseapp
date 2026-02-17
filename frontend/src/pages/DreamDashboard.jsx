import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const DreamDashboard = () => {
  const [electrodeCount, setElectrodeCount] = useState(8)
  const [history, setHistory] = useState([])
  const navigate = useNavigate()

  const seedSvg = (variant) => {
    const sky = variant === 1 ? '#0ea5e9' : variant === 2 ? '#22c55e' : '#a78bfa'
    const hill = variant === 1 ? '#0f172a' : variant === 2 ? '#064e3b' : '#1f2937'
    const sun = variant === 1 ? '#f59e0b' : variant === 2 ? '#fde68a' : '#60a5fa'
    const svg = encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="256">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="${sky}" stop-opacity="0.9"/>
            <stop offset="1" stop-color="#070b14" stop-opacity="1"/>
          </linearGradient>
        </defs>
        <rect width="512" height="256" fill="url(#g)"/>
        <circle cx="98" cy="78" r="28" fill="${sun}" />
        <path d="M0 200 Q140 120 260 200 T512 200 V256 H0 Z" fill="${hill}"/>
        <path d="M0 210 Q150 150 310 210 T512 210 V256 H0 Z" fill="${hill}" opacity="0.7"/>
      </svg>
    `)
    return `data:image/svg+xml;charset=utf-8,${svg}`
  }

  const sidebarItems = [
    { path: '/dream/monitoring', label: 'Live Monitoring' },
    { path: '/dream/recorded-eeg', label: 'Recorded EEG' },
  ]

  useEffect(() => {
    try {
      const raw = localStorage.getItem('dreamHistory')
      const parsed = raw ? JSON.parse(raw) : []
      const arr = Array.isArray(parsed) ? parsed : []
      if (arr.length === 0) {
        const now = Date.now()
        const seed = [
          {
            id: `seed_${now}`,
            timestamp: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
            electrodeCount: 8,
            topic: 'Cosmos',
            confidence: 0.88,
            dream_image: seedSvg(1),
          },
          {
            id: `seed_${now + 1}`,
            timestamp: new Date(now - 1000 * 60 * 60 * 19).toISOString(),
            electrodeCount: 16,
            topic: 'Quantum Interference',
            confidence: 0.82,
            dream_image: seedSvg(2),
          },
          {
            id: `seed_${now + 2}`,
            timestamp: new Date(now - 1000 * 60 * 60 * 40).toISOString(),
            electrodeCount: 12,
            topic: 'Particle Collision',
            confidence: 0.76,
            dream_image: seedSvg(3),
          },
        ]
        localStorage.setItem('dreamHistory', JSON.stringify(seed))
        setHistory(seed)
      } else {
        setHistory(arr)
      }
    } catch {
      setHistory([])
    }
  }, [])

  const handleNavigation = (path) => {
    navigate(path, { state: { electrodeCount } })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <div className="flex">
        <Sidebar items={sidebarItems} />
        <div className="flex-1 p-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-6">
            Dream Research Dashboard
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
                Archive
              </div>
              <div className="text-4xl font-bold text-teal-300">{history.length}</div>
              <div className="text-sm text-slate-400 mt-2">Saved dream syntheses</div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 shadow-lg">
              <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
                Mode
              </div>
              <div className="text-sm text-slate-300">
                Use Live Monitoring to auto-generate on Deep Sleep, or upload a Recorded EEG file.
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div
              onClick={() => handleNavigation('/dream/monitoring')}
              className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 cursor-pointer hover:border-teal-500/40 hover:shadow-xl transition"
            >
              <h2 className="text-2xl font-bold text-slate-100 mb-2">
                Live Monitoring
              </h2>
              <p className="text-slate-300">
                Stream EEG, simulate sleep staging, and generate a dream image at Deep Sleep or on Stop.
              </p>
            </div>

            <div
              onClick={() => handleNavigation('/dream/recorded-eeg')}
              className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 cursor-pointer hover:border-teal-500/40 hover:shadow-xl transition"
            >
              <h2 className="text-2xl font-bold text-slate-100 mb-2">
                Recorded EEG
              </h2>
              <p className="text-slate-300">
                Upload EEG data and synthesize a dream image for research review.
              </p>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-100">Recent Dream Syntheses</h2>
              <div className="text-sm text-slate-400">
                Showing {Math.min(history.length, 6)} of {history.length}
              </div>
            </div>
            {history.length === 0 ? (
              <div className="text-slate-400">
                No dream history yet. Run Live Monitoring and generate a dream image.
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-4">
                {history.slice(0, 6).map((d) => (
                  <div key={d.id} className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
                    <img src={d.dream_image} alt={d.topic} className="w-full h-32 object-cover" />
                    <div className="p-4">
                      <div className="text-sm text-slate-400">{new Date(d.timestamp).toLocaleString()}</div>
                      <div className="text-lg font-semibold text-slate-100 mt-1">{d.topic}</div>
                      <div className="text-sm text-teal-300 mt-1">
                        Confidence: {(d.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DreamDashboard
