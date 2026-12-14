import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react'
import { RoleToggle } from '../auth'

export default function ContactModal({ initialType = 'brand', onClose }) {
  const [role, setRole] = useState(initialType === 'creator' ? 'creator' : 'brand')
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    roleTitle: '',
    interest: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const isBrand = role === 'brand'

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          company: form.company,
          role: form.roleTitle,
          interest: form.interest,
          message: form.message,
          type: role,
        }),
      })
      if (!res.ok) throw new Error('Server error')
      setSuccess(true)
    } catch {
      setError('Could not reach the server. Please try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-lg rounded-3xl bg-[#121216] border border-white/[0.1] p-6 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {success ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Brief received</h3>
            <p className="text-sm text-zinc-400 max-w-sm mx-auto mb-6">
              Thanks for reaching out. Our team will review your details and follow up within 1–2 business days.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p className="text-xs font-mono uppercase tracking-widest text-[#A78BFA] mb-1.5">
              Start a conversation
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-white mb-1">
              {isBrand ? "Let's plan your campaign" : 'Apply to CreatorCrew'}
            </h2>
            <p className="text-xs text-zinc-400 mb-5">
              {isBrand
                ? 'Share your target formats, timeline, and goals.'
                : 'Tell us which formats you create and share your portfolio.'}
            </p>

            <div className="mb-4">
              <RoleToggle role={role} onChange={setRole} layoutId="modal-role-pill" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Your name
                </label>
                <input
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Alex Johnson"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#1E1E24] border border-white/[0.08] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  {isBrand ? 'Work email' : 'Email'}
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder={isBrand ? 'alex@brand.com' : 'alex@studio.co'}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#1E1E24] border border-white/[0.08] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25"
                />
              </div>
            </div>

            {isBrand ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Company / Brand
                  </label>
                  <input
                    name="company"
                    required
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Acme Labs"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#1E1E24] border border-white/[0.08] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Primary format
                  </label>
                  <select
                    name="interest"
                    value={form.interest}
                    onChange={handleChange}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#1E1E24] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25"
                  >
                    <option value="">All formats (mix)</option>
                    <option>Short-form Video Clips</option>
                    <option>Native UGC</option>
                    <option>LinkedIn Posts</option>
                    <option>X Threads</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="mb-3">
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Primary format
                </label>
                <select
                  name="interest"
                  value={form.interest}
                  onChange={handleChange}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#1E1E24] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25"
                >
                  <option value="">Select format...</option>
                  <option>Video Clips (Reels / TikTok / Shorts)</option>
                  <option>UGC</option>
                  <option>LinkedIn</option>
                  <option>X Threads</option>
                </select>
              </div>
            )}

            <div className="mb-4">
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                {isBrand ? 'Campaign details' : 'Links & audience notes'}
              </label>
              <textarea
                name="message"
                rows={3}
                value={form.message}
                onChange={handleChange}
                placeholder={
                  isBrand
                    ? 'Target budget, launch timeline, or product link...'
                    : 'Share your handle, portfolio links, or niche...'
                }
                className="w-full p-3.5 rounded-xl bg-[#1E1E24] border border-white/[0.08] text-sm text-white placeholder:text-zinc-500 resize-y focus:outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25"
              />
            </div>

            {error && (
              <p className="text-xs text-rose-400 mb-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:from-[#6D28D9] hover:to-[#7C3AED] text-white text-sm font-semibold shadow-[0_8px_24px_rgba(124,58,237,0.35)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <span>{isBrand ? 'Send campaign brief' : 'Submit application'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  )
}
