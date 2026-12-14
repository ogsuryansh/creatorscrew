import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { Menu, X, LogOut, ChevronDown, ArrowLeftRight } from 'lucide-react'
import ThemeToggle from '../ThemeToggle'

function CrewMark() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15.5 6.5C13.9 5.3 11.7 5 9.7 5.8C6.6 7 5 10.5 6.2 13.7C7.4 16.9 10.9 18.5 14.1 17.3C14.7 17.1 15.2 16.8 15.7 16.4"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path d="M13 10L18.5 12L13 14V10Z" fill="currentColor" />
    </svg>
  )
}

function SpotlightBeam() {
  return (
    <motion.span
      layoutId="nav-spotlight"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex justify-center"
    >
      {/* Top glowing bar flush with pill top edge */}
      <span className="absolute top-0 w-9 h-[2.5px] rounded-full bg-[#2563EB] dark:bg-[#93C5FD] shadow-[0_0_10px_1px_rgba(37,99,235,0.65)] dark:shadow-[0_0_12px_2px_rgba(59,130,246,0.95)]" />
      {/* Downward trapezoid spotlight beam */}
      <span
        className="absolute top-[2px] w-20 h-full"
        style={{
          clipPath: 'polygon(26% 0%, 74% 0%, 100% 100%, 0% 100%)',
          background:
            'linear-gradient(180deg, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0.04) 60%, transparent 100%)',
        }}
      />
    </motion.span>
  )
}

function UserAvatar({ user, size = 'sm' }) {
  const [imgError, setImgError] = useState(false)
  const dims = size === 'lg' ? 'w-10 h-10 text-sm' : 'w-7 h-7 text-[11px]'

  useEffect(() => {
    setImgError(false)
  }, [user?.avatar])

  if (user?.avatar && !imgError) {
    return (
      <img
        src={user.avatar}
        alt={user.name || user.email || 'Profile'}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${dims} rounded-full object-cover shrink-0`}
      />
    )
  }

  return (
    <span
      className={`${dims} rounded-full bg-[#2563EB] text-white font-bold flex items-center justify-center uppercase shrink-0`}
    >
      {(user?.name || user?.email || 'C')[0]}
    </span>
  )
}

export default function Navbar({
  user,
  theme = 'light',
  onToggleTheme,
  onLogout,
  onSwitchRole,
  onOpenAuth,
  onOpenContact,
  onLaunchCampaign,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [hoveredId, setHoveredId] = useState(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setProfileOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [])

  const navItems = user
    ? user.role === 'brand'
      ? [
          { id: 'my-campaigns', label: 'Your Campaigns', type: 'link', href: '#my-campaigns' },
          { id: 'submissions', label: 'Submissions', type: 'link', href: '#creator-submissions' },
          {
            id: 'launch',
            label: 'Launch Campaign',
            type: 'button',
            onClick: () => onLaunchCampaign?.(),
          },
          { id: 'support', label: 'Support', type: 'button', onClick: () => onOpenContact('brand') },
        ]
      : [
          {
            id: 'available-campaigns',
            label: 'Campaigns',
            type: 'link',
            href: '#available-campaigns',
          },
          { id: 'my-clips', label: 'My Clips', type: 'link', href: '#my-clips' },
          { id: 'support', label: 'Support', type: 'button', onClick: () => onOpenContact('creator') },
        ]
    : [
        { id: 'formats', label: 'Formats', type: 'link', href: '#formats' },
        { id: 'workflow', label: 'Workflow', type: 'link', href: '#workflow' },
        { id: 'estimator', label: 'Estimator', type: 'link', href: '#estimator' },
        { id: 'talk', label: "Let's talk", type: 'button', onClick: () => onOpenContact('brand') },
        { id: 'signin', label: 'Sign in', type: 'button', onClick: () => onOpenAuth('signin') },
      ]

  return (
    <header className="fixed top-4 sm:top-5 inset-x-0 z-40 px-4 flex flex-col items-center pointer-events-none">
      <div ref={profileRef} className="pointer-events-auto relative w-full max-w-[440px] md:w-auto md:max-w-none">
        {/* Floating Pill Dock */}
        <div className="h-11 px-1.5 flex items-center justify-between gap-2 md:gap-3 rounded-full bg-white/90 dark:bg-[#0D0F14]/90 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.1] shadow-[0_12px_36px_rgba(15,23,42,0.1)] dark:shadow-[0_16px_44px_rgba(0,0,0,0.72)] overflow-hidden transition-colors">
          {/* Left Sleek Brand Emblem + Subtle Wordmark */}
          <a
            href="#top"
            aria-label="CreatorsCrew Home"
            className="inline-flex items-center gap-2 pr-1 md:pr-2.5 md:border-r md:border-slate-200 dark:md:border-white/[0.08] group shrink-0"
          >
            <span className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shadow-sm">
              <CrewMark />
            </span>
            <span className="hidden lg:inline text-[13px] font-bold tracking-tight text-slate-950 dark:text-white">
              Creators<span className="text-[#2563EB] dark:text-[#60A5FA]">Crew</span>
            </span>
          </a>

          {/* Mobile Brand Label */}
          <span className="md:hidden text-xs font-bold tracking-tight text-slate-950 dark:text-white">
            Creators<span className="text-[#2563EB] dark:text-[#60A5FA]">Crew</span>
          </span>

          {/* Desktop Center Links with Top-Edge Spotlight Hover */}
          <LayoutGroup>
            <nav
              onMouseLeave={() => setHoveredId(null)}
              className="hidden md:flex items-center h-full px-1 text-[13px] font-medium"
            >
              {navItems.map((item) => {
                const isHovered = hoveredId === item.id
                const commonClass = `relative h-full px-3.5 inline-flex items-center justify-center transition-colors duration-200 cursor-pointer ${
                  isHovered
                    ? 'text-[#2563EB] dark:text-[#93C5FD]'
                    : 'text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`

                if (item.type === 'link') {
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onFocus={() => setHoveredId(item.id)}
                      onBlur={() => setHoveredId(null)}
                      className={commonClass}
                    >
                      <AnimatePresence>{isHovered && <SpotlightBeam />}</AnimatePresence>
                      <span className="relative z-10">{item.label}</span>
                    </a>
                  )
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    className={commonClass}
                  >
                    <AnimatePresence>{isHovered && <SpotlightBeam />}</AnimatePresence>
                    <span className="relative z-10">{item.label}</span>
                  </button>
                )
              })}
            </nav>
          </LayoutGroup>

          {/* Right Controls: Theme Toggle + Profile Avatar OR Get Started Pill */}
          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleTheme && <ThemeToggle theme={theme} onToggle={onToggleTheme} />}

            {user ? (
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Open account menu"
                className="group relative h-8 inline-flex items-center gap-1.5 rounded-full p-0.5 pr-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:border-white/[0.12] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <UserAvatar user={user} size="sm" />
                <ChevronDown
                  className={`w-3 h-3 text-slate-500 group-hover:text-slate-900 dark:text-zinc-400 dark:group-hover:text-white transition-transform duration-200 ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="h-8 px-4 rounded-full bg-slate-950 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-[#09090B] text-xs font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                Get started
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden w-8 h-8 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.08] dark:text-zinc-200 dark:hover:bg-white/[0.14] flex items-center justify-center transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Profile Dropdown Menu (Click on Google Avatar) */}
        <AnimatePresence>
          {user && profileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="absolute right-0 top-14 w-64 rounded-2xl bg-white/95 dark:bg-[#0E1015]/95 backdrop-blur-xl border border-slate-200 dark:border-white/[0.1] p-3 shadow-[0_20px_50px_rgba(15,23,42,0.16)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-50"
            >
              <div className="flex items-center gap-3 pb-3 mb-2 border-b border-slate-200 dark:border-white/[0.08]">
                <UserAvatar user={user} size="lg" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-950 dark:text-white truncate">
                    {user.name || user.companyName || 'CreatorsCrew User'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{user.email}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#2563EB]/10 text-[#2563EB] dark:bg-[#2563EB]/20 dark:text-[#93C5FD] border border-[#2563EB]/25 dark:border-[#3B82F6]/30 capitalize">
                    {user.role === 'brand' ? 'Brand' : 'Creator / Clipper'}
                  </span>
                </div>
              </div>

              {onSwitchRole && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    onSwitchRole(user.role === 'brand' ? 'creator' : 'brand')
                  }}
                  className="w-full h-9 px-3 mb-1 rounded-xl flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                  <span>
                    Switch to {user.role === 'brand' ? 'Clipper' : 'Company'} view
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false)
                  onLogout?.()
                }}
                className="w-full h-9 px-3 rounded-xl flex items-center gap-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:text-rose-200 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto md:hidden mt-2.5 w-full max-w-[440px] rounded-2xl bg-white/95 dark:bg-[#0E1015]/95 backdrop-blur-xl border border-slate-200 dark:border-white/[0.1] p-3 shadow-[0_20px_50px_rgba(15,23,42,0.16)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.75)] space-y-1"
          >
            {navItems.map((item) =>
              item.type === 'link' ? (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/[0.06]"
                >
                  {item.label}
                </a>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    item.onClick()
                  }}
                  className={`block w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer ${
                    item.id === 'signin'
                      ? 'text-[#2563EB] dark:text-[#60A5FA]'
                      : 'text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
