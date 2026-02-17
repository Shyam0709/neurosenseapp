import { useEffect, useMemo, useState } from 'react'
import { Brain, HeartPulse, Moon, Stethoscope } from 'lucide-react'

const MAIN_ORDER = ['insomnia', 'sleep_apnea', 'narcolepsy', 'alzheimer']

const META = {
  insomnia: {
    title: 'Insomnia',
    icon: Moon,
    accent: 'rgba(96, 165, 250, 0.95)', // blue
  },
  sleep_apnea: {
    title: 'Sleep Apnea',
    icon: HeartPulse,
    accent: 'rgba(45, 212, 191, 0.95)', // teal
  },
  narcolepsy: {
    title: 'Narcolepsy',
    icon: Stethoscope,
    accent: 'rgba(167, 139, 250, 0.95)', // violet
  },
  alzheimer: {
    title: 'Alzheimer',
    icon: Brain,
    accent: 'rgba(251, 191, 36, 0.95)', // amber
  },
}

const pct = (v) => `${(Math.max(0, Math.min(1, Number(v) || 0)) * 100).toFixed(1)}%`

const DisorderPanel = ({ disorders }) => {
  const normalized = useMemo(() => {
    const d = disorders || {}
    // If backend not yet updated / old flat dict, gracefully adapt.
    const looksFlat = Object.values(d).every((v) => typeof v === 'number')
    if (looksFlat) {
      const wrap = {}
      for (const main of MAIN_ORDER) {
        const sev = Number(d[main] || 0)
        wrap[main] = { active: sev > 0.001, severity: sev, subtopics: {} }
      }
      wrap._active_main = MAIN_ORDER.filter((m) => wrap[m]?.active)
      return wrap
    }
    return d
  }, [disorders])

  const defaultSelected = useMemo(() => {
    const active = normalized?._active_main
    if (Array.isArray(active) && active.length) return active[0]
    return 'insomnia'
  }, [normalized])

  const [selected, setSelected] = useState(defaultSelected)
  useEffect(() => {
    setSelected(defaultSelected)
  }, [defaultSelected])

  const mainCards = MAIN_ORDER.map((k) => {
    const item = normalized?.[k] || { active: false, severity: 0, subtopics: {} }
    const active = Boolean(item.active)
    const Icon = META[k].icon
    return {
      key: k,
      title: META[k].title,
      accent: META[k].accent,
      active,
      severity: Number(item.severity || 0),
      Icon,
    }
  })

  const selectedItem = normalized?.[selected] || { active: false, severity: 0, subtopics: {} }
  const selectedSub = selectedItem?.subtopics || {}
  const subEntries = Object.entries(selectedSub)
    .map(([name, v]) => ({ name, v: Number(v || 0) }))
    .sort((a, b) => b.v - a.v)

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-100">Symptoms & Disorders</h3>
        <div className="text-xs text-slate-400">
          Highlighted boxes indicate detected risk (1–2 active)
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {mainCards.map(({ key, title, accent, active, severity, Icon }) => {
          const isSelected = selected === key
          const glow = active ? `shadow-[0_0_0_1px_${accent}55,0_0_30px_${accent}18]` : ''
          return (
            <button
              key={key}
              onClick={() => setSelected(key)}
              className={[
                'text-left rounded-xl border p-4 transition',
                active ? 'border-slate-700 bg-slate-900/40' : 'border-slate-800 bg-slate-950',
                isSelected ? 'border-slate-600' : '',
                glow,
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="h-10 w-10 rounded-xl border border-slate-800 bg-slate-950 flex items-center justify-center"
                    style={{ borderColor: active ? `${accent}55` : undefined }}
                  >
                    <Icon className="h-5 w-5" style={{ color: active ? accent : 'rgba(148,163,184,0.9)' }} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-100">{title}</div>
                    <div className="text-xs text-slate-400">
                      {active ? `Active • Severity ${pct(severity)}` : 'Inactive • 0.0%'}
                    </div>
                  </div>
                </div>
                <div
                  className="px-2 py-1 rounded-full text-[11px] font-semibold border"
                  style={{
                    color: active ? accent : 'rgba(148,163,184,0.8)',
                    borderColor: active ? `${accent}55` : 'rgba(148,163,184,0.18)',
                    background: active ? `${accent}14` : 'rgba(148,163,184,0.06)',
                  }}
                >
                  {active ? 'Detected' : '0%'}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-5 border-t border-slate-800 pt-5">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold text-slate-100">
            {META[selected]?.title || 'Details'}
          </div>
          <div className="text-xs text-slate-400">
            Click a box to view sub-topics
          </div>
        </div>

        {!selectedItem?.active ? (
          <div className="text-sm text-slate-400">
            No findings for this category in this session. All sub-topics remain at 0%.
          </div>
        ) : (
          <div className="space-y-3">
            {subEntries.length === 0 ? (
              <div className="text-sm text-slate-400">No sub-topic data available.</div>
            ) : (
              subEntries.map(({ name, v }) => (
                <div key={name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-sm text-slate-200 capitalize">
                      {name.replaceAll('_', ' ')}
                    </div>
                    <div className="text-sm text-slate-300 font-semibold">{pct(v)}</div>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(0, Math.min(100, v * 100))}%`,
                        background: META[selected]?.accent || 'rgba(45, 212, 191, 0.95)',
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default DisorderPanel
