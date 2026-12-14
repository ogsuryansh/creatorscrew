export const FORMAT_OPTIONS = [
  { id: 'video_clips', label: 'Video Clips', short: 'Clips' },
  { id: 'ugc', label: 'UGC', short: 'UGC' },
  { id: 'linkedin', label: 'LinkedIn', short: 'LinkedIn' },
  { id: 'x', label: 'X', short: 'X' },
]

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email is required.'
  if (!EMAIL_REGEX.test(email.trim())) return 'Enter a valid email address.'
  return ''
}

export function validateSignIn({ email, password }) {
  const errors = {}
  const emailErr = validateEmail(email)
  if (emailErr) errors.email = emailErr

  if (!password) {
    errors.password = 'Password is required.'
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }

  return errors
}

export function validateSignUp({ role, fullName, email, companyName, password, formats }) {
  const errors = {}

  if (role === 'creator') {
    if (!fullName || fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name.'
    }
    const emailErr = validateEmail(email)
    if (emailErr) errors.email = emailErr

    if (!formats || formats.length === 0) {
      errors.formats = 'Select at least one content format.'
    }
  } else {
    const emailErr = validateEmail(email)
    if (emailErr) errors.email = emailErr

    if (!companyName || companyName.trim().length < 2) {
      errors.companyName = 'Enter your company or brand name.'
    }
  }

  if (!password) {
    errors.password = 'Create a password.'
  } else if (password.length < 8) {
    errors.password = 'Use at least 8 characters.'
  }

  return errors
}
