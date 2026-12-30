import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck, Mail, Lock, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react'
import { AuthInput, validateEmail } from '../auth'
import ThemeToggle from '../ThemeToggle'
import { apiFetch, setAuthToken } from '../../lib/api'

export default function AdminLogin({ theme = 'light', onToggleTheme, onSuccess, onBackHome }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    const nextErrors = {}
    const emailErr = validateEmail(trimmedEmail)
    if (emailErr) nextErrors.email = emailErr
    if (!password.trim()) nextErrors.password = 'Admin password is required.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setLoading(true)
    setServerError('')
    try {
      const res = await apiFetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password: password.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || 'Invalid admin credentials.')
      }
      if (data.token) setAuthToken(data.token, true)
      onSuccess?.(data.admin)
    } catch (err) {
      setServerError(err?.message || 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen w-full bg-slate-50 text-slate-950 dark:bg-[#09090B] dark:text-zinc-100 relative overflow-hidden flex flex-col items-center justify-center px-4 py-10 transition-colors"
      style={{ fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif' }}
    >
      {/* Subtle Blue Wash */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[480px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.14)_0%,transparent_70%)] blur-2xl" />
      </div>

      <div className="relative z-10 w-full max-w-[440px]">
        <div className="flex items-center justify-between mb-4 px-1">
          {onBackHome ? (
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to site</span>
            </button>
          ) : (
            <div />
          )}
          {onToggleTheme && <ThemeToggle theme={theme} onToggle={onToggleTheme} />}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="rounded-3xl bg-white dark:bg-[#0E1015]/95 border border-slate-200 dark:border-white/[0.08] p-7 sm:p-8 shadow-xl relative overflow-hidden"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] dark:bg-[#2563EB]/15 dark:border-[#3B82F6]/30 text-[11px] font-semibold dark:text-[#93C5FD]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Console</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">CreatorsCrew</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white mb-1">
            Admin sign in
          </h1>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mb-6">
            Review registered users, creators, companies, and campaign approvals.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <AuthInput
              id="admin-email"
              label="Admin Email"
              type="email"
              name="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) setErrors((p) => ({ ...p, email: '' }))
                if (serverError) setServerError('')
              }}
              placeholder="admin@creatorcrew.io"
              icon={Mail}
              error={errors.email}
              autoComplete="email"
            />

            <AuthInput
              id="admin-password"
              label="Password"
              type="password"
              name="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) setErrors((p) => ({ ...p, password: '' }))
                if (serverError) setServerError('')
              }}
              placeholder="Enter admin password"
              icon={Lock}
              error={errors.password}
              autoComplete="current-password"
            />

            {serverError && (
              <div className="mb-4 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/25 dark:text-rose-300">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer touch-manipulation disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Access Admin Console</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
