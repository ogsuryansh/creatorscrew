import { motion } from 'framer-motion'
import { Sparkles, Megaphone } from 'lucide-react'

const ROLES = [
  { id: 'creator', label: "I'm a Creator / Clipper", shortLabel: 'Creator / Clipper', icon: Sparkles },
  { id: 'brand', label: "I'm a Brand", shortLabel: 'Brand', icon: Megaphone },
]

export default function RoleToggle({
  role,
  onChange,
  layoutId = 'role-pill',
  compact = false,
  tabIndex = 0,
}) {
  return (
    <div
      role="tablist"
      aria-label="Account role"
      className="relative grid grid-cols-2 p-1 rounded-xl bg-[#1E1E24] border border-white/[0.08]"
    >
      {ROLES.map((item) => {
        const isActive = role === item.id
        const Icon = item.icon

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            tabIndex={tabIndex}
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`relative z-10 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] ${
              isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] shadow-[0_4px_16px_rgba(124,58,237,0.35)]"
              />
            )}
            <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" />
            <span className="relative z-10 truncate">
              {compact ? item.shortLabel : item.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
