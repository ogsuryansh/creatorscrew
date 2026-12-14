import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Search,
  ExternalLink,
  CheckCircle2,
  Clock,
  XCircle,
  Send,
  X,
  Loader2,
  RefreshCw,
  Video,
  Eye,
  Heart,
  MessageSquare,
  Share2,
} from 'lucide-react'
import { FORMAT_OPTIONS } from '../auth'

const FORMAT_LABELS = {
  video_clips: 'Video Clips',
  ugc: 'UGC',
  linkedin: 'LinkedIn',
  x: 'X',
}

export default function CreatorDashboard({ user }) {
  const [campaigns, setCampaigns] = useState([])
  const [clips, setClips] = useState([])
  const [loading, setLoading] = useState(true)
  const [formatFilter, setFormatFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [activeCampaign, setActiveCampaign] = useState(null)
  const [clipForm, setClipForm] = useState({ format: 'video_clips', postUrl: '', notes: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [toast, setToast] = useState('')

  const loadWorkspace = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/campaigns', { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setCampaigns(data.campaigns || [])
        setClips(data.clips || [])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadWorkspace()
  }, [loadWorkspace])

  const openSubmitModal = (campaign) => {
    setActiveCampaign(campaign)
    setClipForm({
      format: campaign.formats?.[0] || 'video_clips',
      postUrl: '',
      notes: '',
    })
    setSubmitError('')
  }

  const handleClipSubmit = async (e) => {
    e.preventDefault()
    if (!clipForm.postUrl.trim()) {
      setSubmitError('Please paste the link to your published clip or post.')
      return
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await fetch('/api/clips', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: activeCampaign.id,
          format: clipForm.format,
          postUrl: clipForm.postUrl.trim(),
          notes: clipForm.notes.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not submit clip.')

      setClips((prev) => [data.clip, ...prev])
      setActiveCampaign(null)
      setToast(`Submitted clip to "${activeCampaign.title}"`)
      setTimeout(() => setToast(''), 4000)
    } catch (err) {
      setSubmitError(err?.message || 'Unable to submit clip.')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesFormat =
      formatFilter === 'all' || (c.formats || []).includes(formatFilter)
    const q = query.trim().toLowerCase()
    const matchesSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.companyName.toLowerCase().includes(q) ||
      (c.brief || '').toLowerCase().includes(q)
    return matchesFormat && matchesSearch
  })

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2563EB]/15 border border-[#3B82F6]/30 text-[11px] font-semibold text-[#2563EB] dark:text-[#93C5FD] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Creator / Clipper Workspace</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Welcome back, {user.name || user.email.split('@')[0]}
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5 max-w-xl">
            Browse admin-approved brand bounties, pick your format, publish your content, and submit live links for verified CPM payouts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadWorkspace}
          className="h-10 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 dark:bg-[#0E1015] dark:hover:bg-[#1A1A22] dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-zinc-200 inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh feed</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-1">Available Campaigns</p>
          <p className="text-3xl font-extrabold text-slate-950 dark:text-white">{campaigns.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-1">My Submitted Clips</p>
          <p className="text-3xl font-extrabold text-slate-950 dark:text-white">{clips.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-1">Verified Views</p>
          <p className="text-3xl font-extrabold text-[#2563EB] dark:text-[#60A5FA]">
            {clips
              .filter((c) => c.status === 'approved')
              .reduce((sum, c) => sum + Number(c.views || 0), 0)
              .toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-1">Est. Earnings</p>
          <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            $
            {clips
              .filter((c) => c.status === 'approved')
              .reduce((sum, c) => sum + Number(c.estimatedPayout || 0), 0)
              .toFixed(2)}
          </p>
        </div>
      </div>

      {/* Available Campaigns Section */}
      <section id="available-campaigns" className="mb-14">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">Available Campaigns</h2>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[{ id: 'all', label: 'All Formats' }, ...FORMAT_OPTIONS].map((f) => {
                const active = formatFilter === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormatFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] border-[#2563EB] text-white'
                        : 'bg-[#0E1015] border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {f.label}
                  </button>
                )
              })}
            </div>

            <div className="relative sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search campaigns..."
                className="w-full h-9 pl-8 pr-3 rounded-xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none text-xs text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#3B82F6]"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-12 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-[#3B82F6]" />
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-10 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1">
              No live campaigns available yet
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-500 max-w-md mx-auto">
              Campaigns launched by companies appear here as soon as an admin approves them.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCampaigns.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none hover:border-[#3B82F6]/40 p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                        {c.companyName}
                      </p>
                      <h3 className="text-lg font-bold text-slate-950 dark:text-white mt-0.5">{c.title}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                      ${Number(c.cpmRate || 3.5).toFixed(2)} / 1K
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed mb-4">
                    {c.brief || 'Create high-retention clips or native posts matching brand guidelines.'}
                  </p>

                  {c.sourceVideoUrl && (
                    <a
                      href={c.sourceVideoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mb-4 px-3 py-2.5 rounded-xl bg-blue-50/70 hover:bg-blue-100/70 dark:bg-[#181820] dark:hover:bg-[#1E1E28] border border-[#3B82F6]/25 flex items-center justify-between gap-2 text-xs font-medium text-[#2563EB] dark:text-[#93C5FD] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <Video className="w-4 h-4 text-[#3B82F6] shrink-0" />
                        <span className="truncate">Source Video / Raw Footage</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-700 dark:text-zinc-300 shrink-0">
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </a>
                  )}

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {(c.formats || []).map((f) => (
                      <span
                        key={f}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.07] text-[11px] font-medium text-slate-700 dark:text-zinc-300"
                      >
                        {FORMAT_LABELS[f] || f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-600 dark:text-zinc-400">
                    Pool: <strong className="text-slate-950 dark:text-white">${Number(c.budget || 2500).toLocaleString()}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => openSubmitModal(c)}
                    className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Clip</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* My Submitted Clips */}
      <section id="my-clips">
        <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-4">My Submitted Clips ({clips.length})</h2>
        {clips.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-6 text-xs text-slate-500 dark:text-zinc-500">
            You haven&apos;t submitted any clips yet. Pick an available campaign above to get started.
          </div>
        ) : (
          <div className="space-y-3">
            {clips.map((cl) => {
              const views = Number(cl.views || 0)
              const likes = Number(cl.likes || 0)
              const comments = Number(cl.comments || 0)
              const shares = Number(cl.shares || 0)
              const payout = Number(cl.estimatedPayout || 0)
              const engRate = views > 0 ? (((likes + comments + shares) / views) * 100).toFixed(1) : '0.0'

              return (
                <div
                  key={cl.id}
                  className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-slate-950 dark:text-white">{cl.campaignTitle}</span>
                        <span className="px-2 py-0.5 rounded-md bg-[#161922] text-[10px] font-medium text-slate-700 dark:text-zinc-300">
                          {FORMAT_LABELS[cl.format] || cl.format}
                        </span>
                      </div>
                      <a
                        href={cl.postUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#2563EB] dark:text-[#60A5FA] hover:underline truncate max-w-md"
                      >
                        <span className="truncate">{cl.postUrl}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold capitalize border self-start sm:self-center ${
                        cl.status === 'approved'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                          : cl.status === 'rejected'
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {cl.status === 'approved' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : cl.status === 'rejected' ? (
                        <XCircle className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {cl.status}
                    </span>
                  </div>

                  {cl.status === 'approved' && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3 border-t border-slate-200 dark:border-white/[0.06]">
                      <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#0C0C10] dark:border-slate-200 dark:border-white/[0.06] px-3 py-2">
                        <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <Eye className="w-3 h-3 text-[#2563EB] dark:text-[#60A5FA]" />
                          Views
                        </p>
                        <p className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">{views.toLocaleString()}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#0C0C10] dark:border-slate-200 dark:border-white/[0.06] px-3 py-2">
                        <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <Heart className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                          Likes
                        </p>
                        <p className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">{likes.toLocaleString()}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#0C0C10] dark:border-slate-200 dark:border-white/[0.06] px-3 py-2">
                        <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-[#2563EB] dark:text-[#60A5FA]" />
                          Comments
                        </p>
                        <p className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">{comments.toLocaleString()}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#0C0C10] dark:border-slate-200 dark:border-white/[0.06] px-3 py-2">
                        <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <Share2 className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          Eng. Rate
                        </p>
                        <p className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">{engRate}%</p>
                      </div>
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-2">
                        <p className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-300/80">
                          Est. Earned
                        </p>
                        <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
                          ${payout.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Submit Clip Modal */}
      <AnimatePresence>
        {activeCampaign && (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setActiveCampaign(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="relative w-full max-w-md rounded-3xl bg-white border border-slate-200 dark:bg-[#0E1015] dark:border-white/[0.1] p-6 sm:p-7 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
            >
              <button
                type="button"
                onClick={() => setActiveCampaign(null)}
                aria-label="Close"
                className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <p className="text-[11px] font-mono uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA] mb-1">
                {activeCampaign.companyName}
              </p>
              <h3 className="text-xl font-bold text-slate-950 dark:text-white mb-4">
                Submit to {activeCampaign.title}
              </h3>

              {activeCampaign.sourceVideoUrl && (
                <a
                  href={activeCampaign.sourceVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mb-4 px-3 py-2 rounded-xl bg-blue-50/70 hover:bg-blue-100/70 dark:bg-[#181820] dark:hover:bg-[#1E1E28] border border-white/[0.08] flex items-center justify-between gap-2 text-xs text-[#2563EB] dark:text-[#93C5FD]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Video className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span>Open Source Video</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <form onSubmit={handleClipSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Format
                  </label>
                  <select
                    value={clipForm.format}
                    onChange={(e) => setClipForm((f) => ({ ...f, format: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white focus:outline-none focus:border-[#3B82F6]"
                  >
                    {FORMAT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Published Post / Clip URL
                  </label>
                  <input
                    type="url"
                    required
                    value={clipForm.postUrl}
                    onChange={(e) => setClipForm((f) => ({ ...f, postUrl: e.target.value }))}
                    placeholder="https://instagram.com/reel/..."
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Notes (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={clipForm.notes}
                    onChange={(e) => setClipForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Hook style, handle, or context..."
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>

                {submitError && <p className="text-xs text-rose-600 dark:text-rose-400">{submitError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit entry'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
