import { useState } from 'react'
import Navbar from '../landing/Navbar'
import CreatorDashboard from './CreatorDashboard'
import BrandDashboard from './BrandDashboard'

export default function DashboardPage({
  user,
  theme,
  onToggleTheme,
  onLogout,
  onSwitchRole,
  onOpenAuth,
  onOpenContact,
  onOpenAdmin,
}) {
  const [launchModalOpen, setLaunchModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-[#09090B] dark:text-zinc-100 flex flex-col transition-colors">
      <Navbar
        user={user}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onLogout={onLogout}
        onSwitchRole={onSwitchRole}
        onOpenAuth={onOpenAuth}
        onOpenContact={onOpenContact}
        onLaunchCampaign={() => setLaunchModalOpen(true)}
      />

      <main className="flex-1">
        {user.role === 'brand' ? (
          <BrandDashboard
            user={user}
            launchModalOpen={launchModalOpen}
            onSetLaunchModalOpen={setLaunchModalOpen}
          />
        ) : (
          <CreatorDashboard user={user} />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-white/[0.06] py-6 bg-white dark:bg-transparent">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-500">
          <span>© {new Date().getFullYear()} CreatorsCrew</span>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#2563EB] hover:text-[#1D4ED8] dark:text-[#60A5FA] font-medium transition-colors cursor-pointer"
            >
              Admin
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
