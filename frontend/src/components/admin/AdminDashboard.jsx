import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { apiFetch } from '../../lib/api'
import {
  ShieldCheck,
  Users,
  Sparkles,
  Building2,
  Clock,
  Check,
  X,
  Search,
  RefreshCw,
  LogOut,
  ArrowLeft,
  Database,
  Plus,
  Video,
  ExternalLink,
  Trash2,
} from 'lucide-react'
import ThemeToggle from '../ThemeToggle'

const FORMAT_LABELS = {
  video_clips: 'Video Clips',
  ugc: 'UGC',
  linkedin: 'LinkedIn',
  x: 'X',
}

function StatusPill({ status }) {
  const styles = {
    approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    disapproved: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    suspended: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${
        styles[status] || styles.pending
      }`}
    >
      {status || 'pending'}
    </span>
  )
}

export default function AdminDashboard({
  admin,
  theme = 'light',
  onToggleTheme,
  onLogout,
  onSessionExpired,
  onBackHome,
}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('campaigns') // 'campaigns' | 'users' | 'creators' | 'companies'
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')

  const loadOverview = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiFetch('/api/admin/overview')
      if (res.status === 401) {
        onSessionExpired?.()
        return
      }
      if (!res.ok) throw new Error('Failed to load admin data.')
      const json = await res.json()
      setData(json)
    } catch (err) {
      setError(err?.message || 'Unable to load dashboard.')
    } finally {
      setLoading(false)
    }
  }, [onSessionExpired])

  useEffect(() => {
    loadOverview()
  }, [loadOverview])

  const updateCampaignStatus = async (id, status) => {
    setBusyId(`campaign-${id}`)
    try {
      const res = await apiFetch(`/api/admin/campaigns/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) await loadOverview()
    } finally {
      setBusyId('')
    }
  }

  const deleteCampaign = async (id) => {
    setBusyId(`campaign-${id}`)
    try {
      const res = await apiFetch(`/api/admin/campaigns/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) await loadOverview()
    } finally {
      setBusyId('')
    }
  }

  const updateSubmissionStatus = async (id, status) => {
    setBusyId(`submission-${id}`)
    try {
      const res = await apiFetch(`/api/admin/submissions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) await loadOverview()
    } finally {
      setBusyId('')
    }
  }

  const deleteSubmission = async (id) => {
    setBusyId(`submission-${id}`)
    try {
      const res = await apiFetch(`/api/admin/submissions/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) await loadOverview()
    } finally {
      setBusyId('')
    }
  }

  const updateUserStatus = async (id, status) => {
    setBusyId(`user-${id}`)
    try {
      const res = await apiFetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) await loadOverview()
    } finally {
      setBusyId('')
    }
  }

  const handleSeedDemo = async () => {
    setBusyId('seed')
    try {
      const res = await apiFetch('/api/admin/seed-demo', {
        method: 'POST',
      })
      if (res.ok) await loadOverview()
    } finally {
      setBusyId('')
    }
  }

  const normalizedQuery = query.trim().toLowerCase()
  const matches = (...fields) =>
    !normalizedQuery ||
    fields.some((f) => String(f || '').toLowerCase().includes(normalizedQuery))

  const stats = data?.stats || {
    totalUsers: 0,
    creatorsCount: 0,
    companiesCount: 0,
    pendingCampaigns: 0,
    pendingSubmissions: 0,
  }

  const campaigns = (data?.campaigns || []).filter((c) =>
    matches(c.title, c.companyName, c.brandEmail, c.brief, c.status)
  )
  const users = (data?.users || []).filter((u) =>
    matches(u.name, u.companyName, u.email, u.role, u.authProvider, u.status)
  )
  const creators = (data?.creators || []).filter((u) =>
    matches(u.name, u.email, (u.formats || []).join(' '), u.status)
  )
  const companies = (data?.companies || []).filter((u) =>
    matches(u.companyName, u.name, u.email, u.status)
  )
  const submissions = (data?.submissions || []).filter((s) =>
    matches(s.name, s.email, s.company, s.interest, s.message, s.type, s.status)
  )

  const TABS = [
    {
      id: 'campaigns',
      label: 'Campaigns & Briefs',
      badge: (data?.campaigns?.length || 0) + (data?.submissions?.length || 0),
    },
    { id: 'users', label: 'All Users', badge: stats.totalUsers },
    { id: 'creators', label: 'Creators', badge: stats.creatorsCount },
    { id: 'companies', label: 'Companies', badge: stats.companiesCount },
  ]

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-950 dark:bg-[#09090B] dark:text-zinc-100 transition-colors"
      style={{ fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif' }}
    >
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-[#09090B]/85 backdrop-blur-xl border-b border-slate-200 dark:border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#2563EB] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-950 dark:text-white leading-tight">
                CreatorsCrew Admin
              </p>
              <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-tight">{admin?.email}</p>
            </div>
            {data?.db && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border shadow-xs dark:bg-[#0E1015] dark:shadow-none text-[11px] font-mono ${
                  data.db === 'mongodb'
                    ? 'border-slate-200 dark:border-white/[0.08] text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-300'
                }`}
              >
                <Database className="w-3 h-3" />
                <span className="hidden xs:inline">{data.db === 'mongodb' ? 'MongoDB Atlas' : 'Memory Store'}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onToggleTheme && <ThemeToggle theme={theme} onToggle={onToggleTheme} />}
            <button
              type="button"
              onClick={loadOverview}
              className="h-9 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 dark:bg-[#0E1015] dark:hover:bg-[#1A1A22] dark:border-white/[0.08] text-xs font-medium text-slate-700 dark:text-zinc-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={onBackHome}
              className="h-9 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 dark:bg-[#0E1015] dark:hover:bg-[#1A1A22] dark:border-white/[0.08] text-xs font-medium text-slate-700 dark:text-zinc-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="h-9 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-semibold text-rose-700 dark:text-rose-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {data && data.db !== 'mongodb' && (
          <div className="mb-6 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-200">
            <strong className="font-semibold">Temporary memory storage active — data is not saved permanently.</strong>{' '}
            {data.dbError
              ? `MongoDB status: ${data.dbError} `
              : ''}
            Add <code className="font-mono">MONGODB_URI</code> in Vercel Environment Variables and allow{' '}
            <code className="font-mono">0.0.0.0/0</code> in MongoDB Atlas Network Access, then redeploy.
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
            <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400 mb-3">
              <span className="text-xs font-medium">Total Users</span>
              <Users className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
            </div>
            <p className="text-3xl font-extrabold text-slate-950 dark:text-white">{stats.totalUsers}</p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
            <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400 mb-3">
              <span className="text-xs font-medium">Creators / Clippers</span>
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-3xl font-extrabold text-slate-950 dark:text-white">{stats.creatorsCount}</p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
            <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400 mb-3">
              <span className="text-xs font-medium">Companies / Brands</span>
              <Building2 className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
            </div>
            <p className="text-3xl font-extrabold text-slate-950 dark:text-white">{stats.companiesCount}</p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5">
            <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400 mb-3">
              <span className="text-xs font-medium">Pending Approvals</span>
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <p className="text-3xl font-extrabold text-slate-950 dark:text-white">
              {stats.pendingCampaigns + stats.pendingSubmissions}
            </p>
          </div>
        </div>

        {/* Controls Row: Tabs + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="relative flex flex-wrap gap-1 p-1 rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none">
            {TABS.map((t) => {
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`relative z-10 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-tab"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#2563EB] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                  <span
                    className={`relative z-10 px-1.5 py-0.5 rounded-md text-[10px] ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-zinc-200'
                    }`}
                  >
                    {t.badge}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search users, companies, campaigns..."
                className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none text-xs text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            {tab === 'campaigns' && (
              <button
                type="button"
                disabled={busyId === 'seed'}
                onClick={handleSeedDemo}
                className="h-10 px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 dark:bg-[#161922] dark:hover:bg-[#262630] dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                <span>Add sample campaigns</span>
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* TAB 1: CAMPAIGNS & BRIEFS */}
        {tab === 'campaigns' && (
          <div className="space-y-6">
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  Brand Campaigns ({campaigns.length})
                </h2>
              </div>

              {campaigns.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-8 text-center">
                  <p className="text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    No campaigns found
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-500 mb-4">
                    New brand briefs submitted through &ldquo;Let&apos;s talk&rdquo; appear here automatically, or you can load sample campaigns.
                  </p>
                  <button
                    type="button"
                    onClick={handleSeedDemo}
                    className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Load 3 sample campaigns
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {campaigns.map((c) => {
                    const isBusy = busyId === `campaign-${c.id}`
                    return (
                      <div
                        key={c.id}
                        className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-sm font-bold text-slate-950 dark:text-white">{c.title}</h3>
                            <StatusPill status={c.status} />
                          </div>
                          <p className="text-xs text-slate-600 dark:text-zinc-400">
                            <span className="font-semibold text-slate-800 dark:text-zinc-200">{c.companyName}</span> ·{' '}
                            {c.brandEmail} · ${Number(c.cpmRate || 3.5).toFixed(2)}/1K · $
                            {Number(c.budget || 2500).toLocaleString()} pool
                          </p>
                          {c.sourceVideoUrl && (
                            <a
                              href={c.sourceVideoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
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
                                className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 dark:bg-[#161922] dark:border-slate-200 dark:border-white/[0.06] text-[10px] font-medium text-slate-700 dark:text-zinc-300"
                              >
                                {FORMAT_LABELS[f] || f}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {c.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => updateCampaignStatus(c.id, 'approved')}
                              className="h-9 px-3.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{c.status === 'disapproved' ? 'Re-approve' : 'Approve'}</span>
                            </button>
                          )}

                          {c.status !== 'disapproved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => updateCampaignStatus(c.id, 'disapproved')}
                              className="h-9 px-3.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>{c.status === 'approved' ? 'Unpublish' : 'Disapprove'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => deleteCampaign(c.id)}
                            title="Delete campaign"
                            className="h-9 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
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

            {/* Contact / Brief Submissions */}
            <section>
              <h2 className="text-base font-bold text-slate-950 dark:text-white mb-3">
                Inbound Briefs &amp; Creator Applications ({submissions.length})
              </h2>
              {submissions.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-6 text-xs text-slate-500 dark:text-zinc-500">
                  No inbound briefs or applications submitted yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {submissions.map((s) => {
                    const isBusy = busyId === `submission-${s.id}`
                    const status = s.status || 'pending'
                    return (
                      <div
                        key={s.id}
                        className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-950 dark:text-white">{s.name}</span>
                            <span className="px-2 py-0.5 rounded-md bg-[#161922] text-[10px] font-semibold uppercase text-slate-700 dark:text-zinc-300">
                              {s.type}
                            </span>
                            <StatusPill status={status} />
                          </div>
                          <p className="text-xs text-slate-600 dark:text-zinc-400">
                            {s.email}
                            {s.company ? ` · ${s.company}` : ''}
                            {s.interest ? ` · ${s.interest}` : ''}
                          </p>
                          {s.message && (
                            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                              {s.message}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {status !== 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => updateSubmissionStatus(s.id, 'approved')}
                              className="h-9 px-3.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{status === 'disapproved' ? 'Re-approve' : 'Approve'}</span>
                            </button>
                          )}

                          {status !== 'disapproved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => updateSubmissionStatus(s.id, 'disapproved')}
                              className="h-9 px-3.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>{status === 'approved' ? 'Remove' : 'Disapprove'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => deleteSubmission(s.id)}
                            title="Delete brief"
                            className="h-9 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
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
          </div>
        )}

        {/* TAB 2: ALL USERS */}
        {tab === 'users' && (
          <UserTable
            title="All Registered Users"
            rows={users}
            busyId={busyId}
            onUpdateStatus={updateUserStatus}
          />
        )}

        {/* TAB 3: CREATORS */}
        {tab === 'creators' && (
          <UserTable
            title="Creators & Clippers"
            rows={creators}
            busyId={busyId}
            onUpdateStatus={updateUserStatus}
            emptyMessage="No creators registered yet."
          />
        )}

        {/* TAB 4: COMPANIES */}
        {tab === 'companies' && (
          <UserTable
            title="Companies & Brands"
            rows={companies}
            busyId={busyId}
            onUpdateStatus={updateUserStatus}
            emptyMessage="No brand/company accounts registered yet."
          />
        )}
      </main>
    </div>
  )
}

function UserTable({ title, rows, busyId, onUpdateStatus, emptyMessage = 'No users registered yet.' }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-xs dark:bg-[#0E1015] dark:border-white/[0.08] dark:shadow-none overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          {title} ({rows.length})
        </h2>
      </div>

      {rows.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500 dark:text-zinc-500">{emptyMessage}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/[0.06] text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                <th className="py-3 px-5">User / Company</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Auth</th>
                <th className="py-3 px-4">Formats</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.05] text-xs">
              {rows.map((u) => {
                const isBusy = busyId === `user-${u.id}`
                return (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        {u.avatar ? (
                          <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#2563EB]/25 border border-[#3B82F6]/40 flex items-center justify-center text-xs font-bold text-[#2563EB] dark:text-[#93C5FD] uppercase">
                            {(u.name || u.companyName || u.email || 'U')[0]}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-950 dark:text-white">
                            {u.companyName || u.name || 'Unnamed'}
                          </p>
                          <p className="text-[11px] text-slate-600 dark:text-zinc-400">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          u.role === 'brand'
                            ? 'bg-cyan-500/15 text-[#2563EB] dark:text-[#60A5FA] border border-cyan-500/25'
                            : 'bg-[#2563EB]/15 text-[#2563EB] dark:text-[#93C5FD] border border-[#3B82F6]/25'
                        }`}
                      >
                        {u.role === 'brand' ? 'Company' : 'Creator'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 dark:text-zinc-400 capitalize">
                      {u.authProvider || 'email'}
                    </td>

                    <td className="py-3.5 px-4">
                      {u.formats && u.formats.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {u.formats.map((f) => (
                            <span
                              key={f}
                              className="px-2 py-0.5 rounded bg-[#161922] text-[10px] text-slate-700 dark:text-zinc-300"
                            >
                              {FORMAT_LABELS[f] || f}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusPill status={u.status || 'active'} />
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {u.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onUpdateStatus(u.id, 'approved')}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold cursor-pointer disabled:opacity-40"
                          >
                            {u.status === 'suspended' ? 'Restore' : 'Approve'}
                          </button>
                        )}
                        {u.status !== 'suspended' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onUpdateStatus(u.id, 'suspended')}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 text-[11px] font-semibold cursor-pointer disabled:opacity-40"
                          >
                            Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
