import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User,
  Mail,
  Lock,
  Building2,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
} from 'lucide-react'
import AuthInput from './AuthInput'
import RoleToggle from './RoleToggle'
import SocialAuthButtons from './SocialAuthButtons'
import { FORMAT_OPTIONS, validateSignUp } from './validation'

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.045, delayChildren: 0.04 },
  },
}

const staggerItem = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22, ease: 'easeOut' } },
}

export default function SignUpForm({
  isActive = true,
  role,
  onRoleChange,
  onSwitchToSignIn,
  onSubmit,
  onSocialAuth,
  loadingProvider = '',
}) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    companyName: '',
    password: '',
  })
  const [formats, setFormats] = useState(['video_clips'])
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const tabIndex = isActive ? 0 : -1
  const isCreator = role === 'creator'

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (serverError) setServerError('')
  }

  const handleRoleSwitch = (nextRole) => {
    setErrors({})
    setServerError('')
    onRoleChange(nextRole)
  }

  const toggleFormat = (formatId) => {
    setFormats((prev) => {
      const exists = prev.includes(formatId)
      const next = exists ? prev.filter((f) => f !== formatId) : [...prev, formatId]
      return next
    })
    if (errors.formats) {
      setErrors((prev) => ({ ...prev, formats: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateSignUp({
      role,
      fullName: form.fullName,
      email: form.email,
      companyName: form.companyName,
      password: form.password,
      formats,
    })

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setServerError('')
    try {
      await onSubmit?.({
        mode: 'signup',
        role,
        email: form.email.trim(),
        password: form.password,
        ...(isCreator
          ? { fullName: form.fullName.trim(), formats }
          : { companyName: form.companyName.trim() }),
      })
    } catch (err) {
      setServerError(err?.message || 'Unable to create account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      aria-hidden={!isActive}
      className={`w-full h-full flex flex-col justify-center px-6 py-7 sm:px-9 transition-opacity duration-300 ${
        isActive ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none select-none'
      }`}
    >
      <motion.form
        key={isActive ? 'signup-active' : 'signup-idle'}
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        onSubmit={handleSubmit}
        noValidate
        className="w-full"
      >
        {/* Header */}
        <motion.div variants={staggerItem} className="mb-3.5">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Create your account
          </h2>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
            {isCreator
              ? 'Get paid per 1K views across short video, UGC, LinkedIn & X.'
              : 'Launch multi-format campaigns with vetted creators.'}
          </p>
        </motion.div>

        {/* Crucial Role Selector Toggle */}
        <motion.div variants={staggerItem} className="mb-3.5">
          <RoleToggle
            role={role}
            onChange={handleRoleSwitch}
            layoutId="signup-role-pill"
            tabIndex={tabIndex}
          />
        </motion.div>

        {/* Social Auth */}
        <motion.div variants={staggerItem}>
          <SocialAuthButtons
            onSocialAuth={(provider) => onSocialAuth?.(provider, 'signup', role)}
            loadingProvider={loadingProvider}
            tabIndex={tabIndex}
          />
        </motion.div>

        {/* Dynamic Role Fields */}
        <AnimatePresence mode="wait">
          {isCreator ? (
            <motion.div
              key="creator-fields"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <AuthInput
                  id="signup-fullname"
                  label="Full Name"
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Jordan Lee"
                  icon={User}
                  error={errors.fullName}
                  autoComplete="name"
                  tabIndex={tabIndex}
                />
                <AuthInput
                  id="signup-creator-email"
                  label="Email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="jordan@studio.co"
                  icon={Mail}
                  error={errors.email}
                  autoComplete="email"
                  tabIndex={tabIndex}
                />
              </div>

              <AuthInput
                id="signup-creator-password"
                label="Password"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min. 8 characters"
                icon={Lock}
                error={errors.password}
                autoComplete="new-password"
                tabIndex={tabIndex}
              />

              {/* Primary Format Pills */}
              <div className="mb-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium tracking-wide text-slate-700 dark:text-zinc-300">
                    Primary Format Interest
                  </span>
                  <span className="text-[10px] text-[#2563EB] dark:text-[#60A5FA] font-medium">
                    Select 1 or more
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {FORMAT_OPTIONS.map((fmt) => {
                    const selected = formats.includes(fmt.id)
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        tabIndex={tabIndex}
                        aria-pressed={selected}
                        onClick={() => toggleFormat(fmt.id)}
                        className={`h-8 px-2 rounded-lg text-[11px] font-semibold border transition-all duration-150 inline-flex items-center justify-center gap-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                          selected
                            ? 'bg-[#2563EB] border-[#2563EB] text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-950 dark:bg-[#161922] dark:border-white/[0.08] dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:border-white/[0.16]'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3 text-white shrink-0" />}
                        <span className="truncate">{fmt.label}</span>
                      </button>
                    )
                  })}
                </div>
                <p
                  role="alert"
                  className={`mt-1 min-h-[16px] text-[11px] font-medium transition-opacity duration-150 ${
                    errors.formats
                      ? 'text-rose-600 dark:text-rose-400 opacity-100'
                      : 'opacity-0 pointer-events-none select-none'
                  }`}
                >
                  {errors.formats || '\u00A0'}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="brand-fields"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <AuthInput
                id="signup-brand-email"
                label="Work Email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="growth@company.com"
                icon={Mail}
                error={errors.email}
                autoComplete="email"
                tabIndex={tabIndex}
              />

              <AuthInput
                id="signup-company"
                label="Company / Brand Name"
                type="text"
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                placeholder="Acme Labs"
                icon={Building2}
                error={errors.companyName}
                autoComplete="organization"
                tabIndex={tabIndex}
              />

              <AuthInput
                id="signup-brand-password"
                label="Password"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min. 8 characters"
                icon={Lock}
                error={errors.password}
                autoComplete="new-password"
                tabIndex={tabIndex}
              />

              <div className="mb-3.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 dark:bg-white/[0.03] dark:border-white/[0.06] flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                <span className="text-[11px] text-slate-600 dark:text-zinc-400">
                  Distribute across Video Clips, UGC, LinkedIn &amp; X with view-verified payouts.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {serverError && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/25 dark:text-rose-300">
            {serverError}
          </div>
        )}

        {/* Submit CTA */}
        <motion.div variants={staggerItem}>
          <button
            type="submit"
            tabIndex={tabIndex}
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0E1015]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating workspace...</span>
              </>
            ) : (
              <>
                <span>{isCreator ? 'Join as a Creator' : 'Launch a Campaign'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </motion.div>

        {/* Mobile quick switch helper */}
        <motion.p variants={staggerItem} className="md:hidden text-center text-xs text-slate-500 dark:text-zinc-400 mt-4">
          Already have an account?{' '}
          <button
            type="button"
            tabIndex={tabIndex}
            onClick={onSwitchToSignIn}
            className="font-semibold text-[#2563EB] dark:text-[#60A5FA] cursor-pointer"
          >
            Sign in
          </button>
        </motion.p>
      </motion.form>
    </div>
  )
}
