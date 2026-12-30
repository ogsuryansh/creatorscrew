import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'
import { apiFetch, clearAuthToken } from '../../lib/api'

export default function AdminPage({ theme = 'light', onToggleTheme, onBackHome }) {
  const [admin, setAdmin] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    apiFetch('/api/admin/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.admin) setAdmin(data.admin)
      })
      .catch(() => {})
      .finally(() => setChecking(false))
  }, [])

  const handleLogout = async () => {
    await apiFetch('/api/admin/logout', { method: 'POST' }).catch(() => {})
    clearAuthToken(true)
    setAdmin(null)
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090B] flex items-center justify-center text-slate-500 dark:text-zinc-400">
        <Loader2 className="w-5 h-5 animate-spin text-[#2563EB] dark:text-[#3B82F6]" />
      </div>
    )
  }

  if (!admin) {
    return (
      <AdminLogin
        theme={theme}
        onToggleTheme={onToggleTheme}
        onSuccess={setAdmin}
        onBackHome={onBackHome}
      />
    )
  }

  return (
    <AdminDashboard
      admin={admin}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onLogout={handleLogout}
      onSessionExpired={() => {
        clearAuthToken(true)
        setAdmin(null)
      }}
      onBackHome={onBackHome}
    />
  )
}
