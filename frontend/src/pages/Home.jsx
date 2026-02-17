import { Link } from 'react-router-dom'
import { Brain, Hospital, User, ArrowRight, Waves } from 'lucide-react'

const Home = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-800 bg-slate-950/60 text-slate-300 text-sm mb-5">
            <Waves className="h-4 w-4 text-teal-300" />
            Clinical EEG • Sleep Staging • Dream Synthesis
          </div>
          <h1 className="text-5xl font-bold text-slate-100 mb-4">NeuroSense</h1>
          <p className="text-xl text-slate-300">
            Medical-grade monitoring UI with modular AI simulation and reporting
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Link
            to="/login/personal"
            className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-8 hover:border-teal-500/40 hover:shadow-xl transition text-center group"
          >
            <div className="flex items-center justify-center mb-5">
              <div className="h-12 w-12 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-center group-hover:border-teal-500/40 transition">
                <User className="h-6 w-6 text-teal-300" />
              </div>
            </div>
            <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">Personal</div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2 group-hover:text-teal-200">
              Personal Login
            </h2>
            <p className="text-slate-300">
              Access your personal sleep monitoring dashboard
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-slate-300 group-hover:text-teal-200 transition">
              Continue <ArrowRight className="h-4 w-4" />
            </div>
          </Link>

          <Link
            to="/login/hospital"
            className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-8 hover:border-teal-500/40 hover:shadow-xl transition text-center group"
          >
            <div className="flex items-center justify-center mb-5">
              <div className="h-12 w-12 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-center group-hover:border-teal-500/40 transition">
                <Hospital className="h-6 w-6 text-teal-300" />
              </div>
            </div>
            <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">Hospital</div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2 group-hover:text-teal-200">
              Hospital Based Login
            </h2>
            <p className="text-slate-300">
              Medical-grade EEG analysis and reporting
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-slate-300 group-hover:text-teal-200 transition">
              Continue <ArrowRight className="h-4 w-4" />
            </div>
          </Link>

          <Link
            to="/login/dream"
            className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-8 hover:border-teal-500/40 hover:shadow-xl transition text-center group"
          >
            <div className="flex items-center justify-center mb-5">
              <div className="h-12 w-12 rounded-xl border border-slate-800 bg-slate-900/40 flex items-center justify-center group-hover:border-teal-500/40 transition">
                <Brain className="h-6 w-6 text-teal-300" />
              </div>
            </div>
            <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">Research</div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2 group-hover:text-teal-200">
              Dream Image Login
            </h2>
            <p className="text-slate-300">
              For researchers - Dream image synthesis
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm text-slate-300 group-hover:text-teal-200 transition">
              Continue <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Home
