import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function AuthInput({
  id,
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  icon: Icon,
  error,
  autoComplete,
  disabled = false,
  tabIndex = 0,
  rightSlot = null,
}) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5">
        <label
          htmlFor={id}
          className="block text-xs font-medium tracking-wide text-slate-700 dark:text-zinc-300"
        >
          {label}
        </label>
        {rightSlot}
      </div>

      <div className="relative group">
        {Icon && (
          <span
            className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
              error
                ? 'text-rose-500 dark:text-rose-400'
                : 'text-slate-400 group-focus-within:text-[#2563EB] dark:text-zinc-500 dark:group-focus-within:text-[#3B82F6]'
            }`}
          >
            <Icon className="w-4 h-4" />
          </span>
        )}

        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoCapitalize={type === 'email' || type === 'password' ? 'none' : undefined}
          autoCorrect={type === 'email' || type === 'password' ? 'off' : undefined}
          spellCheck={type === 'email' || type === 'password' ? false : undefined}
          disabled={disabled}
          tabIndex={tabIndex}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full h-11 rounded-xl bg-slate-50 dark:bg-[#161922] text-base sm:text-sm text-slate-950 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 transition-all duration-200 outline-none ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${isPassword ? 'pr-10' : 'pr-3.5'} border ${
            error
              ? 'border-rose-500/70 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
              : 'border-slate-200 hover:border-slate-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 dark:border-white/[0.08] dark:hover:border-white/[0.15] dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/25'
          }`}
        />

        {isPassword && (
          <button
            type="button"
            tabIndex={tabIndex}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-white/[0.06] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Reserved height prevents layout shift when inline validation toggles */}
      <p
        id={`${id}-error`}
        role="alert"
        className={`mt-1 min-h-[16px] text-[11px] font-medium transition-opacity duration-150 ${
          error ? 'text-rose-600 dark:text-rose-400 opacity-100' : 'opacity-0 pointer-events-none select-none'
        }`}
      >
        {error || '\u00A0'}
      </p>
    </div>
  )
}
