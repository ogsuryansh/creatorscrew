import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'
import OverlayPanel from './OverlayPanel'

export default function AuthPage({
  initialMode = 'signin',
  initialRole = 'creator',
  onAuthSuccess,
  onBackHome,
}) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup')
  const [role, setRole] = useState(initialRole) // 'creator' | 'brand'
  const [loadingProvider, setLoadingProvider] = useState('')
  const [authBanner, setAuthBanner] = useState(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const googleStatus = params.get('google')
    if (!googleStatus) return

    const reason = params.get('reason')
    window.history.replaceState({}, '', window.location.pathname)

    if (googleStatus === 'success') {
      fetch('/api/auth/me', { credentials: 'include' })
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
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        result = await res.json()
      } else if (res.status !== 404 && res.status !== 502) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Authentication failed.')
      }
    } catch (err) {
      // Allow graceful local preview even when backend isn't running,
      // while surfacing genuine validation/API errors.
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
            : 'Welcome to CreatorCrew!'
          : 'Signed in successfully',
      detail: `${payload.email} (${payload.role === 'brand' ? 'Brand' : 'Creator / Clipper'})`,
    })

    onAuthSuccess?.(result)
  }

  const handleSocialAuth = async (provider, mode, selectedRole) => {
    if (provider !== 'google') return
    setLoadingProvider('google')

    try {
      const healthRes = await fetch('/api/health')
      if (healthRes.ok) {
        const health = await healthRes.json()
        if (!health.googleOAuth) {
          setLoadingProvider('')
          setAuthBanner({
            variant: 'error',
            title: 'Google OAuth not configured yet',
            detail: 'Add GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET to backend/.env to activate Google login.',
          })
          return
        }
      }
      const query = new URLSearchParams({ role: selectedRole, mode }).toString()
      window.location.href = `/api/auth/google?${query}`
    } catch {
      setLoadingProvider('')
      setAuthBanner({
        variant: 'error',
        title: 'Backend server not reachable',
        detail: 'Start the backend server on port 3001 to complete Google OAuth.',
      })
    }
  }

  return (
    <div
      className="min-h-screen w-full bg-[#09090B] text-zinc-100 relative overflow-hidden flex flex-col items-center justify-center px-4 py-8 sm:px-6"
      style={{ fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif' }}
    >
      {/* Ambient Radial Gradient Glows behind the card */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[920px] h-[620px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.18)_0%,rgba(139,92,246,0.06)_45%,transparent_75%)] blur-2xl" />
        <div className="absolute -top-32 right-1/4 w-[420px] h-[420px] rounded-full bg-cyan-500/[0.06] blur-[110px]" />
        <div className="absolute -bottom-32 left-1/4 w-[420px] h-[420px] rounded-full bg-emerald-500/[0.05] blur-[110px]" />
      </div>

      {/* Optional Back to Home Bar */}
      <div className="relative z-10 w-full max-w-[960px] flex items-center justify-between mb-4 px-1">
        {onBackHome ? (
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded-lg px-2 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to home</span>
          </button>
        ) : (
          <div />
        )}

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121216] border border-white/[0.08] text-[11px] text-zinc-400">
          <Sparkles className="w-3 h-3 text-[#8B5CF6]" />
          <span>Multi-format creator distribution</span>
        </div>
      </div>

      {/* Toast / Confirmation Banner */}
      <AnimatePresence>
        {authBanner && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            className={`relative z-30 w-full max-w-[960px] mb-4 px-4 py-3 rounded-2xl bg-[#121216]/95 border flex items-center justify-between gap-3 ${
              authBanner.variant === 'error'
                ? 'border-amber-500/40 shadow-[0_12px_36px_rgba(245,158,11,0.12)]'
                : 'border-emerald-500/35 shadow-[0_12px_36px_rgba(16,185,129,0.12)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {authBanner.variant === 'error' ? (
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <div className="text-xs">
                <span className="font-semibold text-white">{authBanner.title}</span>
                <span className="text-zinc-400 ml-2">{authBanner.detail}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAuthBanner(null)}
              className="text-[11px] font-medium text-zinc-400 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP: Glassmorphic Split-Panel Sliding Container (>= 768px) */}
      <div className="hidden md:block relative z-10 w-full max-w-[960px] min-h-[600px] rounded-3xl bg-[#121216]/90 border border-white/[0.08] shadow-[0_30px_100px_rgba(0,0,0,0.85),0_0_50px_rgba(124,58,237,0.1)] backdrop-blur-2xl overflow-hidden">
        {/* Subtle outer rim highlight */}
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/50 to-transparent z-30" />

        {/* Stationary Side-by-Side Form Panels */}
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

      {/* MOBILE: Clean Vertical Tab/Pill Switcher (< 768px) */}
      <div className="md:hidden relative z-10 w-full max-w-[440px] rounded-3xl bg-[#121216]/95 border border-white/[0.08] shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl overflow-hidden">
        {/* Mobile Header + Multi-format strip */}
        <div className="px-6 pt-6 pb-4 border-b border-white/[0.06] bg-gradient-to-b from-[#1A152B]/70 to-transparent">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_16px_rgba(139,92,246,0.45)]">
                <span className="text-white font-extrabold text-xs">C</span>
              </div>
              <span className="font-bold text-sm text-white">
                Creator<span className="text-[#A78BFA]">Crew</span>
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
              $3.50 / 1K views
            </span>
          </div>

          {/* Mobile Sign In / Sign Up Tab Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="relative grid grid-cols-2 p-1 rounded-xl bg-[#09090B]/70 border border-white/[0.08]"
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
                className={`relative z-10 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] ${
                  tab.active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab.active && (
                  <motion.div
                    layoutId="mobile-auth-tab"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-[#1E1E24] border border-white/[0.1]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Form Body */}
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
