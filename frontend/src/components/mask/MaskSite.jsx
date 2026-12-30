import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  COMMERCIAL_ITEMS,
  FAQ_ITEMS,
  MATCH_CRITERIA,
  NICHES,
  OFFERS,
  PLATFORMS,
  PROCESS_STEPS,
  REPORT_DATA,
  SAFETY_ITEMS,
} from './maskData'
import GlassHero from './GlassHero'
import OfferIndex from './OfferIndex'
import ExperienceShelf from './ExperienceShelf'
import ScopeRuler from './ScopeRuler'
import NetworkSlider from './NetworkSlider'
import MaskWizard from './MaskWizard'
import './mask.css'

const ROUTE_ORDER = [
  '',
  'brands',
  'creators',
  'solutions',
  'network',
  'about',
  'linkedin',
  'x',
  'privacy',
  'terms',
  'solutions/product-launches',
  'solutions/always-on',
  'solutions/ugc',
  'solutions/thought-leadership',
  'campaign-studio',
  'contact',
  'join',
]

function parseHashLocation() {
  if (typeof window === 'undefined') return { page: '', id: '' }
  const hash = window.location.hash || ''
  if (!hash.startsWith('#/')) {
    return { page: '', id: hash.startsWith('#') ? hash.slice(1) : '' }
  }
  const withoutPrefix = hash.slice(2)
  const [rawPage, anchorId = ''] = withoutPrefix.split('#')
  const page = rawPage.replace(/\/$/, '')
  return { page, id: anchorId }
}

function TabsBlock({ rows, numbered = true }) {
  const [active, setActive] = useState(0)
  return (
    <div className="switch">
      <div className="tabs">
        {rows.map(([label], i) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            {label}
          </button>
        ))}
      </div>
      {rows.map(([label, content], i) => (
        <article key={label} className="panel" hidden={active !== i}>
          <small>{numbered ? `0${i + 1} / ${label}` : label}</small>
          {content}
        </article>
      ))}
    </div>
  )
}

function AccordionBlock({ rows }) {
  return (
    <>
      {rows.map(([summary, content]) => (
        <details key={summary}>
          <summary>{summary}</summary>
          {typeof content === 'string' ? <p>{content}</p> : content}
        </details>
      ))}
    </>
  )
}

export default function MaskSite({ onOpenAuth, onOpenAdmin }) {
  const [{ route, targetId }, setLocation] = useState(() => {
    const initial = parseHashLocation()
    return { route: initial.page, targetId: initial.id }
  })
  const [menuOpen, setMenuOpen] = useState(false)

  const mainRef = useRef(null)
  const veilRef = useRef(null)
  const busyRef = useRef(false)
  const pendingRef = useRef(null)
  const routeRef = useRef(route)
  routeRef.current = route

  const positionPage = useCallback((id) => {
    if (id) {
      const dest = document.getElementById(id)
      if (dest) {
        dest.scrollIntoView({ behavior: 'instant' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const travel = useCallback(
    async (page, id = '', push = true) => {
      setMenuOpen(false)
      const normalizedPage = (page || '').replace(/^\/|\/$/g, '')
      const targetHash = `#/${normalizedPage}${id ? `#${id}` : ''}`

      if (busyRef.current) {
        pendingRef.current = [normalizedPage, id, push]
        return
      }

      if (normalizedPage === routeRef.current) {
        if (push && window.location.hash !== targetHash) {
          window.history.pushState(null, '', targetHash)
        }
        positionPage(id)
        return
      }

      busyRef.current = true
      const veil = veilRef.current
      const mainEl = mainRef.current
      const motion =
        veil &&
        mainEl &&
        typeof veil.animate === 'function' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const fromIdx = ROUTE_ORDER.indexOf(routeRef.current)
      const toIdx = ROUTE_ORDER.indexOf(normalizedPage)
      const dir = toIdx > fromIdx ? 1 : -1
      const animations = []

      const move = (el, x, y, ms, delay, easing) => {
        const anim = el.animate(
          [{ transform: `translateX(${x}%)` }, { transform: `translateX(${y}%)` }],
          { duration: ms, delay, easing, fill: 'both' }
        )
        animations.push(anim)
        return anim.finished
      }

      try {
        if (motion) {
          veil.hidden = false
          veil.classList.add('running')
          const [a, b] = veil.children
          await Promise.all([
            move(a, -100 * dir, 0, 520, 0, 'cubic-bezier(.65,0,.18,1)'),
            move(b, -100 * dir, 0, 400, 245, 'cubic-bezier(.76,0,.24,1)'),
            move(mainEl, 0, 17 * dir, 540, 0, 'cubic-bezier(.6,0,.25,1)'),
          ])
          animations.pop()?.cancel()
        }

        if (push) {
          window.history.pushState(null, '', targetHash)
        }
        setLocation({ route: normalizedPage, targetId: id })

        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        mainEl?.focus({ preventScroll: true })
        positionPage(id)

        if (motion && veil && mainEl) {
          const [a, b] = veil.children
          await Promise.all([
            move(a, 0, 100 * dir, 450, 0, 'ease-in'),
            move(b, 0, 100 * dir, 590, 80, 'cubic-bezier(.72,0,.18,1)'),
            move(mainEl, -23 * dir, 0, 600, 80, 'cubic-bezier(.65,0,.18,1)'),
          ])
        }
      } finally {
        if (veil) {
          veil.classList.remove('running')
          veil.hidden = true
        }
        animations.forEach((a) => a.cancel())
        busyRef.current = false
        if (pendingRef.current) {
          const next = pendingRef.current
          pendingRef.current = null
          travel(...next)
        }
      }
    },
    [positionPage]
  )

  const navigateTo = useCallback(
    (dest) => {
      const clean = (dest || '').replace(/^#\//, '')
      const [page, id = ''] = clean.split('#')
      travel(page, id, true)
    },
    [travel]
  )

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseHashLocation()
      travel(parsed.page, parsed.id, false)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [travel])

  // Initial scroll positioning + document title
  useEffect(() => {
    const pageTitle = route.split('/').pop()?.replaceAll('-', ' ') || 'Creator-led marketing'
    document.title = `${pageTitle} | Creators Crew`
  }, [route])

  useEffect(() => {
    if (targetId) {
      const timer = setTimeout(() => positionPage(targetId), 50)
      return () => clearTimeout(timer)
    }
  }, [targetId, positionPage])

  // Scroll reveal animation on section headings, switches, and accordions
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window) || !mainRef.current) return

    const targets = mainRef.current.querySelectorAll(
      'section:not(.hero) h2, .switch, details'
    )
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.animate(
            [
              { opacity: 0, transform: 'translateY(32px)', filter: 'blur(5px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0px)' },
            ],
            { duration: 660, easing: 'cubic-bezier(.16,1,.3,1)' }
          )
          observer.unobserve(entry.target)
        }
      })
    })
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [route])

  // Reusable section blocks
  const isHome = route === ''

  const renderSectionHeading = (tag, title, useH1 = false) => (
    <>
      <small>{tag}</small>
      {useH1 ? <h1>{title}</h1> : <h2>{title}</h2>}
    </>
  )

  const RouteLink = ({ to, className = 'btn', children }) => (
    <a
      className={className}
      href={`#/${to}`}
      onClick={(e) => {
        e.preventDefault()
        navigateTo(to)
      }}
    >
      {children}
    </a>
  )

  const solutionsSection = (useH1 = false) => (
    <section>
      {renderSectionHeading('Solutions', 'Four ways to work together.', useH1)}
      <AccordionBlock
        rows={OFFERS.map(([slug, title, lead, desc]) => [
          title,
          <p key={slug}>
            {lead} {desc}
            <br />
            <RouteLink to={`solutions/${slug}`} className="line">
              Explore approach
            </RouteLink>
          </p>,
        ])}
      />
    </section>
  )

  const platformSection = (
    <section>
      <small>Distribution</small>
      <h2>Where does your audience listen?</h2>
      <TabsBlock
        rows={PLATFORMS.map(([name, heading, body]) => [
          name,
          <>
            <h3>{heading}</h3>
            <p>{body}</p>
            <RouteLink to={name.toLowerCase()} className="line">
              Explore {name}
            </RouteLink>
          </>,
        ])}
      />
    </section>
  )

  const gallerySection = (
    <section className="dark">
      <small>Illustrative campaign concepts</small>
      <h2>Content in action.</h2>
      <TabsBlock
        rows={[
          ...PLATFORMS.map(([name, , , formatTitle, snippet]) => [
            name,
            <>
              <h3>{formatTitle}</h3>
              <p>{snippet}</p>
            </>,
          ]),
          [
            'Video demo',
            <>
              <h3>30-second walkthrough</h3>
              <p>
                Open on a crowded inbox. Show one rule that sorts requests by urgency. Finish
                with a close-up of the first sorted ticket.
              </p>
            </>,
          ],
          [
            'Founder post',
            <>
              <h3>Behind the roadmap</h3>
              <p>
                We postponed our biggest feature after watching five teams set up their accounts.
                Here’s what we rebuilt instead.
              </p>
            </>,
          ],
        ]}
      />
    </section>
  )

  const casesSection = (
    <section>
      <small>Use cases · Illustrative plans</small>
      <h2>What are you launching?</h2>
      <TabsBlock
        rows={NICHES.map(([name, creatorRole, channel, example], i) => [
          name,
          <>
            <h3>{OFFERS[i % 4][1]}</h3>
            <p>
              {creatorRole} on {channel} — {example}
            </p>
            <RouteLink to="campaign-studio">Build a brief</RouteLink>
          </>,
        ])}
      />
    </section>
  )

  const processSection = (
    <section id="process" className="dark">
      <small>How it works</small>
      <h2>The Attention Engine.</h2>
      <TabsBlock
        rows={PROCESS_STEPS.map(([stepName, heading, body]) => [
          stepName,
          <>
            <h3>{heading}</h3>
            <p>{body}</p>
          </>,
        ])}
      />
    </section>
  )

  const matchSection = (
    <section>
      <small>Creator matching · Example</small>
      <h2>Who should tell the story?</h2>
      <TabsBlock
        rows={MATCH_CRITERIA.map(([name, desc]) => [name, <p key={name}>{desc}</p>])}
      />
    </section>
  )

  const brandsSection = (useH1 = false) => (
    <section className="dark">
      {renderSectionHeading(
        'For brands',
        'Your next launch deserves a conversation.',
        useH1
      )}
      <p>
        Share the audience, the product and the action you want people to take. We’ll shape the
        brief, shortlist creators and coordinate publishing through reporting.
      </p>
      <RouteLink to="brands">Explore brand campaigns</RouteLink>
    </section>
  )

  const creatorsSection = (
    <section>
      <small>For creators</small>
      <h2>Your influence. Your opportunity.</h2>
      <p>
        Bring your own voice to paid collaborations on LinkedIn and X. Review the scope, rights
        and compensation before accepting a brief.
      </p>
      <RouteLink to="creators">For creators</RouteLink>
    </section>
  )

  const commercialSection = (
    <section>
      <small>Client deliverables</small>
      <h2>What lands on your desk.</h2>
      <AccordionBlock rows={COMMERCIAL_ITEMS} />
      <p>Every scope is agreed individually.</p>
      <RouteLink to="contact" className="line">
        Request a custom proposal
      </RouteLink>
    </section>
  )

  const plannerSection = (
    <section className="dark">
      <small>Campaign Studio</small>
      <h2>Turn an idea into a brief.</h2>
      <p>
        Describe your product and choose your audience. Get a suggested creator mix, publishing
        plan and asset checklist to share with your team.
      </p>
      <RouteLink to="campaign-studio">Build a brief</RouteLink>
    </section>
  )

  const reportSection = (
    <section>
      <small>Reporting preview</small>
      <h2>What happened after publication?</h2>
      <p>Demonstration data — not live campaign results.</p>
      <TabsBlock
        rows={REPORT_DATA.map((channel) => [
          channel.name,
          <div key={channel.name}>
            {channel.metrics.map((m, idx) => (
              <div key={m.label}>
                {m.label} · {m.value.toLocaleString()}
                <meter max={m.max} value={m.value} />
                {idx < channel.metrics.length - 1 && <br />}
              </div>
            ))}
          </div>,
        ])}
      />
      <p>
        Post analytics depend on creator access. Traffic and conversions require tracking and an
        agreed attribution window.
      </p>
    </section>
  )

  const aboutSection = (useH1 = false) => (
    <section className="dark">
      {renderSectionHeading(
        'About Creators Crew',
        'Engineered for attention. Built for scale.',
        useH1
      )}
      <p>
        Creators Crew brings brands and independent creators together for LinkedIn and X campaigns
        in India and international markets. We handle the work between the first product demo and
        the final report.
      </p>
      <RouteLink to="about" className="line">
        About the Crew
      </RouteLink>
    </section>
  )

  const safetySection = (
    <section>
      <small>Quality &amp; brand safety</small>
      <h2>Trust starts with the brief.</h2>
      <AccordionBlock rows={SAFETY_ITEMS} />
    </section>
  )

  const faqSection = (
    <section id="faq">
      <small>Frequently asked questions</small>
      <h2>Before we start.</h2>
      <AccordionBlock rows={FAQ_ITEMS} />
    </section>
  )

  const endSection = (
    <section className="dark">
      <small>Creators Crew</small>
      <h2>Let’s start something people talk about.</h2>
      <div className="actions">
        <RouteLink to="contact">Start a Campaign</RouteLink>
        <RouteLink to="join">Join the Crew</RouteLink>
      </div>
    </section>
  )

  const manifestoSection = (
    <section id="introText">
      <small>Our philosophy</small>
      <h2>The internet moves through people.</h2>
      <p>
        A buyer asks a peer which tool to trust. A builder tries a demo someone shared. We help
        brands earn a place in those conversations.
      </p>
    </section>
  )

  const pageBody = useMemo(() => {
    if (['join', 'contact', 'campaign-studio'].includes(route)) {
      return <MaskWizard path={route} />
    }

    if (route === '') {
      return (
        <>
          <GlassHero onNavigate={navigateTo} />
          <OfferIndex onNavigate={navigateTo} />
          <ExperienceShelf />
          <ScopeRuler onNavigate={navigateTo} />
          {manifestoSection}
          <NetworkSlider onNavigate={navigateTo} />
          {platformSection}
          {solutionsSection(false)}
          {gallerySection}
          {casesSection}
          {processSection}
          {matchSection}
          {brandsSection(false)}
          {creatorsSection}
          {commercialSection}
          {plannerSection}
          {reportSection}
          {aboutSection(false)}
          {safetySection}
          {faqSection}
          {endSection}
        </>
      )
    }

    if (route === 'brands') {
      return (
        <>
          {brandsSection(true)}
          <OfferIndex onNavigate={navigateTo} />
          {solutionsSection(false)}
          {casesSection}
          {processSection}
          {commercialSection}
          {reportSection}
          {faqSection}
          {endSection}
        </>
      )
    }

    if (route === 'creators') {
      return (
        <>
          <section className="dark">
            <small>For creators</small>
            <h1>Your influence. Your opportunity.</h1>
            <p>
              Write, demonstrate or explain products you know. Build a draft with your best work,
              audience and preferred rates.
            </p>
            <RouteLink to="join">Join the Crew</RouteLink>
          </section>
          <NetworkSlider onNavigate={navigateTo} />
          {gallerySection}
          <section>
            <small>Application process</small>
            <h2>From profile to partnership.</h2>
            <p>
              Prepare your profile, share it with the team and discuss fit if a relevant brief
              becomes available. Confirm deliverables, disclosure, payment and usage rights before
              production. Applying does not guarantee work.
            </p>
          </section>
          {safetySection}
          {faqSection}
          {endSection}
        </>
      )
    }

    if (route === 'solutions') {
      return (
        <>
          <OfferIndex onNavigate={navigateTo} />
          {solutionsSection(true)}
          {gallerySection}
          {commercialSection}
          {endSection}
        </>
      )
    }

    if (route.startsWith('solutions/')) {
      const slug = route.split('/')[1]
      const offer = OFFERS.find(([u]) => u === slug)
      if (offer) {
        return (
          <>
            <section className="dark">
              <small>{offer[1]}</small>
              <h1>{offer[2]}</h1>
              <p>{offer[3]}</p>
              <RouteLink to="campaign-studio">Build a brief</RouteLink>
            </section>
            {platformSection}
            {gallerySection}
            {commercialSection}
            {endSection}
          </>
        )
      }
    }

    if (route === 'linkedin' || route === 'x') {
      const plat = PLATFORMS.find(([n]) => n.toLowerCase() === route)
      const [pName, pHead, pBody, pFmt, pSnippet] = plat
      return (
        <>
          <section className="dark">
            <small>{pName} campaigns</small>
            <h1>{pHead}</h1>
            <p>{pBody}</p>
            <RouteLink to="contact">Start a Campaign</RouteLink>
          </section>
          <section>
            <small>Illustrative format</small>
            <h2>{pFmt}</h2>
            <p>{pSnippet}</p>
          </section>
          {gallerySection}
          {processSection}
          {reportSection}
          <section>
            <small>{pName} FAQ</small>
            <h2>Channel planning</h2>
            <AccordionBlock
              rows={[
                [
                  pName === 'X'
                    ? 'How do we handle replies?'
                    : 'Who reviews a technical post?',
                  pName === 'X'
                    ? 'Prepare answers with the product team and route support questions to an agreed contact.'
                    : 'A subject specialist checks the facts before the creator publishes in their own voice.',
                ],
              ]}
            />
          </section>
          {endSection}
        </>
      )
    }

    if (route === 'network') {
      return (
        <>
          <ExperienceShelf />
          <NetworkSlider onNavigate={navigateTo} />
          {matchSection}
          {safetySection}
          {creatorsSection}
          {endSection}
        </>
      )
    }

    if (route === 'about') {
      return (
        <>
          {aboutSection(true)}
          <ExperienceShelf />
          {manifestoSection}
          {processSection}
          {safetySection}
          {endSection}
        </>
      )
    }

    if (route === 'privacy') {
      return (
        <section>
          <small>Beta information</small>
          <h1>Privacy</h1>
          <p>
            Form answers stay in the current page until you leave, submit, or reload. Copy and
            download actions place a copy on your device. External social sites have their own
            privacy practices. A formal privacy policy is pending approval.
          </p>
        </section>
      )
    }

    if (route === 'terms') {
      return (
        <section>
          <small>Beta information</small>
          <h1>Terms</h1>
          <p>
            Campaign examples and planning suggestions are illustrative. No quote, booking or
            creator agreement is created through this preview. Formal terms are pending approval.
          </p>
        </section>
      )
    }

    return (
      <section>
        <small>404</small>
        <h1>Page unavailable</h1>
        <RouteLink to="">Home</RouteLink>
      </section>
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route])

  return (
    <div className="mask-site">
      <a
        className="notice"
        href="#/campaign-studio"
        onClick={(e) => {
          e.preventDefault()
          navigateTo('campaign-studio')
        }}
      >
        Campaign Studio is in beta. &nbsp; Build your first brief →
      </a>

      <header>
        <a
          className="logo"
          href="#/"
          onClick={(e) => {
            e.preventDefault()
            navigateTo('')
          }}
        >
          Creators <i>Crew</i>
        </a>

        <nav id="links" className={menuOpen ? 'open' : ''}>
          <a
            href="#/brands"
            onClick={(e) => {
              e.preventDefault()
              navigateTo('brands')
            }}
          >
            For Brands
          </a>
          <a
            href="#/creators"
            onClick={(e) => {
              e.preventDefault()
              navigateTo('creators')
            }}
          >
            For Creators
          </a>
          <a
            href="#/solutions"
            onClick={(e) => {
              e.preventDefault()
              navigateTo('solutions')
            }}
          >
            Solutions
          </a>
          <a
            href="#/#process"
            onClick={(e) => {
              e.preventDefault()
              navigateTo('#process')
            }}
          >
            How It Works
          </a>
          <a
            href="#/about"
            onClick={(e) => {
              e.preventDefault()
              navigateTo('about')
            }}
          >
            About
          </a>
          <a
            href="#/#experience"
            onClick={(e) => {
              e.preventDefault()
              navigateTo('#experience')
            }}
          >
            Experience
          </a>
        </nav>

        <div className="header-actions">
          {onOpenAuth && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onOpenAuth('signin')}
            >
              Sign in
            </button>
          )}
          <a
            className="btn"
            href="#/contact"
            onClick={(e) => {
              e.preventDefault()
              navigateTo('contact')
            }}
          >
            Start a Campaign
          </a>
          <button
            id="menu"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="links"
            onClick={() => setMenuOpen((o) => !o)}
          >
            Menu
          </button>
        </div>
      </header>

      <div id="curtain" ref={veilRef} aria-hidden="true" hidden>
        <div>
          <span>CC</span>
        </div>
        <div />
      </div>

      <aside className="bottom-dock" aria-label="Quick navigation">
        <a
          href="#/"
          aria-current={isHome ? 'page' : 'false'}
          onClick={(e) => {
            e.preventDefault()
            navigateTo('')
          }}
        >
          Home
        </a>
        <a
          href="#/brands"
          aria-current={route === 'brands' ? 'page' : 'false'}
          onClick={(e) => {
            e.preventDefault()
            navigateTo('brands')
          }}
        >
          Brands
        </a>
        <a
          href="#/creators"
          aria-current={route === 'creators' ? 'page' : 'false'}
          onClick={(e) => {
            e.preventDefault()
            navigateTo('creators')
          }}
        >
          Creators
        </a>
      </aside>

      <main ref={mainRef} tabIndex={-1}>
        {pageBody}
      </main>

      <footer>
        <a
          className="logo"
          href="#/"
          onClick={(e) => {
            e.preventDefault()
            navigateTo('')
          }}
        >
          Creators <i>Crew</i>
        </a>
        <a
          href="#/campaign-studio"
          onClick={(e) => {
            e.preventDefault()
            navigateTo('campaign-studio')
          }}
        >
          Campaign Studio
        </a>
        <a
          href="#/network"
          onClick={(e) => {
            e.preventDefault()
            navigateTo('network')
          }}
        >
          Network
        </a>
        <a
          href="#/join"
          onClick={(e) => {
            e.preventDefault()
            navigateTo('join')
          }}
        >
          Join the Crew
        </a>
        <a
          href="#/#faq"
          onClick={(e) => {
            e.preventDefault()
            navigateTo('#faq')
          }}
        >
          FAQs
        </a>
        <a
          href="https://www.instagram.com/creat0rscrew/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Instagram ↗
        </a>
        <a
          href="https://www.linkedin.com/company/creat0rscrew/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn ↗
        </a>
        <a
          href="#/privacy"
          onClick={(e) => {
            e.preventDefault()
            navigateTo('privacy')
          }}
        >
          Privacy
        </a>
        <a
          href="#/terms"
          onClick={(e) => {
            e.preventDefault()
            navigateTo('terms')
          }}
        >
          Terms
        </a>
        {onOpenAuth && (
          <button type="button" onClick={() => onOpenAuth('signin')}>
            Sign in
          </button>
        )}
        {onOpenAdmin && (
          <button type="button" onClick={onOpenAdmin}>
            Admin
          </button>
        )}
      </footer>
    </div>
  )
}
