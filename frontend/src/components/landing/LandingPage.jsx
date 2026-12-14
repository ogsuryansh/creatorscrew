import Navbar from './Navbar'
import Hero from './Hero'
import FormatsBento from './FormatsBento'
import WorkflowSection from './WorkflowSection'
import PayoutEstimator from './PayoutEstimator'
import { CTASection, Footer } from './CTASection'

export default function LandingPage({
  user,
  theme,
  onToggleTheme,
  onLogout,
  onOpenAuth,
  onOpenAdmin,
  onOpenContact,
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-[#09090B] dark:text-zinc-100 transition-colors">
      <Navbar
        user={user}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onLogout={onLogout}
        onOpenAuth={onOpenAuth}
        onOpenContact={onOpenContact}
      />
      <main>
        <Hero onOpenContact={onOpenContact} onOpenAuth={onOpenAuth} />
        <FormatsBento />
        <WorkflowSection />
        <PayoutEstimator onOpenAuth={onOpenAuth} />
        <CTASection onOpenContact={onOpenContact} onOpenAuth={onOpenAuth} />
      </main>
      <Footer onOpenContact={onOpenContact} onOpenAuth={onOpenAuth} onOpenAdmin={onOpenAdmin} />
    </div>
  )
}
