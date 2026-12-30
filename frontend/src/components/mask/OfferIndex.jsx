import { useEffect, useRef, useState } from 'react'
import { COLLECTIONS, getPrintArtSpec } from './maskData'

function buildPrintArtHtml(k, label, index, name) {
  const { base, light, ink, items } = getPrintArtSpec(k)
  const shapes = items
    .map((item) => {
      if (item.kind === 'ellipse') {
        return `<ellipse cx="${item.cx}" cy="${item.cy}" rx="${item.rx}" ry="${item.ry}" transform="${item.rotate}" stroke="${light}" stroke-width="1.4" fill="${ink}" fill-opacity=".12"/>`
      }
      if (item.kind === 'rect') {
        return `<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" rx="${item.rx}" transform="${item.rotate}" stroke="${light}" stroke-width="1.4" fill="${ink}" fill-opacity=".12"/>`
      }
      return `<path d="${item.d}" transform="${item.rotate}" stroke="${light}" stroke-width="1.4" fill="${ink}" fill-opacity=".12"/>`
    })
    .join('')

  return `<svg aria-hidden="true" viewBox="0 0 400 500"><rect width="400" height="500" fill="${base}"/><g>${shapes}</g></svg><span>${label} / ${String(index + 1).padStart(2, '0')}</span><strong>${name}</strong>`
}

export default function OfferIndex({ onNavigate }) {
  const [group, setGroup] = useState(0)
  const [current, setCurrent] = useState(0)
  const prevStateRef = useRef({ group: 0, current: -1 })
  const frameRef = useRef(null)
  const listRef = useRef(null)

  const [label, briefKey, rows] = COLLECTIONS[group]
  const [name, desc] = rows[current] || rows[0]

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    const prev = prevStateRef.current
    const dir = prev.group === group ? (current > prev.current ? 1 : -1) : 1
    prevStateRef.current = { group, current }

    const next = document.createElement('div')
    next.innerHTML = buildPrintArtHtml(current + group * 17, label, current, name)

    while (frame.children.length > 1) {
      frame.firstElementChild.remove()
    }
    const old = frame.lastElementChild
    frame.append(next)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduced && frame.animate) {
      const opts = { duration: 480, easing: 'cubic-bezier(.2,.8,.18,1)', fill: 'both' }
      if (old) {
        old.getAnimations().forEach((a) => a.cancel())
        old
          .animate(
            [{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * 100}%)` }],
            opts
          )
          .finished.then(() => old.remove())
          .catch(() => old.remove())
      }
      next.animate(
        [{ transform: `translateY(${dir * 100}%)` }, { transform: 'translateY(0)' }],
        opts
      )
    } else if (old) {
      old.remove()
    }
  }, [group, current, label, name])

  const handleGroupChange = (g) => {
    setGroup(g)
    setCurrent(0)
  }

  const handleKeyDown = (e, i) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const nextIdx = (i + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length
      setCurrent(nextIdx)
      const btns = listRef.current?.querySelectorAll('button')
      btns?.[nextIdx]?.focus()
    }
  }

  const handleAddToBrief = (e) => {
    e.preventDefault()
    try {
      const val =
        group === 4
          ? ['Product launch', 'Ongoing awareness', 'Content production', 'Founder visibility'][current]
          : rows[current][0]
      sessionStorage.setItem('ccIndex', JSON.stringify([briefKey, val]))
    } catch {
      // ignore
    }
    onNavigate('campaign-studio')
  }

  return (
    <section id="offer-index">
      <div className="ixHead">
        <h2>What we offer</h2>
        <div>
          {COLLECTIONS.map(([colName], i) => (
            <button
              key={colName}
              type="button"
              aria-pressed={i === group}
              onClick={() => handleGroupChange(i)}
            >
              {colName}
            </button>
          ))}
        </div>
      </div>

      <div className="ixGrid">
        <div className="ixList" ref={listRef}>
          {rows.map(([rowName], i) => (
            <button
              key={rowName}
              type="button"
              aria-pressed={i === current}
              className={Math.abs(i - current) === 1 ? 'adjacent' : ''}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setCurrent(i)
              }}
              onFocus={() => setCurrent(i)}
              onClick={() => setCurrent(i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
            >
              {rowName}
            </button>
          ))}
        </div>

        <div className="ixSide">
          <div className="ixFrame" ref={frameRef} />
          <div className="ixCopy" aria-live="polite">
            {desc}
          </div>
          <a className="line" href="#/campaign-studio" onClick={handleAddToBrief}>
            Add to my brief ↗
          </a>
        </div>
      </div>

      <p className="ixNote">
        Campaign options for LinkedIn and X. Scope, publishing rights and timing are agreed individually.
      </p>
    </section>
  )
}
