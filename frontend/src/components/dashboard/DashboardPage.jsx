import { useState, useEffect, useRef } from 'react'
import { ChevronDown, LogOut, ArrowLeftRight, ShieldCheck, Plus } from 'lucide-react'
import CreatorDashboard from './CreatorDashboard'
import BrandDashboard from './BrandDashboard'
import '../mask/mask.css'
import './dashboardMask.css'

export default function DashboardPage({
  user,
  onLogout,
  onSwitchRole,
  onOpenContact,
  onOpenAdmin,
}) {
  const [launchModalOpen, setLaunchModalOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const profileRef = useRef(null)

  const isBrand = user.role === 'brand'
  const displayName = user.companyName || user.name || user.email?.split('@')[0] || 'Member'
  const initial = (displayName[0] || 'C').toUpperCase()

  useEffect(() => {
    setAvatarFailed(false)
  }, [user?.avatar])

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const scrollToSection = (id) => {
    setMenuOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="mask-site mask-dashboard">
      <div className="notice">
        {isBrand
          ? 'Brand Workspace · Launch multi-format clipping sprints and review live submissions.'
          : 'Creator Workspace · Pick an approved brief, publish natively, and submit your URL for verified CPM payouts.'}
      </div>

      <header>
        <a
          className="logo"
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          Creators <i>Crew</i>
        </a>

        <nav id="links" className={menuOpen ? 'open' : ''}>
          <button
            type="button"
            onClick={() => scrollToSection(isBrand ? 'my-campaigns' : 'available-campaigns')}
          >
            {isBrand ? 'Your Campaigns' : 'Available Campaigns'}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection(isBrand ? 'creator-submissions' : 'my-clips')}
          >
            {isBrand ? 'Submissions' : 'My Clips'}
          </button>
          {onOpenContact && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                onOpenContact(isBrand ? 'brand' : 'creator')
              }}
            >
              Support
            </button>
          )}
          {onOpenAdmin && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                onOpenAdmin()
              }}
            >
              Admin
            </button>
          )}
        </nav>

        <div className="header-actions">
          {isBrand ? (
            <button
              type="button"
              className="btn"
              onClick={() => setLaunchModalOpen(true)}
            >
              <Plus size={15} />
              <span>Launch Campaign</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onSwitchRole?.('brand')}
            >
              Switch to Brand
            </button>
          )}

          <div className="user-menu-wrap" ref={profileRef}>
            <button
              type="button"
              className="user-trigger"
              onClick={() => setProfileOpen((o) => !o)}
              aria-expanded={profileOpen}
            >
              {user.avatar && !avatarFailed ? (
                <img
                  src={user.avatar}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="user-avatar"
                />
              ) : (
                <span className="user-avatar">{initial}</span>
              )}
              <span>{displayName}</span>
              <ChevronDown size={14} style={{ color: '#888' }} />
            </button>

            {profileOpen && (
              <div className="user-dropdown">
                <div className="user-dropdown-head">
                  <strong>{displayName}</strong>
                  <span>{user.email}</span>
                </div>

                {onSwitchRole && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onSwitchRole(isBrand ? 'creator' : 'brand')
                    }}
                  >
                    <ArrowLeftRight size={14} />
                    <span>Switch to {isBrand ? 'Creator / Clipper' : 'Brand'}</span>
                  </button>
                )}

                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onOpenAdmin()
                    }}
                  >
                    <ShieldCheck size={14} />
                    <span>Admin Console</span>
                  </button>
                )}

                <button
                  type="button"
                  className="danger"
                  onClick={() => {
                    setProfileOpen(false)
                    onLogout?.()
                  }}
                >
                  <LogOut size={14} />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>

          <button
            id="menu"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="links"
            onClick={() => setMenuOpen((o) => !o)}
          >
            Menu
          </button>
        </div>
      </header>

      <aside className="bottom-dock" aria-label="Workspace quick navigation">
        <button
          type="button"
          onClick={() => scrollToSection(isBrand ? 'my-campaigns' : 'available-campaigns')}
        >
          Campaigns
        </button>
        <button
          type="button"
          onClick={() => scrollToSection(isBrand ? 'creator-submissions' : 'my-clips')}
        >
          {isBrand ? 'Submissions' : 'My Clips'}
        </button>
        <button
          type="button"
          onClick={() => onSwitchRole?.(isBrand ? 'creator' : 'brand')}
        >
          {isBrand ? 'Creator View' : 'Brand View'}
        </button>
      </aside>

      <main tabIndex={-1}>
        {isBrand ? (
          <BrandDashboard
            user={user}
            launchModalOpen={launchModalOpen}
            onSetLaunchModalOpen={setLaunchModalOpen}
          />
        ) : (
          <CreatorDashboard user={user} />
        )}
      </main>

      <footer>
        <span className="logo">
          Creators <i>Crew</i>
        </span>
        <span>© {new Date().getFullYear()} Creators Crew</span>
        {onSwitchRole && (
          <button type="button" onClick={() => onSwitchRole(isBrand ? 'creator' : 'brand')}>
            Switch to {isBrand ? 'Creator' : 'Brand'}
          </button>
        )}
        {onOpenAdmin && (
          <button type="button" onClick={onOpenAdmin}>
            Admin
          </button>
        )}
        <button type="button" onClick={onLogout}>
          Sign out
        </button>
      </footer>
    </div>
  )
}
