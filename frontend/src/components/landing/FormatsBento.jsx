import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Film, Sparkles, ChevronLeft, ChevronRight, Check } from 'lucide-react'

function LinkedInIcon() {
  return (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

const FORMATS = [
  {
    id: 'video',
    indexLabel: '01 / 04',
    title: 'Short-Form Video Clips',
    channels: 'Reels · TikTok · YouTube Shorts',
    rate: '$3.50 / 1K views',
    desc: 'Turn long-form podcasts, founder interviews, and product demos into high-retention vertical cuts with custom hooks and captions.',
    badge: 'High Volume',
    accent: 'text-[#2563EB] bg-blue-50 border-blue-200 dark:text-[#60A5FA] dark:bg-[#2563EB]/15 dark:border-[#3B82F6]/30',
    icon: Film,
    deliverables: [
      '15–55s 9:16 vertical cuts from raw source footage',
      'Hook variations & clean burned-in subtitles',
      'Automated view tracking across short-form feeds',
    ],
  },
  {
    id: 'ugc',
    indexLabel: '02 / 04',
    title: 'Native UGC Creators',
    channels: 'TikTok · Instagram · Paid Social',
    rate: '$4.50 / 1K views',
    desc: 'Authentic product walkthroughs, unboxings, and routine integrations filmed by creators who match your actual buyer profile.',
    badge: 'Creative Testing',
    accent: 'text-slate-900 bg-slate-100 border-slate-200 dark:text-white dark:bg-white/[0.08] dark:border-white/[0.16]',
    icon: Sparkles,
    deliverables: [
      'Creator-native product demos & first-hand reviews',
      'Multiple opening hooks tested in parallel',
      'Usable for organic distribution & paid creative',
    ],
  },
  {
    id: 'linkedin',
    indexLabel: '03 / 04',
    title: 'LinkedIn Operator Posts',
    channels: 'B2B Feeds · Founder & PM Voices',
    rate: '$5.00 / 1K views',
    desc: 'Sharp narrative posts, teardown carousels, and workflow case studies written by trusted practitioners in your niche.',
    badge: 'B2B Reach',
    accent: 'text-[#2563EB] bg-blue-50 border-blue-200 dark:text-[#60A5FA] dark:bg-[#2563EB]/15 dark:border-[#3B82F6]/30',
    icon: LinkedInIcon,
    deliverables: [
      'Operator-led workflow stories & PDF carousels',
      'High-intent B2B audience distribution',
      'Pre-publish brand tone & link approval',
    ],
  },
  {
    id: 'x',
    indexLabel: '04 / 04',
    title: 'X Launch Threads',
    channels: 'X / Twitter · Tech & Culture',
    rate: '$2.80 / 1K views',
    desc: 'Fast-moving launch breakdowns, visual threads, and community commentary that put your product into active timeline conversations.',
    badge: 'Real-Time Buzz',
    accent: 'text-slate-900 bg-slate-100 border-slate-200 dark:text-zinc-100 dark:bg-white/[0.08] dark:border-white/[0.16]',
    icon: XIcon,
    deliverables: [
      '4–7 post product breakdowns with visual proof',
      'Coordinated launch-day timeline momentum',
      'Verified impression-based CPM payouts',
    ],
  },
]

export default function FormatsBento() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStart = useRef({ x: 0, y: 0 })

  const goTo = (index) => {
    const total = FORMATS.length
    setActiveIndex(((index % total) + total) % total)
  }

  const goPrev = () => goTo(activeIndex - 1)
  const goNext = () => goTo(activeIndex + 1)

  useEffect(() => {
    if (paused) return undefined
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FORMATS.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [paused])

  const handleTouchStart = (e) => {
    setPaused(true)
    const t = e.touches[0]
    touchStart.current = { x: t.clientX, y: t.clientY }
  }

  const handleTouchEnd = (e) => {
    const t = e.changedTouches[0]
    const dx = t.clientX - touchStart.current.x
    const dy = t.clientY - touchStart.current.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext()
      else goPrev()
    }
    setPaused(false)
  }

  return (
    <section id="formats" className="py-20 border-t border-slate-200 dark:border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-2">
              Distribution Channels
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Every format your audience actually reads and watches.
            </h2>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-4">
            <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-xs md:text-right">
              Deploy coordinated sprints across four native formats.
            </p>
            {/* Desktop Left / Right Controls */}
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous format"
                className="w-10 h-10 rounded-full bg-white hover:bg-[#2563EB] border border-slate-200 hover:border-[#2563EB] text-slate-700 hover:text-white dark:bg-[#0E1015] dark:hover:bg-[#2563EB] dark:border-white/[0.12] dark:hover:border-[#3B82F6] dark:text-zinc-200 dark:hover:text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next format"
                className="w-10 h-10 rounded-full bg-white hover:bg-[#2563EB] border border-slate-200 hover:border-[#2563EB] text-slate-700 hover:text-white dark:bg-[#0E1015] dark:hover:bg-[#2563EB] dark:border-white/[0.12] dark:hover:border-[#3B82F6] dark:text-zinc-200 dark:hover:text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Auto-Carousel Viewport */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Distribution Formats"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative overflow-hidden rounded-3xl touch-pan-y select-none"
        >
          <motion.div
            animate={{ x: `-${activeIndex * 100}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28, mass: 0.9 }}
            className="flex"
          >
            {FORMATS.map((fmt) => {
              const Icon = fmt.icon
              return (
                <div key={fmt.id} className="w-full shrink-0">
                  <div className="rounded-3xl bg-white dark:bg-[#0E1015] border border-slate-200 dark:border-white/[0.09] shadow-sm dark:shadow-none p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Left Column */}
                    <div className="lg:col-span-6 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-11 h-11 rounded-xl border flex items-center justify-center ${fmt.accent}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-500 block">
                              {fmt.indexLabel}
                            </span>
                            <span className="text-[11px] font-mono text-[#2563EB] dark:text-[#60A5FA]">
                              {fmt.channels}
                            </span>
                          </div>
                        </div>

                        <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-[#161922] dark:text-zinc-200 dark:border-white/[0.08]">
                          {fmt.badge}
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
                        {fmt.title}
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {fmt.desc}
                      </p>
                    </div>

                    {/* Right Column: Deliverables + Rate */}
                    <div className="lg:col-span-6 rounded-2xl bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.07] p-5 sm:p-6 space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/[0.06]">
                        <span className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                          Format Spec
                        </span>
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200 dark:bg-[#2563EB]/15 dark:text-[#93C5FD] dark:border-[#3B82F6]/30">
                          {fmt.rate}
                        </span>
                      </div>

                      <ul className="space-y-3">
                        {fmt.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-zinc-300"
                          >
                            <Check className="w-4 h-4 text-[#2563EB] dark:text-[#3B82F6] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )
            })}
          </motion.div>
        </div>

        {/* Pagination Dots + Mobile Swipe Hint */}
        <div className="mt-6 flex items-center justify-between">
          <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-500 md:hidden">
            Swipe left or right
          </span>
          <span className="hidden md:inline text-[11px] font-mono text-slate-500 dark:text-zinc-500">
            {paused ? 'Paused' : 'Auto-playing'} · {FORMATS[activeIndex].indexLabel}
          </span>

          <div className="flex items-center gap-2" role="tablist" aria-label="Slide pagination">
            {FORMATS.map((fmt, idx) => {
              const isActive = idx === activeIndex
              return (
                <button
                  key={fmt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${fmt.title}`}
                  onClick={() => goTo(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                    isActive
                      ? 'w-7 bg-[#2563EB] dark:bg-[#3B82F6]'
                      : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/20 dark:hover:bg-white/40'
                  }`}
                />
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
