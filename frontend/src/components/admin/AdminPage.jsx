import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'

export default function AdminPage({ onBackHome }) {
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
      <div className="min-h-screen bg-[#09090B] flex items-center justify-center text-zinc-400">
        <Loader2 className="w-5 h-5 animate-spin text-[#8B5CF6]" />
      </div>
    )
  }

  if (!admin) {
    return <AdminLogin onSuccess={setAdmin} onBackHome={onBackHome} />
  }

  return (
    <AdminDashboard
      admin={admin}
      onLogout={handleLogout}
      onBackHome={onBackHome}
    />
  )
}
