import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const HospitalDashboard = () => {
  const [electrodeCount, setElectrodeCount] = useState(8)
  const navigate = useNavigate()

  const sidebarItems = [
    { path: '/hospital/live-monitoring', label: 'Live Monitoring' },
  ]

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
            Hospital Dashboard
          </h1>

          <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 mb-8 max-w-lg">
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

          <div className="max-w-md">
            <div
              onClick={() => handleNavigation('/hospital/live-monitoring')}
              className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6 cursor-pointer hover:border-teal-500/40 hover:shadow-xl transition"
            >
              <h2 className="text-2xl font-bold text-slate-100 mb-2">
                Live Monitoring
              </h2>
              <p className="text-slate-300">
                Medical-grade real-time EEG monitoring and analysis
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HospitalDashboard
