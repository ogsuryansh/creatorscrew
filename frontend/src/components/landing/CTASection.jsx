import { ArrowRight } from 'lucide-react'

export function CTASection({ onOpenContact, onOpenAuth }) {
  return (
    <section className="py-20 border-t border-slate-200 dark:border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="relative rounded-3xl bg-[#0F172A] dark:bg-gradient-to-br dark:from-[#0A101F] dark:via-[#0E1015] dark:to-[#0E1015] border border-slate-800 dark:border-white/[0.1] p-8 sm:p-12 overflow-hidden">
          <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#2563EB]/20 blur-[90px]" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs font-mono uppercase tracking-widest text-[#93C5FD] mb-2">
                Ready when you are
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
                Ship your next distribution sprint.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Launch a campaign in minutes, apply as a clipper, or talk directly with our team about a custom multi-format rollout.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenContact('brand')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#09090B] hover:bg-zinc-200 text-xs font-bold transition-colors cursor-pointer"
              >
                <span>Let&apos;s talk</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Create account</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer({ onOpenContact, onOpenAuth, onOpenAdmin }) {
  return (
    <footer className="border-t border-slate-200 dark:border-white/[0.06] py-10 bg-white dark:bg-transparent">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <a href="#top" className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
            <span className="w-6 h-6 rounded-md bg-[#2563EB] text-white flex items-center justify-center text-[11px] font-extrabold">
              C
            </span>
            <span>
              Creators<span className="text-[#2563EB] dark:text-[#60A5FA]">Crew</span>
            </span>
          </a>
          <p className="text-xs text-slate-500 dark:text-zinc-500 mt-2">
            © {new Date().getFullYear()} CreatorsCrew. Multi-format content distribution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-zinc-400">
          <a href="#formats" className="hover:text-slate-950 dark:hover:text-white transition-colors">Formats</a>
          <a href="#workflow" className="hover:text-slate-950 dark:hover:text-white transition-colors">Workflow</a>
          <a href="#estimator" className="hover:text-slate-950 dark:hover:text-white transition-colors">Estimator</a>
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => onOpenContact('brand')}
            className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            Contact
          </button>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#2563EB] hover:text-[#1D4ED8] dark:text-[#60A5FA] dark:hover:text-[#93C5FD] font-medium transition-colors cursor-pointer"
            >
              Admin
            </button>
          )}
        </div>
      </div>
    </footer>
  )
}
