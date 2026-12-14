import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Minus } from 'lucide-react'

const WORKFLOWS = {
  brand: [
    {
      step: '01',
      title: 'Set budget & CPM rate',
      detail: 'Define your campaign pool, target formats, and payout per 1,000 verified views.',
    },
    {
      step: '02',
      title: 'Drop source footage & brief',
      detail: 'Upload raw demos, podcasts, talking points, and brand guardrails in one place.',
    },
    {
      step: '03',
      title: 'Review & approve clips',
      detail: 'Vetted clippers and creators submit drafts. Approve what fits your brand voice.',
    },
    {
      step: '04',
      title: 'Pay for verified reach',
      detail: 'Track impressions across platforms and double down on hooks that actually convert.',
    },
  ],
  creator: [
    {
      step: '01',
      title: 'Pick live bounties',
      detail: 'Browse open brand campaigns filtered by format (Clips, UGC, LinkedIn, X) and CPM.',
    },
    {
      step: '02',
      title: 'Create in your style',
      detail: 'Cut clips, film native UGC, or write sharp threads tailored to your own audience.',
    },
    {
      step: '03',
      title: 'Submit live links',
      detail: 'Paste your published post URL. Views and engagement sync automatically.',
    },
    {
      step: '04',
      title: 'Earn per 1K views',
      detail: 'No chasing invoices. Get paid directly as your content hits verified view milestones.',
    },
  ],
}

export default function WorkflowSection() {
  const [tab, setTab] = useState('brand')
  const steps = WORKFLOWS[tab]

  return (
    <section id="workflow" className="py-20 border-t border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#0C0C0F]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header + Mode Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-2">
              Operating Rhythm
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Built for both sides of the feed.
            </h2>
          </div>

          <div className="relative inline-grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200 dark:bg-[#16161C] dark:border-white/[0.08] self-start">
            {[
              { id: 'brand', label: 'For Brands' },
              { id: 'creator', label: 'For Clippers & Creators' },
            ].map((item) => {
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative z-10 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-white'
                      : 'text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="workflow-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-[#2563EB] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 4-Step Flow */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14"
          >
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-slate-50 dark:bg-[#0E1015] border border-slate-200 dark:border-white/[0.08] p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-mono font-semibold text-[#2563EB] dark:text-[#60A5FA]">{item.step}</span>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white mt-4 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Clean Comparison Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-slate-50 dark:bg-[#0E1015] border border-slate-200 dark:border-white/[0.07] p-6 sm:p-7">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-2">
              Traditional approach
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-zinc-200 mb-5">
              One-off macro sponsorship
            </h3>
            <ul className="space-y-3 text-xs text-slate-600 dark:text-zinc-400">
              {[
                'Budget locked into 1–2 creators regardless of outcome',
                'Single creative angle tested per campaign cycle',
                'Manual outreach, contracts, and invoice chasing',
                'Flat upfront fee with zero view-based protection',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-slate-400 dark:text-zinc-600 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#0F172A] dark:bg-gradient-to-br dark:from-[#0B1220] dark:to-[#0E1015] border border-[#2563EB]/30 p-6 sm:p-7 text-white shadow-sm">
            <p className="text-xs font-mono uppercase tracking-wider text-[#93C5FD] mb-2">
              CreatorsCrew model
            </p>
            <h3 className="text-xl font-bold text-white mb-5">
              Distributed multi-format mix
            </h3>
            <ul className="space-y-3 text-xs text-slate-200">
              {[
                'Spread budget across dozens of niche creators and clippers',
                'Test 10+ hooks across Video, UGC, LinkedIn, and X simultaneously',
                'Centralized brief, approvals, and automated view tracking',
                'Performance-aligned CPM payouts per 1,000 verified views',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
