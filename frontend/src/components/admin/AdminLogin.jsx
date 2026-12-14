import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck, Mail, Lock, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react'
import { AuthInput, validateEmail } from '../auth'

export default function AdminLogin({ onSuccess, onBackHome }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = {}
    const emailErr = validateEmail(email)
    if (emailErr) nextErrors.email = emailErr
    if (!password) nextErrors.password = 'Admin password is required.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setLoading(true)
    setServerError('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || 'Invalid admin credentials.')
      }
      onSuccess?.(data.admin)
    } catch (err) {
      setServerError(err?.message || 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen w-full bg-[#09090B] text-zinc-100 relative overflow-hidden flex flex-col items-center justify-center px-4 py-10"
      style={{ fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif' }}
    >
      {/* Ambient Radial Glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[480px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.18)_0%,transparent_70%)] blur-2xl" />
      </div>

      <div className="relative z-10 w-full max-w-[440px]">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white mb-4 px-1 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to site</span>
          </button>
        )}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="rounded-3xl bg-[#121216]/95 border border-white/[0.08] p-7 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.85)] backdrop-blur-xl relative overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/60 to-transparent" />

          <div className="flex items-center justify-between mb-5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#7C3AED]/15 border border-[#8B5CF6]/30 text-[11px] font-semibold text-[#C4B5FD]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Console</span>
            </div>
            <span className="text-[11px] font-mono text-zinc-500">CreatorCrew</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">
            Admin sign in
          </h1>
          <p className="text-xs text-zinc-400 mb-6">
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
              autoComplete="username"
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
              <div className="mb-4 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:from-[#6D28D9] hover:to-[#7C3AED] text-white text-sm font-semibold shadow-[0_8px_24px_rgba(124,58,237,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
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
