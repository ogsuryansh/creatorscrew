import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, CheckCircle2, Film, Sparkles, Clock, BarChart3 } from 'lucide-react'

const CAMPAIGN_TABS = [
  {
    id: 'video',
    label: 'Video Clips',
    rate: '$3.50',
    unit: '/ 1K views',
    spec: '9:16 vertical cuts · 15–55s · captions burned',
    platforms: 'Reels · TikTok · Shorts',
    items: [
      { handle: '@devon.cuts', title: 'Founder podcast hook #14', views: '84.2K', payout: '$294.70', status: 'Verified' },
      { handle: '@clipsbynia', title: 'Demo speedrun breakdown', views: '51.9K', payout: '$181.65', status: 'Verified' },
      { handle: '@marco.edits', title: 'Product reveal reaction', views: '19.4K', payout: '$67.90', status: 'Tracking' },
    ],
  },
  {
    id: 'ugc',
    label: 'UGC',
    rate: '$4.50',
    unit: '/ 1K views',
    spec: 'Native creator-led review · raw + edited hook',
    platforms: 'TikTok · Instagram',
    items: [
      { handle: '@sara.builds', title: '3-day workflow switch test', views: '42.6K', payout: '$191.70', status: 'Verified' },
      { handle: '@kyle.studio', title: 'Desk setup integration', views: '31.0K', payout: '$139.50', status: 'Verified' },
      { handle: '@tessa.daily', title: 'Unboxing & first setup', views: '14.8K', payout: '$66.60', status: 'Tracking' },
    ],
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    rate: '$5.00',
    unit: '/ 1K views',
    spec: 'B2B operator narrative · carousel or native post',
    platforms: 'LinkedIn Feed',
    items: [
      { handle: 'in/rohan-ops', title: 'How we cut onboarding 40%', views: '28.4K', payout: '$142.00', status: 'Verified' },
      { handle: 'in/claire-gtm', title: 'Q4 distribution playbook', views: '22.1K', payout: '$110.50', status: 'Verified' },
      { handle: 'in/jules-pm', title: 'Teardown: pricing page UX', views: '9.6K', payout: '$48.00', status: 'Tracking' },
    ],
  },
  {
    id: 'x',
    label: 'X Threads',
    rate: '$2.80',
    unit: '/ 1K views',
    spec: '4–7 post breakdown · visual proof + link reply',
    platforms: 'X / Twitter',
    items: [
      { handle: '@alexshipped', title: '7 lessons from scaling clips', views: '96.0K', payout: '$268.80', status: 'Verified' },
      { handle: '@noah_growth', title: 'Why micro-creators convert', views: '47.5K', payout: '$133.00', status: 'Verified' },
      { handle: '@mira_writes', title: 'Launch day thread recap', views: '18.2K', payout: '$50.96', status: 'Tracking' },
    ],
  },
]

export default function Hero({ onOpenContact, onOpenAuth }) {
  const [activeTab, setActiveTab] = useState('video')
  const current = CAMPAIGN_TABS.find((t) => t.id === activeTab) || CAMPAIGN_TABS[0]

  return (
    <section id="top" className="relative pt-28 pb-20 sm:pt-36 sm:pb-28 overflow-hidden">
      {/* Subtle architectural grid & restrained blue wash */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.045] dark:opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(15,23,42,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.5) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.12)_0%,transparent_70%)] blur-2xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#0E1015] border border-slate-200 dark:border-white/[0.08] shadow-xs dark:shadow-none text-[11px] font-medium text-slate-700 dark:text-zinc-300 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
            <span>Multi-format content clipping &amp; distribution</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.04] text-slate-950 dark:text-white mb-5">
            One brief.{' '}
            <span className="text-[#2563EB] dark:text-[#3B82F6]">
              Four formats.
            </span>{' '}
            Verified views.
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed max-w-xl mb-8">
            CreatorsCrew lets brands turn raw footage, launches, and product stories into distributed clips, UGC, LinkedIn posts, and X threads—while creators earn transparent payouts per 1K verified views.
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-8">
            <button
              type="button"
              onClick={() => onOpenContact('brand')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Launch a campaign</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'creator')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-900 dark:bg-[#0E1015] dark:hover:bg-[#191920] dark:border-white/[0.1] dark:text-zinc-200 text-sm font-semibold shadow-xs dark:shadow-none transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Join as a clipper</span>
            </button>
          </div>

          {/* Grounded spec strip */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200 dark:border-white/[0.08] max-w-md">
            <div>
              <p className="text-xs font-semibold text-slate-950 dark:text-white">4 Formats</p>
              <p className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">Clips, UGC, LI, X</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-950 dark:text-white">CPM Payouts</p>
              <p className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">Per 1K real views</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-950 dark:text-white">1 Managed Brief</p>
              <p className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">No DM spreadsheets</p>
            </div>
          </div>
        </div>

        {/* Right Interactive Campaign Ledger */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl bg-white dark:bg-[#0E1015] border border-slate-200 dark:border-white/[0.08] shadow-[0_20px_60px_rgba(15,23,42,0.08)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.65)] overflow-hidden">
            {/* Top window bar */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#16161C] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Film className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                <span className="text-xs font-semibold text-slate-900 dark:text-zinc-200">
                  Live Bounty Ledger
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                View tracking on
              </span>
            </div>

            {/* Interactive Format Tabs */}
            <div className="px-4 pt-3 pb-2 border-b border-slate-200 dark:border-white/[0.06] flex items-center gap-1.5 overflow-x-auto">
              {CAMPAIGN_TABS.map((tab) => {
                const isSelected = tab.id === activeTab
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-slate-950 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="hero-ledger-tab"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-slate-100 border border-slate-200 dark:bg-[#171B24] dark:border-white/[0.1]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Tab Content */}
            <div className="p-4 sm:p-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  {/* Rate & Spec Summary */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D0D11] border border-slate-200 dark:border-white/[0.06] mb-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                        {current.platforms}
                      </p>
                      <p className="text-xs text-slate-700 dark:text-zinc-300 mt-1">{current.spec}</p>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-[#2563EB]/10 border border-[#2563EB]/25 text-right">
                      <span className="text-sm font-bold text-[#2563EB] dark:text-[#60A5FA]">{current.rate}</span>
                      <span className="text-[11px] text-slate-600 dark:text-zinc-400 ml-1">{current.unit}</span>
                    </div>
                  </div>

                  {/* Submissions List */}
                  <div className="space-y-2">
                    {current.items.map((item) => (
                      <div
                        key={item.handle}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/70 hover:bg-slate-100/80 dark:bg-[#18181F] dark:hover:bg-[#1D1D26] border border-slate-200/80 dark:border-white/[0.05] transition-colors"
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-semibold text-slate-950 dark:text-white truncate block">
                            {item.title}
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-500 font-mono mt-0.5">
                            {item.handle}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right">
                            <p className="text-xs font-semibold text-slate-900 dark:text-zinc-200 flex items-center justify-end gap-1">
                              <BarChart3 className="w-3 h-3 text-[#2563EB] dark:text-[#60A5FA]" />
                              {item.views}
                            </p>
                            <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                              {item.payout}
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                              item.status === 'Verified'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20'
                                : 'bg-blue-50 text-[#2563EB] border-blue-200 dark:bg-[#2563EB]/15 dark:text-[#93C5FD] dark:border-[#3B82F6]/25'
                            }`}
                          >
                            {item.status === 'Verified' ? (
                              <CheckCircle2 className="w-2.5 h-2.5" />
                            ) : (
                              <Clock className="w-2.5 h-2.5" />
                            )}
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Footer note inside ledger */}
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#2563EB] dark:text-[#3B82F6]" />
                  Click formats above to preview rates
                </span>
                <span className="font-mono">Sample campaign preview</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
