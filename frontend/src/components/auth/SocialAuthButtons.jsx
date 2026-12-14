function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.6 7.4l3.2 2.3C7.7 7.8 9.7 6.5 12 6.5c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.4z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.5c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.5-1.9.9-3.4.9-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.4c1.5 3.2 4.8 5.5 8.8 5.5z"
      />
      <path
        fill="#4285F4"
        d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l2.9 2.4c1.7-1.6 2.8-4 2.8-7.6z"
      />
    </svg>
  )
}

export default function SocialAuthButtons({
  onSocialAuth,
  loadingProvider = '',
  tabIndex = 0,
}) {
  return (
    <div className="w-full">
      <button
        type="button"
        tabIndex={tabIndex}
        disabled={Boolean(loadingProvider)}
        onClick={() => onSocialAuth?.('google')}
        className="w-full h-10 inline-flex items-center justify-center gap-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 dark:bg-[#161922] dark:border-white/[0.08] dark:text-zinc-200 dark:hover:bg-[#25252D] dark:hover:border-white/[0.16] text-xs font-semibold hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
      >
        <GoogleIcon />
        <span>{loadingProvider === 'google' ? 'Connecting...' : 'Continue with Google'}</span>
      </button>

      <div className="relative flex items-center my-4">
        <div className="flex-grow border-t border-slate-200 dark:border-white/[0.08]" />
        <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-zinc-500">
          or continue with email
        </span>
        <div className="flex-grow border-t border-slate-200 dark:border-white/[0.08]" />
      </div>
    </div>
  )
}
