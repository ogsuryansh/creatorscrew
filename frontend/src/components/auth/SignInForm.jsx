import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, ArrowRight, Check, Loader2 } from 'lucide-react'
import AuthInput from './AuthInput'
import RoleToggle from './RoleToggle'
import SocialAuthButtons from './SocialAuthButtons'
import { validateSignIn, validateEmail } from './validation'

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
}

const staggerItem = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
}

export default function SignInForm({
  isActive = true,
  role,
  onRoleChange,
  onSwitchToSignUp,
  onSubmit,
  onSocialAuth,
  loadingProvider = '',
}) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [forgotMode, setForgotMode] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const tabIndex = isActive ? 0 : -1

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (serverError) setServerError('')
  }

  const handleSignInSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateSignIn(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setServerError('')
    try {
      await onSubmit?.({
        mode: 'signin',
        role,
        email: form.email.trim(),
        password: form.password,
        rememberMe,
      })
    } catch (err) {
      setServerError(err?.message || 'Invalid credentials. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotSubmit = async (e) => {
    e.preventDefault()
    const emailErr = validateEmail(form.email)
    if (emailErr) {
      setErrors({ email: emailErr })
      return
    }
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setResetSent(true)
    }, 550)
  }

  return (
    <div
      aria-hidden={!isActive}
      className={`w-full h-full flex flex-col justify-center px-6 py-8 sm:px-9 transition-opacity duration-300 ${
        isActive ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none select-none'
      }`}
    >
      <AnimatePresence mode="wait">
        {forgotMode ? (
          <motion.form
            key="forgot-password"
            onSubmit={handleForgotSubmit}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            noValidate
            className="w-full"
          >
            <div className="mb-5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#7C3AED]/15 text-[#A78BFA] border border-[#8B5CF6]/25 mb-3">
                Account Recovery
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Reset your password
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Enter your email and we&apos;ll send a secure reset link.
              </p>
            </div>

            {resetSent ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 mb-5">
                If an account exists for <strong className="text-white">{form.email}</strong>, a reset link is on the way.
              </div>
            ) : (
              <AuthInput
                id="reset-email"
                label="Email address"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@creatorcrew.io"
                icon={Mail}
                error={errors.email}
                autoComplete="email"
                tabIndex={tabIndex}
              />
            )}

            <div className="flex flex-col gap-2.5 mt-2">
              {!resetSent && (
                <button
                  type="submit"
                  tabIndex={tabIndex}
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:from-[#6D28D9] hover:to-[#7C3AED] text-white text-sm font-semibold shadow-[0_8px_24px_rgba(124,58,237,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Send Reset Link</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                tabIndex={tabIndex}
                onClick={() => {
                  setForgotMode(false)
                  setResetSent(false)
                  setErrors({})
                }}
                className="w-full h-10 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-zinc-300 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
              >
                Back to Sign In
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.form
            key={isActive ? 'signin-active' : 'signin-idle'}
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            onSubmit={handleSignInSubmit}
            noValidate
            className="w-full"
          >
            <motion.div variants={staggerItem} className="mb-4">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Sign in to CreatorCrew
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Access your clips, analytics, and campaign payouts.
              </p>
            </motion.div>

            {/* Optional Workspace Role Pill */}
            <motion.div variants={staggerItem} className="mb-4">
              <RoleToggle
                role={role}
                onChange={onRoleChange}
                layoutId="signin-role-pill"
                compact
                tabIndex={tabIndex}
              />
            </motion.div>

            {/* Social Auth */}
            <motion.div variants={staggerItem}>
              <SocialAuthButtons
                onSocialAuth={(provider) => onSocialAuth?.(provider, 'signin', role)}
                loadingProvider={loadingProvider}
                tabIndex={tabIndex}
              />
            </motion.div>

            {/* Email & Password */}
            <motion.div variants={staggerItem}>
              <AuthInput
                id="signin-email"
                label={role === 'brand' ? 'Work email' : 'Email'}
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder={role === 'brand' ? 'team@brand.com' : 'alex@creator.io'}
                icon={Mail}
                error={errors.email}
                autoComplete="email"
                tabIndex={tabIndex}
              />
            </motion.div>

            <motion.div variants={staggerItem}>
              <AuthInput
                id="signin-password"
                label="Password"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                icon={Lock}
                error={errors.password}
                autoComplete="current-password"
                tabIndex={tabIndex}
                rightSlot={
                  <button
                    type="button"
                    tabIndex={tabIndex}
                    onClick={() => {
                      setErrors({})
                      setForgotMode(true)
                    }}
                    className="text-[11px] font-medium text-[#A78BFA] hover:text-[#C4B5FD] transition-colors cursor-pointer focus:outline-none focus-visible:underline"
                  >
                    Forgot password?
                  </button>
                }
              />
            </motion.div>

            {/* Remember Me */}
            <motion.div variants={staggerItem} className="flex items-center justify-between mb-4">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none group">
                <span className="relative flex items-center justify-center">
                  <input
                    type="checkbox"
                    tabIndex={tabIndex}
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="w-4 h-4 rounded-md bg-[#1E1E24] border border-white/[0.14] peer-checked:bg-[#7C3AED] peer-checked:border-[#8B5CF6] peer-focus-visible:ring-2 peer-focus-visible:ring-[#8B5CF6] transition-all flex items-center justify-center">
                    {rememberMe && <Check className="w-3 h-3 text-white stroke-[3]" />}
                  </span>
                </span>
                <span className="text-xs text-zinc-400 group-hover:text-zinc-300 transition-colors">
                  Remember me for 30 days
                </span>
              </label>
            </motion.div>

            {serverError && (
              <div className="mb-3 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300">
                {serverError}
              </div>
            )}

            {/* Submit Button */}
            <motion.div variants={staggerItem}>
              <button
                type="submit"
                tabIndex={tabIndex}
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:from-[#6D28D9] hover:to-[#7C3AED] text-white text-sm font-semibold shadow-[0_8px_24px_rgba(124,58,237,0.35)] hover:shadow-[0_12px_28px_rgba(139,92,246,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121216]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </motion.div>

            {/* Mobile quick switch helper */}
            <motion.p variants={staggerItem} className="md:hidden text-center text-xs text-zinc-400 mt-5">
              New to CreatorCrew?{' '}
              <button
                type="button"
                tabIndex={tabIndex}
                onClick={onSwitchToSignUp}
                className="font-semibold text-[#A78BFA] hover:text-[#C4B5FD] cursor-pointer"
              >
                Create an account
              </button>
            </motion.p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
