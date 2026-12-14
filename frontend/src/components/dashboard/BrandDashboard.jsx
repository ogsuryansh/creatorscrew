import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2,
  Plus,
  Check,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Loader2,
  RefreshCw,
  Video,
  Trash2,
  Eye,
  Heart,
  MessageSquare,
  Share2,
  SlidersHorizontal,
} from 'lucide-react'
import { FORMAT_OPTIONS } from '../auth'

const FORMAT_LABELS = {
  video_clips: 'Video Clips',
  ugc: 'UGC',
  linkedin: 'LinkedIn',
  x: 'X',
}

export default function BrandDashboard({ user, launchModalOpen, onSetLaunchModalOpen }) {
  const [campaigns, setCampaigns] = useState([])
  const [clips, setClips] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [editingClipId, setEditingClipId] = useState(null)
  const [statsForm, setStatsForm] = useState({ views: '0', likes: '0', comments: '0', shares: '0' })

  const [form, setForm] = useState({
    title: '',
    companyName: user.companyName || user.name || '',
    formats: ['video_clips', 'ugc'],
    cpmRate: '3.50',
    budget: '2500',
    sourceVideoUrl: '',
    brief: '',
  })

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

  const toggleFormat = (id) => {
    setForm((prev) => {
      const exists = prev.formats.includes(id)
      const next = exists ? prev.formats.filter((f) => f !== id) : [...prev.formats, id]
      return { ...prev, formats: next.length ? next : [id] }
    })
  }

  const handleLaunchCampaign = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Enter a campaign title.')
      return
    }
    if (form.formats.includes('video_clips') && !form.sourceVideoUrl.trim()) {
      setError('Add a source video or raw footage link so clippers know what to clip.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title.trim(),
          companyName: form.companyName.trim(),
          formats: form.formats,
          cpmRate: Number(form.cpmRate) || 3.5,
          budget: Number(form.budget) || 2500,
          sourceVideoUrl: form.sourceVideoUrl.trim(),
          brief: form.brief.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Unable to launch campaign.')

      setCampaigns((prev) => [data.campaign, ...prev])
      onSetLaunchModalOpen(false)
      setForm((f) => ({ ...f, title: '', sourceVideoUrl: '', brief: '' }))
      setToast('Campaign launched! Sent for admin approval before going live to clippers.')
      setTimeout(() => setToast(''), 5000)
    } catch (err) {
      setError(err?.message || 'Unable to launch campaign.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteCampaign = async (id) => {
    const res = await fetch(`/api/campaigns/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      setCampaigns((prev) => prev.filter((c) => c.id !== id))
      setClips((prev) => prev.filter((cl) => cl.campaignId !== id))
    }
  }

  const handleClipReview = async (clipId, status) => {
    const res = await fetch(`/api/clips/${clipId}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      const data = await res.json()
      setClips((prev) =>
        prev.map((cl) => (cl.id === clipId ? data.clip : cl))
      )
    }
  }

  const openStatsEditor = (cl) => {
    setEditingClipId(cl.id)
    setStatsForm({
      views: String(cl.views || 0),
      likes: String(cl.likes || 0),
      comments: String(cl.comments || 0),
      shares: String(cl.shares || 0),
    })
  }

  const handleSaveStats = async (e, clipId) => {
    e.preventDefault()
    const res = await fetch(`/api/clips/${clipId}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        views: Number(statsForm.views) || 0,
        likes: Number(statsForm.likes) || 0,
        comments: Number(statsForm.comments) || 0,
        shares: Number(statsForm.shares) || 0,
      }),
    })
    if (res.ok) {
      const data = await res.json()
      setClips((prev) => prev.map((cl) => (cl.id === clipId ? data.clip : cl)))
      setEditingClipId(null)
    }
  }

  const handleDeleteClip = async (clipId) => {
    const res = await fetch(`/api/clips/${clipId}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      setClips((prev) => prev.filter((cl) => cl.id !== clipId))
    }
  }

  const totalBudget = campaigns.reduce((sum, c) => sum + Number(c.budget || 0), 0)
  const approvedClips = clips.filter((cl) => cl.status === 'approved')
  const totalVerifiedViews = approvedClips.reduce((sum, cl) => sum + Number(cl.views || 0), 0)
  const totalEstimatedPayout = approvedClips.reduce(
    (sum, cl) => sum + Number(cl.estimatedPayout || 0),
    0
  )

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20">
      {/* Toast */}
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA] mb-3">
            <Building2 className="w-3.5 h-3.5" />
            <span>Company / Brand Workspace</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            {user.companyName || user.name || 'Brand'} Campaigns
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5 max-w-xl">
            Launch multi-format clipping campaigns, track approval status, and review creator submissions in one place.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start">
          <button
            type="button"
            onClick={loadWorkspace}
            className="h-10 px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 dark:bg-[#0E1015] dark:hover:bg-[#1A1A22] dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-zinc-200 inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => onSetLaunchModalOpen(true)}
            className="h-10 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-[0_8px_24px_rgba(37,99,235,0.35)] inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Launch Campaign</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-1">Launched Campaigns</p>
          <p className="text-3xl font-extrabold text-slate-950 dark:text-white">{campaigns.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-1">Live (Approved)</p>
          <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {campaigns.filter((c) => c.status === 'approved').length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-1">Verified Views</p>
          <p className="text-3xl font-extrabold text-[#2563EB] dark:text-[#60A5FA]">
            {totalVerifiedViews >= 1000
              ? `${(totalVerifiedViews / 1000).toFixed(1)}K`
              : totalVerifiedViews.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-1">Pool / Est. Payout</p>
          <p className="text-2xl font-extrabold text-slate-950 dark:text-white">
            ${totalBudget.toLocaleString()}
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 ml-1.5">
              (${totalEstimatedPayout.toFixed(2)} accrued)
            </span>
          </p>
        </div>
      </div>

      {/* My Campaigns */}
      <section id="my-campaigns" className="mb-14">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">Your Campaigns</h2>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-12 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-[#3B82F6]" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-10 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-1">
              You haven&apos;t launched a campaign yet
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-500 max-w-md mx-auto mb-5">
              Set your formats, CPM rate, and budget pool. Once approved by an admin, clippers can immediately start creating and submitting posts.
            </p>
            <button
              type="button"
              onClick={() => onSetLaunchModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Launch your first campaign</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {campaigns.map((c) => {
              const clipCount = clips.filter((cl) => cl.campaignId === c.id).length
              return (
                <div
                  key={c.id}
                  className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-bold text-slate-950 dark:text-white">{c.title}</h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${
                          c.status === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                            : c.status === 'disapproved'
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {c.status === 'approved' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : c.status === 'disapproved' ? (
                          <XCircle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {c.status === 'pending' ? 'Pending Admin Approval' : c.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-zinc-400">
                      ${Number(c.cpmRate || 3.5).toFixed(2)} / 1K views · $
                      {Number(c.budget || 2500).toLocaleString()} pool · {clipCount} creator submission
                      {clipCount === 1 ? '' : 's'}
                    </p>

                    {c.sourceVideoUrl && (
                      <a
                        href={c.sourceVideoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:text-[#2563EB] dark:text-[#93C5FD] hover:underline"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span className="truncate max-w-md">{c.sourceVideoUrl}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    )}

                    {c.brief && (
                      <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                        {c.brief}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(c.formats || []).map((f) => (
                        <span
                          key={f}
                          className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 dark:bg-[#161922] dark:border-slate-200 dark:border-white/[0.06] text-[10px] text-slate-700 dark:text-zinc-300"
                        >
                          {FORMAT_LABELS[f] || f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDeleteCampaign(c.id)}
                      className="h-9 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Incoming Creator Clip Submissions */}
      <section id="creator-submissions">
        <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-4">
          Creator Submissions ({clips.length})
        </h2>
        {clips.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-6 text-xs text-slate-500 dark:text-zinc-500">
            No creator clips submitted yet. Once your campaign is approved, clippers will post links here.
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
              const isEditing = editingClipId === cl.id

              return (
                <div
                  key={cl.id}
                  className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-slate-950 dark:text-white">
                          {cl.creatorName || cl.creatorEmail}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#161922] text-[10px] text-slate-700 dark:text-zinc-300">
                          {FORMAT_LABELS[cl.format] || cl.format}
                        </span>
                        <span className="text-xs text-slate-600 dark:text-zinc-400">on {cl.campaignTitle}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${
                            cl.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                              : cl.status === 'rejected'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                          }`}
                        >
                          {cl.status === 'submitted' ? 'Pending Review' : cl.status}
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

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {cl.status === 'submitted' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleClipReview(cl.id, 'approved')}
                            className="h-8 px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClipReview(cl.id, 'rejected')}
                            className="h-8 px-3 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}

                      {cl.status === 'approved' && (
                        <>
                          <button
                            type="button"
                            onClick={() => (isEditing ? setEditingClipId(null) : openStatsEditor(cl))}
                            className="h-8 px-3 rounded-lg bg-[#2563EB]/20 hover:bg-[#2563EB]/30 border border-[#3B82F6]/40 text-[#2563EB] dark:text-[#93C5FD] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>{isEditing ? 'Cancel' : 'Update Stats'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClipReview(cl.id, 'rejected')}
                            className="h-8 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer"
                          >
                            Revoke
                          </button>
                        </>
                      )}

                      {cl.status === 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleClipReview(cl.id, 'approved')}
                          className="h-8 px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
                        >
                          Re-approve
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteClip(cl.id)}
                        title="Delete submission"
                        className="h-8 px-2.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Performance Stats Strip (shown when Approved) */}
                  {cl.status === 'approved' && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3 border-t border-slate-200 dark:border-white/[0.06]">
                      <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#0C0C10] dark:border-slate-200 dark:border-white/[0.06] px-3 py-2.5">
                        <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <Eye className="w-3 h-3 text-[#2563EB] dark:text-[#60A5FA]" />
                          Views
                        </p>
                        <p className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">
                          {views.toLocaleString()}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#0C0C10] dark:border-slate-200 dark:border-white/[0.06] px-3 py-2.5">
                        <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <Heart className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                          Likes
                        </p>
                        <p className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">
                          {likes.toLocaleString()}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#0C0C10] dark:border-slate-200 dark:border-white/[0.06] px-3 py-2.5">
                        <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-[#2563EB] dark:text-[#60A5FA]" />
                          Comments
                        </p>
                        <p className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">
                          {comments.toLocaleString()}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#0C0C10] dark:border-slate-200 dark:border-white/[0.06] px-3 py-2.5">
                        <p className="text-[10px] font-mono uppercase text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <Share2 className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          Eng. Rate
                        </p>
                        <p className="text-sm font-bold text-slate-950 dark:text-white mt-0.5">{engRate}%</p>
                      </div>
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-2.5">
                        <p className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-300/80">
                          Est. Payout
                        </p>
                        <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
                          ${payout.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Inline Update Stats Form */}
                  {isEditing && (
                    <form
                      onSubmit={(e) => handleSaveStats(e, cl.id)}
                      className="pt-3 border-t border-slate-200 dark:border-white/[0.06] grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end"
                    >
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-zinc-400 mb-1">
                          Views
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={statsForm.views}
                          onChange={(e) => setStatsForm((s) => ({ ...s, views: e.target.value }))}
                          className="w-full h-9 px-2.5 rounded-lg bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-xs text-slate-950 dark:text-white focus:outline-none focus:border-[#3B82F6]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-zinc-400 mb-1">
                          Likes
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={statsForm.likes}
                          onChange={(e) => setStatsForm((s) => ({ ...s, likes: e.target.value }))}
                          className="w-full h-9 px-2.5 rounded-lg bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-xs text-slate-950 dark:text-white focus:outline-none focus:border-[#3B82F6]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-zinc-400 mb-1">
                          Comments
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={statsForm.comments}
                          onChange={(e) => setStatsForm((s) => ({ ...s, comments: e.target.value }))}
                          className="w-full h-9 px-2.5 rounded-lg bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-xs text-slate-950 dark:text-white focus:outline-none focus:border-[#3B82F6]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-zinc-400 mb-1">
                          Shares
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={statsForm.shares}
                          onChange={(e) => setStatsForm((s) => ({ ...s, shares: e.target.value }))}
                          className="w-full h-9 px-2.5 rounded-lg bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-xs text-slate-950 dark:text-white focus:outline-none focus:border-[#3B82F6]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer col-span-2 sm:col-span-1"
                      >
                        Save Stats
                      </button>
                    </form>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Launch Campaign Modal */}
      <AnimatePresence>
        {launchModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && onSetLaunchModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="relative w-full max-w-lg rounded-3xl bg-white border border-slate-200 dark:bg-[#0E1015] dark:border-white/[0.1] p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
            >
              <button
                type="button"
                onClick={() => onSetLaunchModalOpen(false)}
                aria-label="Close"
                className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <p className="text-[11px] font-mono uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] mb-1">
                New Bounty Sprint
              </p>
              <h3 className="text-2xl font-bold text-slate-950 dark:text-white mb-5">Launch a Campaign</h3>

              <form onSubmit={handleLaunchCampaign} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                      Campaign Title
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder="Product Launch Clipping Wave"
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#3B82F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                      Company / Brand Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.companyName}
                      onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
                      placeholder="Acme Labs"
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#3B82F6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Target Formats
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {FORMAT_OPTIONS.map((fmt) => {
                      const selected = form.formats.includes(fmt.id)
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => toggleFormat(fmt.id)}
                          className={`h-9 px-2 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#2563EB] border-[#2563EB] text-white'
                              : 'bg-[#161922] border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                          <span>{fmt.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                      CPM Rate ($ / 1K views)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      value={form.cpmRate}
                      onChange={(e) => setForm((f) => ({ ...f, cpmRate: e.target.value }))}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white focus:outline-none focus:border-[#3B82F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                      Total Budget ($)
                    </label>
                    <input
                      type="number"
                      step="100"
                      min="250"
                      value={form.budget}
                      onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                      className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white focus:outline-none focus:border-[#3B82F6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Source Video / Footage Link{' '}
                    <span className="text-slate-500 dark:text-zinc-500 font-normal">
                      {form.formats.includes('video_clips') ? '(required for Video Clips)' : '(optional)'}
                    </span>
                  </label>
                  <div className="relative">
                    <Video className="w-4 h-4 text-slate-500 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="url"
                      required={form.formats.includes('video_clips')}
                      value={form.sourceVideoUrl}
                      onChange={(e) => setForm((f) => ({ ...f, sourceVideoUrl: e.target.value }))}
                      placeholder="https://youtube.com/watch?v=... or Google Drive link"
                      className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#3B82F6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    Creative Brief &amp; Guidelines
                  </label>
                  <textarea
                    rows={3}
                    value={form.brief}
                    onChange={(e) => setForm((f) => ({ ...f, brief: e.target.value }))}
                    placeholder="Key talking points, hook style, captions, or rules..."
                    className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#161922] dark:border-white/[0.08] text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>

                {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Launching...</span>
                    </>
                  ) : (
                    <span>Launch Campaign for Review</span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
