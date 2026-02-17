import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const getDashboardPath = () => {
    if (user?.role === 'personal') return '/personal/dashboard'
    if (user?.role === 'hospital') return '/hospital/dashboard'
    if (user?.role === 'dream') return '/dream/dashboard'
    return '/'
  }

  return (
    <nav className="bg-slate-950/80 backdrop-blur shadow-lg border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-slate-100">
              NeuroSense EEG Monitor
            </Link>
          </div>
          
          {user && (
            <div className="flex items-center space-x-4">
              <Link
                to={getDashboardPath()}
                className="text-slate-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-900/60 border border-transparent hover:border-slate-800 transition"
              >
                Dashboard
              </Link>
              <Link
                to="/"
                className="text-slate-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-900/60 border border-transparent hover:border-slate-800 transition"
              >
                Main Page
              </Link>
              <button
                onClick={handleLogout}
                className="bg-teal-500/90 text-slate-950 px-4 py-2 rounded-md text-sm font-semibold hover:bg-teal-400 transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
