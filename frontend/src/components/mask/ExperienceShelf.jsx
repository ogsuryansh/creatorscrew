import { useEffect, useMemo, useRef, useState } from 'react'
import { RECORDS, getLandscapeSpec } from './maskData'

function LandscapeArt({ index }) {
  const spec = useMemo(() => getLandscapeSpec(index), [index])
  return (
    <svg aria-hidden="true" viewBox="0 0 300 460" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={spec.id} x2="0" y2="1">
          <stop stopColor={spec.a} />
          <stop offset=".59" stopColor={spec.b} />
          <stop offset="1" stopColor="#121718" />
        </linearGradient>
      </defs>
      <rect width="300" height="460" fill={`url(#${spec.id})`} />
      <circle cx={spec.sun.cx} cy={spec.sun.cy} r={spec.sun.r} fill="#fff5d6" opacity=".8" />
      {spec.ridges.map((ridge, idx) => (
        <path key={idx} fill="#071316" opacity={ridge.opacity} d={ridge.d} />
      ))}
    </svg>
  )
}

export default function ExperienceShelf() {
  const rootRef = useRef(null)
  const shelfRef = useRef(null)
  const dialogRef = useRef(null)
  const cardRefs = useRef([])
  const [current, setCurrent] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)

  const pick = (i, shouldScroll = false) => {
    const next = (i + RECORDS.length) % RECORDS.length
    setCurrent(next)
    if (shouldScroll && shelfRef.current && cardRefs.current[next]) {
      const shelf = shelfRef.current
      const card = cardRefs.current[next]
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      shelf.scrollTo({
        left: card.offsetLeft - shelf.clientWidth / 2 + card.offsetWidth / 2,
        behavior: reduced ? 'instant' : 'smooth',
      })
    }
  }

  const openModal = (index = current) => {
    setCurrent(index)
    const dialog = dialogRef.current
    if (dialog) {
      dialog.style.setProperty('--tone', RECORDS[index][5])
      if (!dialog.open) dialog.showModal()
      setDialogOpen(true)
    }
  }

  const closeModal = () => {
    const dialog = dialogRef.current
    if (dialog?.open) dialog.close()
    setDialogOpen(false)
  }

  useEffect(() => {
    const root = rootRef.current
    const shelf = shelfRef.current
    if (!root || !shelf) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let timer = null
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) {
        timer = setInterval(() => {
          const dialog = dialogRef.current
          if (
            !dialog?.open &&
            !root.matches(':hover, :focus-within') &&
            !document.hidden &&
            shelf.scrollWidth <= shelf.clientWidth + 2
          ) {
            setCurrent((c) => (c + 1) % RECORDS.length)
          }
        }, 2100)
      }
    })
    io.observe(root)
    return () => {
      io.disconnect()
      clearInterval(timer)
    }
  }, [])

  const handleKeyDown = (e) => {
    if (!dialogOpen && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault()
      const next = (current + (e.key === 'ArrowLeft' ? -1 : 1) + RECORDS.length) % RECORDS.length
      pick(next, true)
      cardRefs.current[next]?.focus({ preventScroll: true })
    }
  }

  const [name, value, label, detail, extra] = RECORDS[current]

  return (
    <section id="experience" ref={rootRef} onKeyDown={handleKeyDown}>
      <div className="fileTop">
        <div>
          <small>Creators Crew / Experience</small>
          <h2>
            Our work,
            <br />
            <em>on file.</em>
          </h2>
        </div>
        <p>
          Explore three creator profiles and two affiliate dashboards. These snapshots reflect past
          work across platforms, separate from our LinkedIn and X campaigns.
        </p>
      </div>

      <div className="fileShelf" ref={shelfRef}>
        <div className="fileRow">
          {RECORDS.map(([recName, recVal, recLabel], i) => {
            const near = Math.max(0, 2 - Math.abs(i - current))
            return (
              <button
                key={`${recName}-${recLabel}-${i}`}
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
                type="button"
                className={`print${i === current ? ' lift' : ''}`}
                style={{ '--i': i, '--near': near }}
                aria-label={`${recName} ${recVal} ${recLabel}`}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') pick(i)
                }}
                onFocus={() => pick(i)}
                onClick={() => openModal(i)}
              >
                <span>
                  <LandscapeArt index={i} />
                  <b>{recName}</b>
                  <u>{String(i + 1).padStart(2, '0')}</u>
                  <strong>
                    {recVal}
                    <sub>{recLabel}</sub>
                  </strong>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="fileBar">
        <button type="button" aria-label="Previous card" onClick={() => pick(current - 1, true)}>
          ←
        </button>
        <span aria-live="polite">
          {String(current + 1).padStart(2, '0')} / 10 · {name}
        </span>
        <button type="button" aria-label="Next card" onClick={() => pick(current + 1, true)}>
          →
        </button>
        <button type="button" onClick={() => openModal(current)}>
          Open card ↗
        </button>
      </div>

      <dialog
        className="record"
        ref={dialogRef}
        onClose={() => setDialogOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal()
        }}
      >
        <button type="button" aria-label="Close card" onClick={closeModal}>
          ×
        </button>
        <div>
          <small>{name}</small>
          <h3>{value}</h3>
          <b>{label}</b>
          <p>{detail}</p>
          <p>{extra}</p>
        </div>
      </dialog>
    </section>
  )
}
