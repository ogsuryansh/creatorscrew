import { useEffect, useRef, useState } from 'react'
import { NETWORK_IMAGES, NICHES } from './maskData'

function computeBendPath(v) {
  const t = 0.018 + 0.064 * v
  const r = 1 - t
  return (
    `M ${t + 0.04} ${t} ` +
    `Q .5 ${t - v * 0.115} ${r - 0.04} ${t} ` +
    `Q ${r} ${t} ${r} ${t + 0.032} ` +
    `Q ${r + v * 0.12} .5 ${r} ${r - 0.032} ` +
    `Q ${r} ${r} ${r - 0.04} ${r} ` +
    `Q .5 ${r + v * 0.115} ${t + 0.04} ${r} ` +
    `Q ${t} ${r} ${t} ${r - 0.032} ` +
    `Q ${t - v * 0.12} .5 ${t} ${t + 0.032} ` +
    `Q ${t} ${t} ${t + 0.04} ${t} Z`
  )
}

export default function NetworkSlider({ onNavigate }) {
  const [current, setCurrent] = useState(0)
  const railRef = useRef(null)
  const maskPathRef = useRef(null)
  const busyRef = useRef(false)
  const rafRef = useRef(0)
  const pointerXRef = useRef(null)

  const n = NICHES.length
  const wrap = (i) => ((i % n) + n) % n

  useEffect(() => {
    maskPathRef.current?.setAttribute('d', computeBendPath(0))
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const move = (direction) => {
    if (!direction || busyRef.current) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setCurrent((c) => wrap(c + direction))
      return
    }

    const rail = railRef.current
    if (!rail || rail.children.length < 4) {
      setCurrent((c) => wrap(c + direction))
      return
    }

    busyRef.current = true
    const start = performance.now()
    const step = rail.children[3].offsetLeft - rail.children[2].offsetLeft

    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 790))
      const ease = t * t * t * (10 + t * (-15 + 6 * t))
      const wave = Math.sin(t * Math.PI) ** 2

      rail.style.transform = `translate3d(${-step * ease * direction}px, 0, 0)`
      maskPathRef.current?.setAttribute('d', computeBendPath(wave))

      for (const card of rail.children) {
        const img = card.firstElementChild
        if (img) {
          img.style.transform = `scale(${1 + wave * 0.24}) translateX(${wave * direction * 5}%)`
        }
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rail.style.transform = ''
        for (const card of rail.children) {
          const img = card.firstElementChild
          if (img) img.style.transform = ''
        }
        maskPathRef.current?.setAttribute('d', computeBendPath(0))
        setCurrent((c) => wrap(c + direction))
        busyRef.current = false
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  const [name, role, platform, example] = NICHES[current]

  return (
    <section
      id="crewSlider"
      aria-label="Creator categories"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          move(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <h2>Meet the network.</h2>
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <clipPath id="bendMask" clipPathUnits="objectBoundingBox">
            <path ref={maskPathRef} />
          </clipPath>
        </defs>
      </svg>

      <div
        className="maskRail"
        ref={railRef}
        onPointerDown={(e) => {
          pointerXRef.current = e.clientX
        }}
        onPointerCancel={() => {
          pointerXRef.current = null
        }}
        onPointerUp={(e) => {
          if (
            pointerXRef.current !== null &&
            Math.abs(e.clientX - pointerXRef.current) > 35
          ) {
            move(e.clientX < pointerXRef.current ? 1 : -1)
          }
          pointerXRef.current = null
        }}
      >
        {[-2, -1, 0, 1, 2].map((offset) => {
          const idx = wrap(current + offset)
          return (
            <button
              key={`${offset}-${idx}`}
              type="button"
              className="maskCard"
              style={{ '--offset': offset }}
              aria-label={NICHES[idx][0]}
              tabIndex={-1}
              onClick={() => {
                if (offset) move(offset)
              }}
            >
              <img src={NETWORK_IMAGES[idx]} alt="" draggable={false} />
            </button>
          )
        })}
      </div>

      <div className="maskFoot">
        <b aria-live="polite">{name}</b>
        <div>
          <button type="button" aria-label="Previous category" onClick={() => move(-1)}>
            ←
          </button>
          <button type="button" aria-label="Next category" onClick={() => move(1)}>
            →
          </button>
        </div>
        <span>
          0{current + 1} / 0{n}
        </span>
      </div>

      <p>
        {role} · {platform} — {example}
      </p>

      <a
        className="line"
        href="#/network"
        onClick={(e) => {
          e.preventDefault()
          onNavigate('network')
        }}
      >
        Explore matching
      </a>
    </section>
  )
}
