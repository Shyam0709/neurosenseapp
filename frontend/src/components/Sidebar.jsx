import { Link, useLocation } from 'react-router-dom'

const Sidebar = ({ items }) => {
  const location = useLocation()

  return (
    <div className="w-64 bg-slate-950 border-r border-slate-800 min-h-screen">
      <div className="p-6">
        <h2 className="text-xl font-bold text-slate-100 mb-6">Navigation</h2>
        <nav className="space-y-2">
          {items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`block px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path
                  ? 'bg-slate-900 text-white border border-slate-700'
                  : 'text-slate-200 hover:bg-slate-900/60 border border-transparent hover:border-slate-800'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}

export default Sidebar
