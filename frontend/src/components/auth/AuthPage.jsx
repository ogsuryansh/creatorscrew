import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'
import OverlayPanel from './OverlayPanel'
import ThemeToggle from '../ThemeToggle'
import { apiFetch, apiUrl, setAuthToken, consumeTokenFromHash } from '../../lib/api'

export default function AuthPage({
  initialMode = 'signin',
  initialRole = 'creator',
  theme = 'light',
  onToggleTheme,
  onAuthSuccess,
  onBackHome,
}) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup')
  const [role, setRole] = useState(initialRole)
  const [loadingProvider, setLoadingProvider] = useState('')
  const [authBanner, setAuthBanner] = useState(null)

  useEffect(() => {
    consumeTokenFromHash()
    const params = new URLSearchParams(window.location.search)
    const googleStatus = params.get('google')
    if (!googleStatus) return

    const reason = params.get('reason')
    window.history.replaceState({}, '', window.location.pathname)

    if (googleStatus === 'success') {
      apiFetch('/api/auth/me')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.user) {
            setAuthBanner({
              variant: 'success',
              title: 'Signed in with Google',
              detail: `${data.user.email} (${data.user.role === 'brand' ? 'Brand' : 'Creator / Clipper'})`,
            })
            onAuthSuccess?.(data)
          }
        })
        .catch(() => {})
    } else if (googleStatus === 'error') {
      const messages = {
        oauth_not_configured: 'Add GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in backend/.env to enable Google login.',
        access_denied: 'Google sign-in was cancelled.',
        callback_failed: 'Google verification failed. Check your OAuth redirect URI.',
      }
      setAuthBanner({
        variant: 'error',
        title: 'Google sign-in unavailable',
        detail: messages[reason] || 'Could not complete Google authentication.',
      })
    }
  }, [onAuthSuccess])

  const handleAuthSubmit = async (payload) => {
    const endpoint =
      payload.mode === 'signin' ? '/api/auth/login' : '/api/auth/signup'

    let result = {
      ok: true,
      user: {
        email: payload.email,
        role: payload.role,
        name: payload.fullName || payload.companyName || payload.email.split('@')[0],
      },
      mode: payload.mode,
    }

    try {
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        result = await res.json()
        if (result?.token) setAuthToken(result.token, false)
      } else if (res.status !== 404 && res.status !== 502) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Authentication failed.')
      }
    } catch (err) {
      if (err instanceof TypeError === false && err.message !== 'Failed to fetch') {
        throw err
      }
    }

    setAuthBanner({
      variant: 'success',
      title:
        payload.mode === 'signup'
          ? payload.role === 'brand'
            ? 'Brand workspace ready!'
            : 'Welcome to CreatorsCrew!'
          : 'Signed in successfully',
      detail: `${payload.email} (${payload.role === 'brand' ? 'Brand' : 'Creator / Clipper'})`,
    })

    onAuthSuccess?.(result)
  }

  const handleSocialAuth = async (provider, mode, selectedRole) => {
    if (provider !== 'google') return
    setLoadingProvider('google')

    try {
      const healthUrl = apiUrl('/api/health')
      const healthRes = await apiFetch('/api/health')
      const contentType = healthRes.headers.get('content-type') || ''
      if (!healthRes.ok || !contentType.includes('application/json')) {
        throw new Error(`Invalid backend response from ${healthUrl || '/api/health'}`)
      }
      const health = await healthRes.json()
      if (!health.googleOAuth) {
        setLoadingProvider('')
        setAuthBanner({
          variant: 'error',
          title: 'Google OAuth not configured yet',
          detail: 'Add GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET to the backend environment variables.',
        })
        return
      }
      const query = new URLSearchParams({
        role: selectedRole,
        mode,
        origin: window.location.origin,
      }).toString()
      window.location.href = apiUrl(`/api/auth/google?${query}`)
    } catch (err) {
      setLoadingProvider('')
      setAuthBanner({
        variant: 'error',
        title: 'Backend server not reachable',
        detail: `Could not reach ${apiUrl('/api/health') || '/api/health'}. Verify your backend deployment and VITE_API_URL env variable.`,
      })
    }
  }

  return (
    <div
      className="min-h-screen w-full bg-slate-50 text-slate-950 dark:bg-[#09090B] dark:text-zinc-100 relative overflow-hidden flex flex-col items-center justify-center px-4 py-8 sm:px-6 transition-colors"
      style={{ fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif' }}
    >
      {/* Restrained Blue Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[580px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.08)_0%,transparent_75%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.14)_0%,rgba(59,130,246,0.04)_45%,transparent_75%)] blur-2xl" />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 w-full max-w-[960px] flex items-center justify-between mb-4 px-1">
        {onBackHome ? (
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-lg px-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to home</span>
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0E1015] border border-slate-200 dark:border-white/[0.08] text-[11px] text-slate-600 dark:text-zinc-400">
            <Sparkles className="w-3 h-3 text-[#2563EB] dark:text-[#3B82F6]" />
            <span>Multi-format creator distribution</span>
          </div>
          {onToggleTheme && <ThemeToggle theme={theme} onToggle={onToggleTheme} />}
        </div>
      </div>

      {/* Toast / Confirmation Banner */}
      <AnimatePresence>
        {authBanner && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            className={`relative z-30 w-full max-w-[960px] mb-4 px-4 py-3 rounded-2xl bg-white dark:bg-[#0E1015]/95 border flex items-center justify-between gap-3 shadow-sm ${
              authBanner.variant === 'error'
                ? 'border-amber-300 dark:border-amber-500/40'
                : 'border-emerald-300 dark:border-emerald-500/35'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {authBanner.variant === 'error' ? (
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <div className="text-xs">
                <span className="font-semibold text-slate-950 dark:text-white">{authBanner.title}</span>
                <span className="text-slate-600 dark:text-zinc-400 ml-2">{authBanner.detail}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAuthBanner(null)}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP: Split-Panel Sliding Container (>= 768px) */}
      <div className="hidden md:block relative z-10 w-full max-w-[960px] min-h-[600px] rounded-3xl bg-white dark:bg-[#0E1015]/90 border border-slate-200 dark:border-white/[0.08] shadow-[0_24px_80px_rgba(15,23,42,0.1)] dark:shadow-[0_30px_100px_rgba(0,0,0,0.85)] backdrop-blur-2xl overflow-hidden">
        <div className="grid grid-cols-2 w-full min-h-[600px]">
          <div className="flex items-center justify-center">
            <SignInForm
              isActive={!isSignUp}
              role={role}
              onRoleChange={setRole}
              onSwitchToSignUp={() => setIsSignUp(true)}
              onSubmit={handleAuthSubmit}
              onSocialAuth={handleSocialAuth}
              loadingProvider={loadingProvider}
            />
          </div>

          <div className="flex items-center justify-center">
            <SignUpForm
              isActive={isSignUp}
              role={role}
              onRoleChange={setRole}
              onSwitchToSignIn={() => setIsSignUp(false)}
              onSubmit={handleAuthSubmit}
              onSocialAuth={handleSocialAuth}
              loadingProvider={loadingProvider}
            />
          </div>
        </div>

        {/* Sliding Overlay Panel */}
        <OverlayPanel
          isSignUp={isSignUp}
          onToggleMode={() => setIsSignUp((prev) => !prev)}
        />
      </div>

      {/* MOBILE: Clean Vertical Tab Switcher (< 768px) */}
      <div className="md:hidden relative z-10 w-full max-w-[440px] rounded-3xl bg-white dark:bg-[#0E1015]/95 border border-slate-200 dark:border-white/[0.08] shadow-xl overflow-hidden">
        <div className="px-6 pt-6 pb-4 border-b border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-gradient-to-b dark:from-[#0D1322]/70 dark:to-transparent">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#2563EB] flex items-center justify-center">
                <span className="text-white font-extrabold text-xs">C</span>
              </div>
              <span className="font-bold text-sm text-slate-950 dark:text-white">
                Creators<span className="text-[#2563EB] dark:text-[#60A5FA]">Crew</span>
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-[#2563EB] border border-blue-200 dark:bg-[#2563EB]/15 dark:text-[#93C5FD] dark:border-[#3B82F6]/30">
              $3.50 / 1K views
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Authentication mode"
            className="relative grid grid-cols-2 p-1 rounded-xl bg-slate-200/70 dark:bg-[#09090B]/70 border border-slate-200 dark:border-white/[0.08]"
          >
            {[
              { id: 'signin', label: 'Sign In', active: !isSignUp },
              { id: 'signup', label: 'Create Account', active: isSignUp },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tab.active}
                onClick={() => setIsSignUp(tab.id === 'signup')}
                className={`relative z-10 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                  tab.active
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {tab.active && (
                  <motion.div
                    layoutId="mobile-auth-tab"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-white border border-slate-200 shadow-xs dark:bg-[#161922] dark:border-white/[0.1]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {isSignUp ? (
            <motion.div
              key="mobile-signup"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <SignUpForm
                isActive
                role={role}
                onRoleChange={setRole}
                onSwitchToSignIn={() => setIsSignUp(false)}
                onSubmit={handleAuthSubmit}
                onSocialAuth={handleSocialAuth}
                loadingProvider={loadingProvider}
              />
            </motion.div>
          ) : (
            <motion.div
              key="mobile-signin"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <SignInForm
                isActive
                role={role}
                onRoleChange={setRole}
                onSwitchToSignUp={() => setIsSignUp(true)}
                onSubmit={handleAuthSubmit}
                onSocialAuth={handleSocialAuth}
                loadingProvider={loadingProvider}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
