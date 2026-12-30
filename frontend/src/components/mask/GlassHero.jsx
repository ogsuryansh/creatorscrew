import { useEffect, useRef, useState } from 'react'

export default function GlassHero({ onNavigate }) {
  const heroRef = useRef(null)
  const canvasRef = useRef(null)
  const showRef = useRef(null)

  const [productInput, setProductInput] = useState('')
  const [activeSlide, setActiveSlide] = useState(0)
  const [playing, setPlaying] = useState(() => {
    if (typeof window === 'undefined') return true
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  // Procedural condensation-fog glass wipe canvas
  useEffect(() => {
    const hero = heroRef.current
    const canvas = canvasRef.current
    if (!hero || !canvas) return

    const ctx = canvas.getContext('2d')
    const texture = document.createElement('canvas')
    const t = texture.getContext('2d')
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0
    let h = 0
    let last = null
    let drips = []
    let until = 0
    let frame = 0
    let prev = 0

    function init() {
      w = canvas.width = texture.width = canvas.clientWidth
      h = canvas.height = texture.height = canvas.clientHeight
      if (!w || !h) return

      t.fillStyle = '#263434'
      t.fillRect(0, 0, w, h)
      t.filter = 'blur(25px)'
      t.fillStyle = '#141d23dd'
      t.fillRect(w * 0.16, -40, w * 0.68, h + 80)

      for (let i = 0; i < 4; i++) {
        t.save()
        t.translate(w * (0.04 + i * 0.44), h * 0.55)
        t.rotate(-0.68)
        t.scale(1, 0.12)
        const g = t.createRadialGradient(0, 0, 0, 0, 0, w * 0.58)
        g.addColorStop(0, '#efe8a783')
        g.addColorStop(1, '#adb48200')
        t.fillStyle = g
        t.fillRect(-w, -w, w * 2, w * 2)
        t.restore()
      }
      t.filter = 'none'

      for (let i = 0; i < (w * h) / 40; i++) {
        const x = Math.random() * w
        const y = Math.random() * h
        const r = 0.4 + Math.random() ** 5 * 3.1
        t.fillStyle = `rgba(0,6,12,${0.18 + Math.random() * 0.38})`
        t.beginPath()
        t.ellipse(x, y, r, r * 1.2, 0, 0, 7)
        t.fill()
        t.fillStyle = '#ffffff55'
        t.fillRect(x - r * 0.45, y - r * 0.74, r * 0.72, 0.65)
      }

      ctx.drawImage(texture, 0, 0)
      last = null
      drips = []
    }

    function clear(a, b, r) {
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineCap = 'round'
      ctx.lineWidth = r
      ctx.strokeStyle = '#000e'
      ctx.shadowColor = 'black'
      ctx.shadowBlur = 9
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y + 0.1)
      ctx.stroke()
      ctx.restore()
    }

    function animate(now) {
      const dt = Math.min(50, now - (prev || now))
      prev = now
      ctx.globalAlpha = 1 - Math.exp(-dt / 1250)
      ctx.drawImage(texture, 0, 0)
      ctx.globalAlpha = 1
      for (const d of drips) {
        const b = { x: d.x + Math.sin(d.y * 0.09) * 0.25, y: d.y + dt * d.speed }
        clear(d, b, d.r)
        Object.assign(d, b)
        d.left -= dt
      }
      drips = drips.filter((d) => d.left > 0 && d.y < h)
      if (now < until) {
        frame = requestAnimationFrame(animate)
      } else {
        ctx.clearRect(0, 0, w, h)
        ctx.drawImage(texture, 0, 0)
        frame = 0
      }
    }

    function wipe(p) {
      if (!w) return
      clear(last || p, p, Math.min(92, w * 0.14))
      if (!quiet && Math.random() < 0.14 && drips.length < 24) {
        drips.push({
          ...p,
          r: 1 + Math.random() * 4,
          speed: 0.05 + Math.random() * 0.16,
          left: 500 + Math.random() * 1500,
        })
      }
      last = p
      until = performance.now() + 6500
      if (!frame) {
        prev = performance.now()
        frame = requestAnimationFrame(animate)
      }
    }

    const onPointerMove = (e) => {
      const b = canvas.getBoundingClientRect()
      wipe({ x: e.clientX - b.left, y: e.clientY - b.top })
    }
    const clearLast = () => {
      last = null
    }
    const onWipeBtn = () => {
      last = null
      for (let x = 0; x < w; x += 12) {
        wipe({ x, y: h * 0.74 + Math.sin((x / w) * 7) * h * 0.12 })
      }
      last = null
    }

    const wipeBtn = hero.querySelector('.wipe')
    const fogObserver = new ResizeObserver(init)
    fogObserver.observe(canvas)
    init()

    hero.addEventListener('pointermove', onPointerMove)
    hero.addEventListener('pointerleave', clearLast)
    hero.addEventListener('pointercancel', clearLast)
    hero.addEventListener('pointerup', clearLast)
    wipeBtn?.addEventListener('click', onWipeBtn)

    return () => {
      fogObserver.disconnect()
      cancelAnimationFrame(frame)
      hero.removeEventListener('pointermove', onPointerMove)
      hero.removeEventListener('pointerleave', clearLast)
      hero.removeEventListener('pointercancel', clearLast)
      hero.removeEventListener('pointerup', clearLast)
      wipeBtn?.removeEventListener('click', onWipeBtn)
    }
  }, [])

  // 3D showcase auto-advance + scroll zoom
  useEffect(() => {
    const show = showRef.current
    if (!show) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const loop = setInterval(() => {
      if (playing && !document.hidden && show.getBoundingClientRect().bottom > 0) {
        setActiveSlide((s) => (s + 1) % 3)
      }
    }, 3800)

    let cleanupScroll = () => {}
    if (!reduced) {
      const resize = () => {
        show.style.setProperty('--zoom', String(Math.min(1, 0.91 + window.scrollY * 0.00025)))
      }
      resize()
      window.addEventListener('scroll', resize, { passive: true })
      cleanupScroll = () => window.removeEventListener('scroll', resize)
    }

    return () => {
      clearInterval(loop)
      cleanupScroll()
    }
  }, [playing])

  const handleQuickSubmit = (e) => {
    e.preventDefault()
    try {
      sessionStorage.setItem('ccProduct', productInput.trim())
    } catch {
      // ignore storage issues
    }
    onNavigate('campaign-studio')
  }

  const demoSlides = [
    {
      label: '✦ \u00A0 Campaign brief',
      title: (
        <>
          Launch a new
          <br />
          AI workspace.
        </>
      ),
      body: 'For founders and small teams',
      tab: 'Brief',
    },
    {
      label: (
        <>
          <i>in</i> LinkedIn · Creator post
        </>
      ),
      title: (
        <>
          One meeting.
          <br />
          Zero manual notes.
        </>
      ),
      body: 'Here’s how I turn a call into a project plan.',
      tab: 'LinkedIn',
    },
    {
      label: '𝕏 \u00A0 Launch thread',
      title: (
        <>
          From call to task
          <br />
          in three steps.
        </>
      ),
      body: '01 \u00A0 Record \u00A0 → \u00A0 02 \u00A0 Summarize \u00A0 → \u00A0 03 \u00A0 Assign',
      tab: 'X',
    },
  ]

  return (
    <>
      <section className="hero dark" ref={heroRef}>
        <div className="glass" aria-hidden="true">
          <div className="under">Creators Crew</div>
          <canvas ref={canvasRef} />
        </div>
        <div className="lead">
          <small>Creator-led marketing for LinkedIn &amp; X</small>
          <h1>
            Built for brands.
            <br />
            Powered by creators.
          </h1>
          <p>
            Get your product into the hands of creators your audience follows on LinkedIn and X.
          </p>
          <div className="quick">
            <form id="quick" onSubmit={handleQuickSubmit}>
              <input
                aria-label="Product description"
                maxLength={750}
                placeholder="What are you launching?"
                value={productInput}
                onChange={(e) => setProductInput(e.target.value)}
              />
              <button className="btn" type="submit">
                Build my brief
              </button>
            </form>
            <span>or </span>
            <a
              href="#/join"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('join')
              }}
            >
              Join as a creator
            </a>
          </div>
        </div>
        <button className="wipe" type="button">
          ✦ &nbsp; Move to clear the glass
        </button>
      </section>

      <section className="demo">
        <div className="show" ref={showRef} data-slide={activeSlide}>
          <div className="frames">
            {demoSlides.map((slide, i) => {
              const pos = ((i - activeSlide + 4) % 3) - 1
              return (
                <article
                  key={slide.tab}
                  data-position={pos}
                  aria-hidden={i !== activeSlide}
                >
                  <b>{slide.label}</b>
                  <strong>{slide.title}</strong>
                  {slide.body}
                </article>
              )
            })}
          </div>
          <div className="controls">
            {demoSlides.map((slide, i) => (
              <button
                key={slide.tab}
                type="button"
                aria-pressed={activeSlide === i}
                onClick={() => {
                  setPlaying(false)
                  setActiveSlide(i)
                }}
              >
                {slide.tab}
              </button>
            ))}
            <button
              type="button"
              aria-label={playing ? 'Pause demo' : 'Play demo'}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? 'Ⅱ' : '▶'}
            </button>
          </div>
          <small>Illustrative campaign</small>
        </div>
      </section>
    </>
  )
}
