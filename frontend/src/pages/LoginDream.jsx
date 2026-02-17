import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const LoginDream = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.post('/api/auth/login/dream', {
        username,
        password,
      })

      login(response.data.access_token, {
        username: response.data.username,
        role: response.data.role,
      })

      navigate('/dream/dashboard')
    } catch (err) {
      setError('Invalid username or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
      <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-xl p-8 w-full max-w-md">
        <div className="text-xs uppercase tracking-widest text-slate-400 text-center mb-2">
          Research Access
        </div>
        <h2 className="text-3xl font-bold text-slate-100 mb-2 text-center">
          Dream Image Login
        </h2>
        <p className="text-sm text-slate-400 mb-6 text-center">
          For Researchers
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900/60 border border-slate-700 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-transparent outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900/60 border border-slate-700 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-transparent outline-none"
              required
            />
          </div>
          {error && (
            <div className="text-red-400 text-sm text-center">{error}</div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-500/90 text-slate-950 py-2 px-4 rounded-lg hover:bg-teal-400 transition-colors disabled:opacity-50 font-semibold"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="mt-4 text-sm text-slate-400 text-center">
          Demo: dream1 / dream123
        </p>
      </div>
    </div>
  )
}

export default LoginDream
