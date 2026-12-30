import { useCallback, useEffect, useRef, useState } from 'react'

export default function ScopeRuler({ onNavigate }) {
  const [count, setCount] = useState(12)
  const svgRef = useRef(null)
  const knobRef = useRef(null)
  const bendRef = useRef(0)
  const goalRef = useRef(0)
  const rafRef = useRef(0)
  const countRef = useRef(12)

  const draw = useCallback(() => {
    const svg = svgRef.current
    const knob = knobRef.current
    if (!svg || !knob) return

    const w = svg.clientWidth
    if (!w) return
    const val = countRef.current
    const bend = bendRef.current
    const x = (w * (val - 1)) / 59

    knob.style.left = `${x}px`
    knob.style.top = `${74 - bend}px`

    const y = (t) => 70 - bend * Math.exp(-Math.pow((t - x) / 30, 2))
    let d = ''
    let marks = ''
    for (let t = 0; t < w + 3; t += 3) {
      d += `${t ? 'L' : 'M'}${t} ${y(t)}`
    }
    for (let i = 1; i <= 60; i++) {
      const u = (w * (i - 1)) / 59
      const v = y(u)
      const major = i % 10 === 0 || i === 1
      marks += `<path stroke="#777" d="M${u} ${v - 8}v-${major ? 10 : 4}"/>`
      if (major) {
        marks += `<text x="${u}" y="${v - 25}" text-anchor="middle" font-size="11">${i}</text>`
      }
    }
    svg.innerHTML = `${marks}<path d="${d}" fill="none" stroke="#202020"/>`
  }, [])

  const setBendGoal = useCallback(
    (goalVal) => {
      const quiet =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      goalRef.current = goalVal

      const tick = () => {
        bendRef.current += (goalRef.current - bendRef.current) * (quiet ? 1 : 0.23)
        draw()
        if (Math.abs(goalRef.current - bendRef.current) > 0.15) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          rafRef.current = 0
        }
      }

      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(tick)
      }
    },
    [draw]
  )

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const ro = new ResizeObserver(draw)
    ro.observe(svg)
    draw()
    return () => {
      ro.disconnect()
      cancelAnimationFrame(rafRef.current)
    }
  }, [draw])

  const handleChange = (e) => {
    const next = Number(e.target.value)
    countRef.current = next
    setCount(next)
    draw()
  }

  const handlePlan = (e) => {
    e.preventDefault()
    try {
      sessionStorage.setItem('ccCount', String(count))
    } catch {
      // ignore
    }
    onNavigate('campaign-studio')
  }

  return (
    <section className="scope">
      <small>Campaign Studio</small>
      <h2>How many creators?</h2>
      <p>Choose a starting point for your brief. You can adjust it later.</p>
      <div className="ruler">
        <svg ref={svgRef} aria-hidden="true" width="100%" height="146" />
        <input
          aria-label="Preferred number of creators"
          type="range"
          min="1"
          max="60"
          value={count}
          onChange={handleChange}
          onPointerDown={() => setBendGoal(25)}
          onPointerUp={() => setBendGoal(0)}
          onPointerCancel={() => setBendGoal(0)}
          onBlur={() => setBendGoal(0)}
          onKeyDown={() => setBendGoal(25)}
          onKeyUp={() => setBendGoal(0)}
        />
        <div className="knob" ref={knobRef}>
          ‹ ›<output>{count}</output>
        </div>
      </div>
      <a href="#/campaign-studio" className="btn" onClick={handlePlan}>
        Plan my campaign →
      </a>
    </section>
  )
}
