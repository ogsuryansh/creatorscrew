import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'

export default function AdminPage({ theme = 'light', onToggleTheme, onBackHome }) {
  const [admin, setAdmin] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    fetch('/api/admin/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.admin) setAdmin(data.admin)
      })
      .catch(() => {})
      .finally(() => setChecking(false))
  }, [])

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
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
      onBackHome={onBackHome}
    />
  )
}
