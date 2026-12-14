import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

const FORMAT_RATES = [
  { id: 'video', label: 'Video Clips', cpm: 3.5 },
  { id: 'ugc', label: 'UGC', cpm: 4.5 },
  { id: 'linkedin', label: 'LinkedIn', cpm: 5.0 },
  { id: 'x', label: 'X Threads', cpm: 2.8 },
]

export default function PayoutEstimator({ onOpenAuth }) {
  const [viewsK, setViewsK] = useState(250) // in thousands (50K - 2000K)
  const [selectedFormat, setSelectedFormat] = useState(FORMAT_RATES[0])

  const estimatedBudget = Math.round(viewsK * selectedFormat.cpm)
  const estimatedPieces = Math.max(8, Math.round(viewsK / 18))

  const formattedViews =
    viewsK >= 1000 ? `${(viewsK / 1000).toFixed(1)}M` : `${viewsK}K`

  return (
    <section id="estimator" className="py-20 border-t border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-[#121216] border border-white/[0.08] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-mono uppercase tracking-widest text-[#A78BFA] mb-2">
              Campaign &amp; Payout Estimator
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
              Model your reach or creator earnings.
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Select a format and target view volume to estimate the campaign bounty pool—or how much a clipping sprint pays out.
            </p>

            {/* Format selector */}
            <div className="flex flex-wrap gap-2 mb-6">
              {FORMAT_RATES.map((fmt) => {
                const active = fmt.id === selectedFormat.id
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setSelectedFormat(fmt)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#7C3AED]/20 border-[#8B5CF6] text-white'
                        : 'bg-[#1A1A21] border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {fmt.label} · ${fmt.cpm.toFixed(2)}
                  </button>
                )
              })}
            </div>

            {/* Slider */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-zinc-400 font-medium">Target verified views</span>
                <span className="font-mono font-semibold text-white">{formattedViews} views</span>
              </div>
              <input
                type="range"
                min={50}
                max={2000}
                step={50}
                value={viewsK}
                onChange={(e) => setViewsK(Number(e.target.value))}
                aria-label="Target verified views"
                className="crew-slider"
              />
              <div className="flex justify-between text-[10px] font-mono text-zinc-500 mt-1.5">
                <span>50K</span>
                <span>500K</span>
                <span>1M</span>
                <span>2M</span>
              </div>
            </div>
          </div>

          {/* Result Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#0B0B0E] border border-white/[0.08] p-6 sm:p-7">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.06]">
                <span className="text-xs text-zinc-400">
                  Estimated bounty pool ({selectedFormat.label})
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  ${selectedFormat.cpm.toFixed(2)} / 1K
                </span>
              </div>

              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-2">
                ${estimatedBudget.toLocaleString()}
              </div>
              <p className="text-xs text-zinc-400 mb-6">
                Typically yields ~{estimatedPieces} distributed pieces across vetted creator accounts.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup', 'brand')}
                  className="h-11 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:from-[#6D28D9] hover:to-[#7C3AED] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <span>Start as a Brand</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup', 'creator')}
                  className="h-11 rounded-xl bg-[#18181F] hover:bg-[#22222B] border border-white/[0.1] text-zinc-200 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Claim Bounties as Clipper
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
