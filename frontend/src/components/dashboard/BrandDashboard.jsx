import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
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
import { apiFetch } from '../../lib/api'

const FORMAT_OPTIONS = [
  { id: 'video_clips', label: 'Video Clips' },
  { id: 'ugc', label: 'UGC' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'x', label: 'X' },
]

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
  const [statsForm, setStatsForm] = useState({ views: '', likes: '', comments: '', shares: '' })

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
      const res = await apiFetch('/api/campaigns')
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
      const res = await apiFetch('/api/campaigns', {
        method: 'POST',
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
    const res = await apiFetch(`/api/campaigns/${id}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      setCampaigns((prev) => prev.filter((c) => c.id !== id))
      setClips((prev) => prev.filter((cl) => cl.campaignId !== id))
    }
  }

  const handleClipReview = async (clipId, status) => {
    const res = await apiFetch(`/api/clips/${clipId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      const data = await res.json()
      setClips((prev) => prev.map((cl) => (cl.id === clipId ? data.clip : cl)))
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
    const res = await apiFetch(`/api/clips/${clipId}`, {
      method: 'PATCH',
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
    const res = await apiFetch(`/api/clips/${clipId}`, {
      method: 'DELETE',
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
    <>
      {/* Editorial Hero & Metric Ledger */}
      <section className="dash-hero">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="dash-toast"
            >
              <CheckCircle2 size={15} />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="dash-hero-top">
          <div>
            <small>Company / Brand Workspace</small>
            <h1>
              {user.companyName || user.name || 'Brand'} <em>campaigns.</em>
            </h1>
            <p>
              Launch multi-format clipping sprints, track admin approval status, and review
              creator submissions in one place.
            </p>
          </div>

          <div className="dash-hero-actions">
            <button type="button" className="btn-ghost" onClick={loadWorkspace}>
              <RefreshCw size={13} style={{ display: 'inline', marginRight: 6 }} />
              Refresh
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onSetLaunchModalOpen(true)}
            >
              <Plus size={15} />
              <span>Launch Campaign</span>
            </button>
          </div>
        </div>

        <div className="dash-metrics">
          <div className="dash-metric">
            <small>Launched Campaigns</small>
            <strong>{campaigns.length}</strong>
          </div>
          <div className="dash-metric">
            <small>Live (Approved)</small>
            <strong className="earn">
              {campaigns.filter((c) => c.status === 'approved').length}
            </strong>
          </div>
          <div className="dash-metric">
            <small>Verified Views</small>
            <strong className="accent">
              {totalVerifiedViews >= 1000
                ? `${(totalVerifiedViews / 1000).toFixed(1)}K`
                : totalVerifiedViews.toLocaleString()}
            </strong>
          </div>
          <div className="dash-metric">
            <small>Pool / Est. Payout</small>
            <strong>
              ${totalBudget.toLocaleString()}
              <sub>(${totalEstimatedPayout.toFixed(2)} accrued)</sub>
            </strong>
          </div>
        </div>
      </section>

      {/* Your Campaigns */}
      <section id="my-campaigns" className="dark">
        <div className="dash-bar">
          <div>
            <small>Campaign Directory</small>
            <h2>Your campaigns.</h2>
          </div>
        </div>

        {loading ? (
          <div className="dash-empty">
            <Loader2 size={22} className="animate-spin" style={{ margin: '0 auto', color: '#c8eaff' }} />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="dash-empty">
            <strong>You haven&apos;t launched a campaign yet</strong>
            <p>
              Set your formats, CPM rate, and budget pool. Once approved by an admin, clippers
              can immediately start creating and submitting posts.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => onSetLaunchModalOpen(true)}
            >
              <Plus size={15} />
              <span>Launch your first campaign</span>
            </button>
          </div>
        ) : (
          <div className="dash-rows">
            {campaigns.map((c) => {
              const clipCount = clips.filter((cl) => cl.campaignId === c.id).length
              return (
                <div key={c.id} className="dash-row">
                  <div className="dash-row-top">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="dash-row-title">
                        <strong>{c.title}</strong>
                        <span className={`dash-status ${c.status || 'pending'}`}>
                          {c.status === 'approved' ? (
                            <CheckCircle2 size={12} />
                          ) : c.status === 'disapproved' ? (
                            <XCircle size={12} />
                          ) : (
                            <Clock size={12} />
                          )}
                          {c.status === 'pending' ? 'Pending Admin Approval' : c.status}
                        </span>
                      </div>

                      <p className="dash-brief" style={{ marginTop: 8 }}>
                        ${Number(c.cpmRate || 3.5).toFixed(2)} / 1K views · $
                        {Number(c.budget || 2500).toLocaleString()} pool · {clipCount} creator
                        submission{clipCount === 1 ? '' : 's'}
                      </p>

                      {c.sourceVideoUrl && (
                        <a
                          href={c.sourceVideoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="dash-link"
                        >
                          <Video size={13} />
                          <span>{c.sourceVideoUrl}</span>
                          <ExternalLink size={12} />
                        </a>
                      )}

                      {c.brief && <p className="dash-brief">{c.brief}</p>}

                      <div className="dash-tags">
                        {(c.formats || []).map((f) => (
                          <span key={f} className="dash-tag">
                            {FORMAT_LABELS[f] || f}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="dash-btn-sm bad"
                      onClick={() => handleDeleteCampaign(c.id)}
                    >
                      <Trash2 size={13} />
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
        <div className="dash-bar">
          <div>
            <small>Verification &amp; Stats</small>
            <h2>Creator submissions ({clips.length}).</h2>
          </div>
        </div>

        {clips.length === 0 ? (
          <div className="dash-empty">
            <strong>No creator clips submitted yet</strong>
            <p>Once your campaign is approved, clippers will post live URLs here.</p>
          </div>
        ) : (
          <div className="dash-rows">
            {clips.map((cl) => {
              const views = Number(cl.views || 0)
              const likes = Number(cl.likes || 0)
              const comments = Number(cl.comments || 0)
              const shares = Number(cl.shares || 0)
              const payout = Number(cl.estimatedPayout || 0)
              const engRate =
                views > 0 ? (((likes + comments + shares) / views) * 100).toFixed(1) : '0.0'
              const isEditing = editingClipId === cl.id

              return (
                <div key={cl.id} className="dash-row">
                  <div className="dash-row-top">
                    <div style={{ minWidth: 0 }}>
                      <div className="dash-row-title">
                        <strong>{cl.creatorName || cl.creatorEmail}</strong>
                        <span className="dash-tag">
                          {FORMAT_LABELS[cl.format] || cl.format}
                        </span>
                        <span style={{ fontSize: 13, color: '#888' }}>
                          on {cl.campaignTitle}
                        </span>
                        <span className={`dash-status ${cl.status || 'submitted'}`}>
                          {cl.status === 'submitted' ? 'Pending Review' : cl.status}
                        </span>
                      </div>

                      <a
                        href={cl.postUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="dash-link"
                      >
                        <span>{cl.postUrl}</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {cl.status === 'submitted' && (
                        <>
                          <button
                            type="button"
                            className="dash-btn-sm good"
                            onClick={() => handleClipReview(cl.id, 'approved')}
                          >
                            <Check size={13} />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            className="dash-btn-sm bad"
                            onClick={() => handleClipReview(cl.id, 'rejected')}
                          >
                            <X size={13} />
                            <span>Reject</span>
                          </button>
                        </>
                      )}

                      {cl.status === 'approved' && (
                        <>
                          <button
                            type="button"
                            className="dash-btn-sm info"
                            onClick={() =>
                              isEditing ? setEditingClipId(null) : openStatsEditor(cl)
                            }
                          >
                            <SlidersHorizontal size={13} />
                            <span>{isEditing ? 'Cancel' : 'Update Stats'}</span>
                          </button>
                          <button
                            type="button"
                            className="dash-btn-sm"
                            onClick={() => handleClipReview(cl.id, 'rejected')}
                          >
                            Revoke
                          </button>
                        </>
                      )}

                      {cl.status === 'rejected' && (
                        <button
                          type="button"
                          className="dash-btn-sm good"
                          onClick={() => handleClipReview(cl.id, 'approved')}
                        >
                          Re-approve
                        </button>
                      )}

                      <button
                        type="button"
                        className="dash-btn-sm bad"
                        onClick={() => handleDeleteClip(cl.id)}
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {cl.status === 'approved' && (
                    <div className="dash-stats-strip">
                      <div className="dash-stat-cell">
                        <small>
                          <Eye size={11} /> Views
                        </small>
                        <strong>{views.toLocaleString()}</strong>
                      </div>
                      <div className="dash-stat-cell">
                        <small>
                          <Heart size={11} /> Likes
                        </small>
                        <strong>{likes.toLocaleString()}</strong>
                      </div>
                      <div className="dash-stat-cell">
                        <small>
                          <MessageSquare size={11} /> Comments
                        </small>
                        <strong>{comments.toLocaleString()}</strong>
                      </div>
                      <div className="dash-stat-cell">
                        <small>
                          <Share2 size={11} /> Eng. Rate
                        </small>
                        <strong>{engRate}%</strong>
                      </div>
                      <div className="dash-stat-cell payout">
                        <small>Est. Payout</small>
                        <strong>${payout.toFixed(2)}</strong>
                      </div>
                    </div>
                  )}

                  {isEditing && (
                    <form
                      onSubmit={(e) => handleSaveStats(e, cl.id)}
                      className="dash-stats-form"
                    >
                      <label>
                        Views
                        <input
                          type="number"
                          min="0"
                          value={statsForm.views}
                          onChange={(e) =>
                            setStatsForm((s) => ({ ...s, views: e.target.value }))
                          }
                        />
                      </label>
                      <label>
                        Likes
                        <input
                          type="number"
                          min="0"
                          value={statsForm.likes}
                          onChange={(e) =>
                            setStatsForm((s) => ({ ...s, likes: e.target.value }))
                          }
                        />
                      </label>
                      <label>
                        Comments
                        <input
                          type="number"
                          min="0"
                          value={statsForm.comments}
                          onChange={(e) =>
                            setStatsForm((s) => ({ ...s, comments: e.target.value }))
                          }
                        />
                      </label>
                      <label>
                        Shares
                        <input
                          type="number"
                          min="0"
                          value={statsForm.shares}
                          onChange={(e) =>
                            setStatsForm((s) => ({ ...s, shares: e.target.value }))
                          }
                        />
                      </label>
                      <button type="submit" className="btn">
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
            className="dash-modal-backdrop"
            onClick={(e) => e.target === e.currentTarget && onSetLaunchModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="dash-modal"
            >
              <button
                type="button"
                className="dash-modal-close"
                aria-label="Close"
                onClick={() => onSetLaunchModalOpen(false)}
              >
                <X size={16} />
              </button>

              <small>New Bounty Sprint</small>
              <h3>Launch a Campaign</h3>

              <form onSubmit={handleLaunchCampaign} className="dash-modal-form">
                <div className="dash-modal-grid2">
                  <label>
                    Campaign Title
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder="Product Launch Clipping Wave"
                    />
                  </label>
                  <label>
                    Company / Brand Name
                    <input
                      type="text"
                      required
                      value={form.companyName}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, companyName: e.target.value }))
                      }
                      placeholder="Acme Labs"
                    />
                  </label>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#aaa' }}>
                    Target Formats
                  </span>
                  <div className="dash-format-grid">
                    {FORMAT_OPTIONS.map((fmt) => {
                      const selected = form.formats.includes(fmt.id)
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleFormat(fmt.id)}
                        >
                          {selected && <Check size={12} />}
                          <span>{fmt.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="dash-modal-grid2">
                  <label>
                    CPM Rate ($ / 1K views)
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      value={form.cpmRate}
                      onChange={(e) => setForm((f) => ({ ...f, cpmRate: e.target.value }))}
                    />
                  </label>
                  <label>
                    Total Budget ($)
                    <input
                      type="number"
                      step="100"
                      min="250"
                      value={form.budget}
                      onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                    />
                  </label>
                </div>

                <label>
                  Source Video / Footage Link{' '}
                  <span style={{ color: '#666', fontWeight: 400 }}>
                    {form.formats.includes('video_clips')
                      ? '(required for Video Clips)'
                      : '(optional)'}
                  </span>
                  <input
                    type="url"
                    required={form.formats.includes('video_clips')}
                    value={form.sourceVideoUrl}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, sourceVideoUrl: e.target.value }))
                    }
                    placeholder="https://youtube.com/watch?v=... or Google Drive link"
                  />
                </label>

                <label>
                  Creative Brief &amp; Guidelines
                  <textarea
                    rows={3}
                    value={form.brief}
                    onChange={(e) => setForm((f) => ({ ...f, brief: e.target.value }))}
                    placeholder="Key talking points, hook style, captions, or rules..."
                  />
                </label>

                {error && <p className="dash-error">{error}</p>}

                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? 'Launching…' : 'Launch Campaign for Review →'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
