import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Film, Sparkles, TrendingUp, Zap } from 'lucide-react'

function LinkedInMiniIcon() {
  return (
    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  )
}

function XMiniIcon() {
  return (
    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function ClippingPreviewCard() {
  return (
    <motion.div
      animate={{ y: [0, -7, 0] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      className="relative w-full max-w-[320px] rounded-2xl bg-[#121218]/90 border border-white/[0.12] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl"
    >
      {/* Subtle top edge highlight */}
      <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/70 to-transparent" />

      {/* Card Header */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[#7C3AED]/25 border border-[#8B5CF6]/40 flex items-center justify-center text-[#A78BFA]">
            <Zap className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-white leading-tight">
              SaaS Launch Sprint
            </p>
            <p className="text-[10px] text-zinc-400 leading-tight">
              Multi-format distribution
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Active
        </span>
      </div>

      {/* Multi-format Badges */}
      <div className="grid grid-cols-2 gap-2 mb-3.5">
        <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#1E1E26] border border-white/[0.07]">
          <span className="w-6 h-6 rounded-md bg-[#7C3AED]/20 text-[#A78BFA] flex items-center justify-center shrink-0">
            <Film className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-zinc-100 truncate">Video Clip</p>
            <p className="text-[9px] text-zinc-400">Reels / Shorts</p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#1E1E26] border border-white/[0.07]">
          <span className="w-6 h-6 rounded-md bg-cyan-500/15 text-cyan-300 flex items-center justify-center shrink-0">
            <LinkedInMiniIcon />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-zinc-100 truncate">LinkedIn</p>
            <p className="text-[9px] text-zinc-400">B2B Post</p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#1E1E26] border border-white/[0.07]">
          <span className="w-6 h-6 rounded-md bg-white/[0.08] text-zinc-100 flex items-center justify-center shrink-0">
            <XMiniIcon />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-zinc-100 truncate">X Thread</p>
            <p className="text-[9px] text-zinc-400">Viral Breakdown</p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#1E1E26] border border-white/[0.07]">
          <span className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-zinc-100 truncate">UGC Hook</p>
            <p className="text-[9px] text-zinc-400">Creator Native</p>
          </div>
        </div>
      </div>

      {/* Payout Rate & Metrics Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 border border-emerald-400/25">
          <TrendingUp className="w-3 h-3 text-emerald-300" />
          <span className="text-[11px] font-bold text-emerald-300">$3.50</span>
          <span className="text-[10px] text-cyan-200/80">/ 1K views</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex -space-x-1.5">
            <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] border border-[#121218]" />
            <span className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 border border-[#121218]" />
            <span className="w-5 h-5 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 border border-[#121218]" />
          </div>
          <span className="text-[10px] font-medium text-zinc-400">140+ clippers</span>
        </div>
      </div>
    </motion.div>
  )
}

export default function OverlayPanel({ isSignUp, onToggleMode }) {
  return (
    <motion.div
      initial={false}
      animate={{ x: isSignUp ? '0%' : '100%' }}
      transition={{ type: 'spring', stiffness: 250, damping: 28, mass: 0.9 }}
      className="hidden md:flex absolute top-0 left-0 w-1/2 h-full z-20 flex-col justify-between p-9 overflow-hidden bg-gradient-to-br from-[#171226] via-[#1C1433] to-[#0E0E13] border-white/[0.08]"
      style={{
        borderRightWidth: isSignUp ? '1px' : '0px',
        borderLeftWidth: isSignUp ? '0px' : '1px',
      }}
    >
      {/* Decorative Atmospheric Glows */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#7C3AED]/30 blur-[80px]" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-cyan-500/15 blur-[80px]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Brand Mark */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.45)]">
            <span className="text-white font-extrabold text-sm tracking-tight">C</span>
          </div>
          <span className="font-bold text-base tracking-tight text-white">
            Creator<span className="text-[#A78BFA]">Crew</span>
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-white/[0.06] text-cyan-300 border border-white/[0.08]">
          Multi-Format
        </span>
      </div>

      {/* Floating Mini UI Preview Card */}
      <div className="relative z-10 flex flex-col items-center justify-center my-4">
        <ClippingPreviewCard />
      </div>

      {/* Dynamic Copy & Switch CTA */}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={isSignUp ? 'overlay-signin' : 'overlay-signup'}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <h3 className="text-2xl font-bold tracking-tight text-white mb-2">
              {isSignUp
                ? 'Welcome back to the crew.'
                : 'Turn every format into reach.'}
            </h3>
            <p className="text-xs leading-relaxed text-zinc-300/90 mb-5 max-w-[340px]">
              {isSignUp
                ? 'Already clipping campaigns or tracking creator payouts? Sign in to pick up right where you left off.'
                : 'One hub for brands launching clipping bounties and creators earning per 1K views across Video, UGC, LinkedIn, and X.'}
            </p>

            <button
              type="button"
              onClick={onToggleMode}
              className="group inline-flex items-center gap-2.5 px-6 py-2.5 rounded-xl bg-white/[0.09] hover:bg-white/[0.15] border border-white/[0.16] text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 shadow-[0_8px_24px_rgba(0,0,0,0.3)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
            >
              <span>{isSignUp ? 'Sign In' : 'Sign Up'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#A78BFA] transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
