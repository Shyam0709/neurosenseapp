import { useEffect, useRef } from 'react'

const EEGWaveform = ({ isActive, electrodeCount = 8 }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const width = canvas.width
    const height = canvas.height

    // Realistic-ish EEG signal simulator:
    // - multi-frequency oscillations (delta/theta/alpha/beta)
    // - baseline wander + band-limited noise
    // - occasional motion artifacts/spikes
    // - scrolling buffer
    const mid = height / 2
    const amp = height * 0.18

    const state = {
      // rolling buffer of normalized samples (-1..1)
      buf: Array.from({ length: width }, () => 0),
      // phase accumulators
      p1: Math.random() * 1000,
      p2: Math.random() * 1000,
      p3: Math.random() * 1000,
      p4: Math.random() * 1000,
      // filtered noise state
      n1: 0,
      n2: 0,
      // artifact countdown
      artifact: 0,
      // slow baseline drift
      driftP: Math.random() * 1000,
    }

    const randn = () => {
      // Box-Muller
      let u = 0, v = 0
      while (u === 0) u = Math.random()
      while (v === 0) v = Math.random()
      return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
    }

    const stepSample = (dt) => {
      // choose band weights; slightly vary with electrodeCount to feel "different"
      const k = Math.min(1, Math.max(0, (electrodeCount - 1) / 63))
      const wDelta = 0.55 + 0.15 * (1 - k)
      const wTheta = 0.35 + 0.10 * k
      const wAlpha = 0.18 + 0.12 * k
      const wBeta = 0.10 + 0.10 * k

      // frequencies (Hz-ish) mapped to phase increments.
      // We don't know true sample rate; treat dt as seconds.
      state.p1 += dt * (2.0 + 1.5 * Math.random()) // delta 0.5–4
      state.p2 += dt * (5.0 + 2.0 * Math.random()) // theta 4–8
      state.p3 += dt * (10.0 + 2.0 * Math.random()) // alpha 8–13
      state.p4 += dt * (18.0 + 5.0 * Math.random()) // beta 13–30

      // baseline wander (respiration / movement)
      state.driftP += dt * 0.18
      const drift = 0.18 * Math.sin(state.driftP)

      // band-limited noise (two cascaded one-pole filters)
      const white = randn() * 0.22
      state.n1 = state.n1 * 0.93 + white * 0.07
      state.n2 = state.n2 * 0.85 + state.n1 * 0.15

      // core EEG-like mixture
      let s =
        wDelta * Math.sin(state.p1) +
        wTheta * Math.sin(state.p2 + 0.8) +
        wAlpha * Math.sin(state.p3 + 1.3) +
        wBeta * Math.sin(state.p4 + 2.1) +
        state.n2 +
        drift

      // occasional artifact bursts
      if (state.artifact > 0) {
        state.artifact -= 1
        s += randn() * 1.2 + 0.6 * Math.sin(state.p4 * 2.5)
      } else if (Math.random() < 0.006 && isActive) {
        // ~once every few seconds
        state.artifact = 6 + Math.floor(Math.random() * 10)
      }

      // clamp to keep it in range
      s = Math.max(-2.5, Math.min(2.5, s))

      // scale to normalized
      return s / 2.5
    }

    let animationFrame
    let lastT = performance.now()

    const animate = () => {
      const now = performance.now()
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000))
      lastT = now

      // Background
      ctx.fillStyle = '#070b14'
      ctx.fillRect(0, 0, width, height)

      // Draw grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)' // slate-ish
      ctx.lineWidth = 1
      for (let i = 0; i < 5; i++) {
        const y = (height / 4) * i
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }
      // vertical divisions
      for (let i = 0; i < 10; i++) {
        const x = (width / 10) * i
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }

      // update buffer (scroll left by N px)
      const speedPx = isActive ? 2 : 0
      if (speedPx > 0) {
        for (let i = 0; i < speedPx; i++) {
          state.buf.shift()
          state.buf.push(stepSample(dt))
        }
      }

      // glow
      const stroke = isActive ? 'rgba(45, 212, 191, 0.95)' : 'rgba(148, 163, 184, 0.50)'
      ctx.save()
      ctx.shadowBlur = isActive ? 10 : 0
      ctx.shadowColor = 'rgba(45, 212, 191, 0.55)'

      // Draw waveform from buffer
      ctx.strokeStyle = stroke
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let x = 0; x < width; x++) {
        const y = mid + state.buf[x] * amp
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.restore()

      // center line
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)'
      ctx.beginPath()
      ctx.moveTo(0, mid)
      ctx.lineTo(width, mid)
      ctx.stroke()

      animationFrame = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
    }
  }, [isActive, electrodeCount])

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-slate-100">EEG Waveform</h3>
        <div className="text-xs text-slate-400">
          {isActive ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_12px_rgba(45,212,191,0.9)]" />
              Live
            </span>
          ) : (
            'Idle'
          )}
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={800}
        height={200}
        className="w-full border border-slate-800 rounded-lg"
      />
    </div>
  )
}

export default EEGWaveform
