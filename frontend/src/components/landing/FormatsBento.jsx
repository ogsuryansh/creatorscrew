import { Film, Sparkles } from 'lucide-react'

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
    title: 'Short-Form Video Clips',
    channels: 'Reels · TikTok · YouTube Shorts',
    desc: 'Turn long-form podcasts, founder interviews, and product demos into high-retention vertical cuts with custom hooks and captions.',
    badge: 'High Volume',
    accent: 'text-[#A78BFA] bg-[#7C3AED]/15 border-[#8B5CF6]/25',
    icon: Film,
  },
  {
    id: 'ugc',
    title: 'Native UGC Creators',
    channels: 'TikTok · Instagram · Paid Social',
    desc: 'Authentic product walkthroughs, unboxings, and routine integrations filmed by creators who match your actual buyer profile.',
    badge: 'Creative Testing',
    accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/25',
    icon: Sparkles,
  },
  {
    id: 'linkedin',
    title: 'LinkedIn Operator Posts',
    channels: 'B2B Feeds · Founder & PM Voices',
    desc: 'Sharp narrative posts, teardown carousels, and workflow case studies written by trusted practitioners in your niche.',
    badge: 'B2B Reach',
    accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/25',
    icon: LinkedInIcon,
  },
  {
    id: 'x',
    title: 'X Launch Threads',
    channels: 'X / Twitter · Tech & Culture',
    desc: 'Fast-moving launch breakdowns, visual threads, and community commentary that put your product into active timeline conversations.',
    badge: 'Real-Time Buzz',
    accent: 'text-zinc-200 bg-white/[0.08] border-white/[0.14]',
    icon: XIcon,
  },
]

export default function FormatsBento() {
  return (
    <section id="formats" className="py-20 border-t border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-[#A78BFA] mb-2">
              Distribution Channels
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Every format your audience actually reads and watches.
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-sm">
            Instead of betting a whole quarter on one placement, deploy coordinated sprints across four native formats.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FORMATS.map((fmt) => {
            const Icon = fmt.icon
            return (
              <div
                key={fmt.id}
                className="group rounded-2xl bg-[#121216] border border-white/[0.08] hover:border-white/[0.16] p-6 sm:p-7 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${fmt.accent}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#1E1E24] text-zinc-300 border border-white/[0.07]">
                    {fmt.badge}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white tracking-tight mb-1">
                  {fmt.title}
                </h3>
                <p className="text-[11px] font-mono text-zinc-500 mb-3">
                  {fmt.channels}
                </p>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {fmt.desc}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
