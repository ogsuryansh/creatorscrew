import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { AuthPage } from './components/auth'
import { AdminPage } from './components/admin'
import { DashboardPage } from './components/dashboard'
import LandingPage from './components/landing/LandingPage'
import ContactModal from './components/landing/ContactModal'

function getInitialRoute() {
  const path = window.location.pathname.toLowerCase()
  if (path === '/admin') return { view: 'admin', mode: 'signin' }
  if (path === '/signup') return { view: 'auth', mode: 'signup' }
  if (path === '/login' || path === '/signin' || path === '/auth') {
    return { view: 'auth', mode: 'signin' }
  }
  return { view: 'home', mode: 'signin' }
}

export default function App() {
  const initial = getInitialRoute()
  const [view, setView] = useState(initial.view)
  const [authMode, setAuthMode] = useState(initial.mode)
  const [authRole, setAuthRole] = useState('creator')
  const [contactModal, setContactModal] = useState(null) // null | 'brand' | 'creator'
  const [user, setUser] = useState(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('google') === 'success') {
      window.history.replaceState({}, '', '/')
      setView('home')
    }

    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user)
      })
      .catch(() => {})
  }, [])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
    setUser(null)
  }

  const handleSwitchRole = async (nextRole) => {
    try {
      const res = await fetch('/api/auth/role', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data?.user) setUser(data.user)
      }
    } catch {}
  }

  const openAuth = (mode = 'signin', role = 'creator') => {
    setAuthMode(mode)
    setAuthRole(role)
    setView('auth')
    const targetPath = mode === 'signup' ? '/signup' : '/auth'
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath)
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const openAdmin = () => {
    setView('admin')
    if (window.location.pathname !== '/admin') {
      window.history.pushState({}, '', '/admin')
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const goHome = () => {
    setView('home')
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/')
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  useEffect(() => {
    const onPopState = () => {
      const next = getInitialRoute()
      setView(next.view)
      setAuthMode(next.mode)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') setContactModal(null)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    document.body.style.overflow = contactModal ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [contactModal])

  if (view === 'admin') {
    return <AdminPage onBackHome={goHome} />
  }

  if (view === 'auth') {
    return (
      <AuthPage
        key={`${authMode}-${authRole}`}
        initialMode={authMode}
        initialRole={authRole}
        onAuthSuccess={(data) => {
          if (data?.user) {
            setUser(data.user)
            goHome()
          }
        }}
        onBackHome={goHome}
      />
    )
  }

  return (
    <>
      {user ? (
        <DashboardPage
          user={user}
          onLogout={handleLogout}
          onSwitchRole={handleSwitchRole}
          onOpenAuth={openAuth}
          onOpenAdmin={openAdmin}
          onOpenContact={(type = 'brand') => setContactModal(type)}
        />
      ) : (
        <LandingPage
          user={user}
          onLogout={handleLogout}
          onOpenAuth={openAuth}
          onOpenAdmin={openAdmin}
          onOpenContact={(type = 'brand') => setContactModal(type)}
        />
      )}
      <AnimatePresence>
        {contactModal && (
          <ContactModal
            initialType={contactModal}
            onClose={() => setContactModal(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
