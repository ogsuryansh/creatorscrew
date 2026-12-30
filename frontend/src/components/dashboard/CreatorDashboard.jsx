import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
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
import { apiFetch } from '../../lib/api'

const FORMAT_LABELS = {
  video_clips: 'Video Clips',
  ugc: 'UGC',
  linkedin: 'LinkedIn',
  x: 'X',
}

const FORMAT_OPTIONS = [
  { id: 'video_clips', label: 'Video Clips' },
  { id: 'ugc', label: 'UGC' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'x', label: 'X' },
]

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
      const res = await apiFetch('/api/clips', {
        method: 'POST',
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

  const approvedClips = clips.filter((c) => c.status === 'approved')
  const verifiedViews = approvedClips.reduce((sum, c) => sum + Number(c.views || 0), 0)
  const estEarnings = approvedClips.reduce((sum, c) => sum + Number(c.estimatedPayout || 0), 0)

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
            <small>Creator / Clipper Workspace</small>
            <h1>
              Welcome back, <em>{user.name || user.email.split('@')[0]}.</em>
            </h1>
            <p>
              Browse admin-approved brand bounties, pick your format, publish content natively,
              and submit live URLs for verified CPM payouts.
            </p>
          </div>

          <div className="dash-hero-actions">
            <button type="button" className="btn-ghost" onClick={loadWorkspace}>
              <RefreshCw
                size={13}
                style={{
                  display: 'inline',
                  marginRight: 6,
                  animation: loading ? 'spin 1s linear infinite' : undefined,
                }}
              />
              Refresh feed
            </button>
          </div>
        </div>

        <div className="dash-metrics">
          <div className="dash-metric">
            <small>Available Campaigns</small>
            <strong>{campaigns.length}</strong>
          </div>
          <div className="dash-metric">
            <small>My Submitted Clips</small>
            <strong>{clips.length}</strong>
          </div>
          <div className="dash-metric">
            <small>Verified Views</small>
            <strong className="accent">{verifiedViews.toLocaleString()}</strong>
          </div>
          <div className="dash-metric">
            <small>Est. Earnings</small>
            <strong className="earn">${estEarnings.toFixed(2)}</strong>
          </div>
        </div>
      </section>

      {/* Available Campaigns */}
      <section id="available-campaigns" className="dark">
        <div className="dash-bar">
          <div>
            <small>Active Bounties</small>
            <h2>Available campaigns.</h2>
          </div>

          <div className="dash-controls">
            <div className="dash-pills">
              {[{ id: 'all', label: 'All Formats' }, ...FORMAT_OPTIONS].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={formatFilter === f.id}
                  onClick={() => setFormatFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="dash-search">
              <Search size={14} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search campaigns..."
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="dash-empty">
            <Loader2 size={22} className="animate-spin" style={{ margin: '0 auto', color: '#c8eaff' }} />
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="dash-empty">
            <strong>No live campaigns available yet</strong>
            <p>
              Campaigns launched by companies appear here as soon as an admin approves them.
            </p>
          </div>
        ) : (
          <div className="dash-grid">
            {filteredCampaigns.map((c) => (
              <article key={c.id} className="dash-card">
                <div>
                  <div className="dash-card-head">
                    <div>
                      <small>{c.companyName}</small>
                      <h3>{c.title}</h3>
                    </div>
                    <span className="dash-cpm">
                      ${Number(c.cpmRate || 3.5).toFixed(2)} / 1K
                    </span>
                  </div>

                  <p className="dash-brief">
                    {c.brief ||
                      'Create high-retention clips or native posts matching brand guidelines.'}
                  </p>

                  {c.sourceVideoUrl && (
                    <a
                      href={c.sourceVideoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="dash-source"
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <Video size={14} />
                        <span>Source Video / Raw Footage</span>
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        Open <ExternalLink size={12} />
                      </span>
                    </a>
                  )}

                  <div className="dash-tags">
                    {(c.formats || []).map((f) => (
                      <span key={f} className="dash-tag">
                        {FORMAT_LABELS[f] || f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="dash-card-foot">
                  <span className="dash-pool">
                    Pool: <strong>${Number(c.budget || 2500).toLocaleString()}</strong>
                  </span>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => openSubmitModal(c)}
                  >
                    <Send size={14} />
                    <span>Submit Clip</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* My Submitted Clips */}
      <section id="my-clips">
        <div className="dash-bar">
          <div>
            <small>Submission Ledger</small>
            <h2>My submitted clips ({clips.length}).</h2>
          </div>
        </div>

        {clips.length === 0 ? (
          <div className="dash-empty">
            <strong>No clips submitted yet</strong>
            <p>Pick an available campaign above to publish and submit your first entry.</p>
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

              return (
                <div key={cl.id} className="dash-row">
                  <div className="dash-row-top">
                    <div>
                      <div className="dash-row-title">
                        <strong>{cl.campaignTitle}</strong>
                        <span className="dash-tag">
                          {FORMAT_LABELS[cl.format] || cl.format}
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

                    <span className={`dash-status ${cl.status || 'submitted'}`}>
                      {cl.status === 'approved' ? (
                        <CheckCircle2 size={12} />
                      ) : cl.status === 'rejected' ? (
                        <XCircle size={12} />
                      ) : (
                        <Clock size={12} />
                      )}
                      {cl.status}
                    </span>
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
                        <small>Est. Earned</small>
                        <strong>${payout.toFixed(2)}</strong>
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
            className="dash-modal-backdrop"
            onClick={(e) => e.target === e.currentTarget && setActiveCampaign(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="dash-modal"
            >
              <button
                type="button"
                className="dash-modal-close"
                aria-label="Close"
                onClick={() => setActiveCampaign(null)}
              >
                <X size={16} />
              </button>

              <small>{activeCampaign.companyName}</small>
              <h3>Submit to {activeCampaign.title}</h3>

              {activeCampaign.sourceVideoUrl && (
                <a
                  href={activeCampaign.sourceVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="dash-source"
                  style={{ marginBottom: 18, marginTop: 0 }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Video size={14} />
                    <span>Open Source Video</span>
                  </span>
                  <ExternalLink size={12} />
                </a>
              )}

              <form onSubmit={handleClipSubmit} className="dash-modal-form">
                <label>
                  Format
                  <select
                    value={clipForm.format}
                    onChange={(e) => setClipForm((f) => ({ ...f, format: e.target.value }))}
                  >
                    {FORMAT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Published Post / Clip URL
                  <input
                    type="url"
                    required
                    value={clipForm.postUrl}
                    onChange={(e) => setClipForm((f) => ({ ...f, postUrl: e.target.value }))}
                    placeholder="https://instagram.com/reel/..."
                  />
                </label>

                <label>
                  Notes (optional)
                  <textarea
                    rows={2}
                    value={clipForm.notes}
                    onChange={(e) => setClipForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Hook style, handle, or context..."
                  />
                </label>

                {submitError && <p className="dash-error">{submitError}</p>}

                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit entry →'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
