import { useState } from 'react'
import Navbar from '../landing/Navbar'
import CreatorDashboard from './CreatorDashboard'
import BrandDashboard from './BrandDashboard'

export default function DashboardPage({
  user,
  onLogout,
  onSwitchRole,
  onOpenAuth,
  onOpenContact,
  onOpenAdmin,
}) {
  const [launchModalOpen, setLaunchModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col">
      <Navbar
        user={user}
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

      <footer className="border-t border-white/[0.06] py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} CreatorCrew</span>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-[#A78BFA] transition-colors cursor-pointer"
            >
              Admin
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
