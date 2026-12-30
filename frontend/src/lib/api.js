const RAW_API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_BACKEND_URI ||
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.BACKEND_URI ||
  import.meta.env.BACKEND_URL ||
  import.meta.env.API_URL ||
  ''
)
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '')

export const API_BASE = RAW_API_BASE

const USER_TOKEN_KEY = 'cc_auth_token'
const ADMIN_TOKEN_KEY = 'cc_admin_token'
const memoryTokenStore = new Map()

export function apiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE}${cleanPath}`
}

export function getAuthToken(isAdmin = false) {
  const key = isAdmin ? ADMIN_TOKEN_KEY : USER_TOKEN_KEY
  if (memoryTokenStore.has(key)) return memoryTokenStore.get(key) || ''
  try {
    return localStorage.getItem(key) || sessionStorage.getItem(key) || ''
  } catch {
    try {
      return sessionStorage.getItem(key) || ''
    } catch {
      return ''
    }
  }
}

export function setAuthToken(token, isAdmin = false) {
  const key = isAdmin ? ADMIN_TOKEN_KEY : USER_TOKEN_KEY
  if (!token) return
  memoryTokenStore.set(key, token)
  try {
    localStorage.setItem(key, token)
  } catch {
    // ignore storage restrictions (e.g., strict mobile private mode)
  }
  try {
    sessionStorage.setItem(key, token)
  } catch {
    // ignore storage restrictions
  }
}

export function clearAuthToken(isAdmin = false) {
  const key = isAdmin ? ADMIN_TOKEN_KEY : USER_TOKEN_KEY
  memoryTokenStore.delete(key)
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
  try {
    sessionStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export function consumeTokenFromHash() {
  if (typeof window === 'undefined') return ''
  const hash = window.location.hash || ''
  const match = hash.match(/[#&]token=([^&]+)/)
  if (!match) return ''
  const token = decodeURIComponent(match[1])
  setAuthToken(token, false)
  const nextHash = hash
    .replace(/([#&])token=[^&]+&?/, '$1')
    .replace(/[#&]$/, '')
  window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}${nextHash}`)
  return token
}

export function apiFetch(path, options = {}) {
  const isAdmin = path.startsWith('/api/admin')
  const token = getAuthToken(isAdmin)
  const headers = new Headers(options.headers || {})

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  return fetch(apiUrl(path), {
    credentials: 'include',
    ...options,
    headers,
  })
}
