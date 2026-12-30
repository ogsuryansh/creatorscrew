import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import crypto from 'node:crypto'
import dns from 'node:dns'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { OAuth2Client } from 'google-auth-library'
import User from './models/User.js'
import Submission from './models/Submission.js'
import Campaign from './models/Campaign.js'
import ClipSubmission from './models/ClipSubmission.js'

const app = express()
app.set('trust proxy', 1)
const PORT = process.env.PORT || 3001
const rawOrigins = [
  ...(process.env.FRONTEND_URL || 'http://localhost:5173').split(','),
  ...(process.env.FRONTEND_URLS || '').split(','),
  'https://creatorscrew.site',
  'https://www.creatorscrew.site',
  'https://creatorscrew.netlify.app',
  'http://localhost:5173',
  'http://localhost:4173',
]
  .map((u) => u.trim().replace(/\/+$/, ''))
  .filter(Boolean)

const ALLOWED_ORIGINS = [...new Set(rawOrigins)]
const FRONTEND_URL = ALLOWED_ORIGINS[0] || 'http://localhost:5173'
const BACKEND_URL = (
  process.env.BACKEND_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : `http://localhost:${PORT}`)
).replace(/\/$/, '')
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || ''
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || ''
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || `${BACKEND_URL}/api/auth/google/callback`
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@creatorcrew.io').trim().toLowerCase()
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || 'CreatorAdmin#2026').trim()

function isAllowedOrigin(origin) {
  if (!origin) return true
  const clean = origin.replace(/\/+$/, '')
  if (ALLOWED_ORIGINS.includes(clean)) return true
  try {
    const parsed = new URL(clean)
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return true
    }
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname.endsWith('.vercel.app') || parsed.hostname.endsWith('.netlify.app'))
    ) {
      return true
    }
  } catch {
    return false
  }
  return false
}

const JWT_SECRET =
  process.env.JWT_SECRET ||
  (() => {
    console.warn('⚠️  JWT_SECRET not set in .env — deriving stable fallback secret.')
    return crypto
      .createHash('sha256')
      .update(`creatorscrew:${ADMIN_EMAIL}:${ADMIN_PASSWORD}:${GOOGLE_CLIENT_SECRET || process.env.MONGODB_URI || 'dev'}`)
      .digest('hex')
  })()

const isGoogleConfigured = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET)
const oauth2Client = isGoogleConfigured
  ? new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI)
  : null

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true)
      }
      return callback(null, false)
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)
app.use(express.json())
app.use(cookieParser())

let lastDbError = ''

// Connect to MongoDB when MONGODB_URI is provided (cached for serverless cold starts)
async function ensureDbConnected() {
  if (!process.env.MONGODB_URI) {
    lastDbError = 'MONGODB_URI environment variable is not set.'
    return false
  }
  if (mongoose.connection.readyState === 1) {
    lastDbError = ''
    return true
  }

  if (!globalThis.__ccMongoosePromise) {
    if (process.platform === 'win32' && process.env.MONGODB_URI.startsWith('mongodb+srv://')) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1'])
      } catch {}
    }
    globalThis.__ccMongoosePromise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
      .then(() => {
        console.log('🍃 Connected to MongoDB')
        lastDbError = ''
        return true
      })
      .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message)
        lastDbError = err.message || 'MongoDB connection failed.'
        globalThis.__ccMongoosePromise = null
        return false
      })
  }
  return globalThis.__ccMongoosePromise
}

if (process.env.MONGODB_URI) {
  ensureDbConnected()
} else {
  console.warn('⚠️  MONGODB_URI not set in .env — using in-memory fallback store.')
}

app.use('/api', async (req, res, next) => {
  await ensureDbConnected()
  next()
})

const isDbConnected = () => mongoose.connection.readyState === 1

// Fallback in-memory stores when MONGODB_URI is not configured yet
const memoryUsers = []
const memorySubmissions = []
const memoryCampaigns = []
const memoryClipSubmissions = []

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false
  const [salt, key] = stored.split(':')
  const hashBuf = crypto.scryptSync(password, salt, 64)
  const keyBuf = Buffer.from(key, 'hex')
  return crypto.timingSafeEqual(hashBuf, keyBuf)
}

function sanitizeUser(user) {
  return {
    id: String(user._id || user.id),
    role: user.role,
    email: user.email,
    name: user.name || user.companyName || '',
    companyName: user.companyName || '',
    formats: user.formats || [],
    avatar: user.avatar || '',
    authProvider: user.authProvider || 'email',
    status: user.status || 'active',
    createdAt: user.createdAt || null,
  }
}

function getCookieOptions(maxAgeMs) {
  const isProd = process.env.NODE_ENV === 'production' || BACKEND_URL.startsWith('https://')
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    ...(typeof maxAgeMs === 'number' ? { maxAge: maxAgeMs } : {}),
  }
}

function issueSessionCookie(res, user, rememberMe = true) {
  const token = jwt.sign(
    { sub: String(user._id || user.id), role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: rememberMe ? '30d' : '1d' }
  )

  res.cookie(
    'cc_token',
    token,
    getCookieOptions((rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000)
  )

  return token
}

function getAuthTokenFromReq(req) {
  const auth = req.headers.authorization || ''
  if (auth.startsWith('Bearer ')) return auth.slice(7)
  if (req.cookies?.cc_token) return req.cookies.cc_token
  return null
}

// ── AUTH: EMAIL SIGNUP ──────────────────────────────────────────
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { role = 'creator', email, password, fullName, companyName, formats } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const normalizedRole = role === 'brand' ? 'brand' : 'creator'
    const cleanName = normalizedRole === 'brand' ? (companyName || '').trim() : (fullName || '').trim()
    const cleanFormats = Array.isArray(formats) ? formats : []
    const passwordHash = hashPassword(password)

    let createdUser
    if (isDbConnected()) {
      const existing = await User.findOne({ email: normalizedEmail })
      if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists.' })
      }
      createdUser = await User.create({
        role: normalizedRole,
        email: normalizedEmail,
        name: cleanName,
        companyName: normalizedRole === 'brand' ? cleanName : '',
        formats: cleanFormats,
        passwordHash,
        authProvider: 'email',
      })
    } else {
      if (memoryUsers.some((u) => u.email === normalizedEmail)) {
        return res.status(409).json({ error: 'An account with this email already exists.' })
      }
      createdUser = {
        id: crypto.randomUUID(),
        role: normalizedRole,
        email: normalizedEmail,
        name: cleanName,
        companyName: normalizedRole === 'brand' ? cleanName : '',
        formats: cleanFormats,
        passwordHash,
        authProvider: 'email',
        createdAt: new Date().toISOString(),
      }
      memoryUsers.push(createdUser)
    }

    const token = issueSessionCookie(res, createdUser, true)
    console.log(`\n✨ New ${createdUser.role} signup: ${createdUser.email} (${isDbConnected() ? 'MongoDB' : 'Memory'})`)

    res.status(201).json({ ok: true, user: sanitizeUser(createdUser), token })
  } catch (err) {
    console.error('Signup error:', err)
    res.status(500).json({ error: 'Unable to create account right now.' })
  }
})

// ── AUTH: EMAIL LOGIN ───────────────────────────────────────────
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, rememberMe = true } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existing = isDbConnected()
      ? await User.findOne({ email: normalizedEmail })
      : memoryUsers.find((u) => u.email === normalizedEmail)

    if (!existing) {
      return res.status(401).json({ error: 'No account found with this email.' })
    }

    if (!existing.passwordHash) {
      return res.status(400).json({ error: 'This account uses Google Sign-In. Continue with Google instead.' })
    }

    if (!verifyPassword(password, existing.passwordHash)) {
      return res.status(401).json({ error: 'Incorrect email or password.' })
    }

    if (existing.status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by an admin.' })
    }

    const token = issueSessionCookie(res, existing, Boolean(rememberMe))
    console.log(`\n🔐 User login (${existing.role}): ${existing.email}`)

    res.json({ ok: true, user: sanitizeUser(existing), token })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Unable to sign in right now.' })
  }
})

// ── AUTH: CURRENT SESSION ───────────────────────────────────────
app.get('/api/auth/me', async (req, res) => {
  try {
    const token = getAuthTokenFromReq(req)
    if (!token) return res.status(401).json({ error: 'Not authenticated.' })

    const decoded = jwt.verify(token, JWT_SECRET)
    let user
    if (isDbConnected()) {
      user = await User.findById(decoded.sub)
    } else {
      user = memoryUsers.find((u) => u.id === decoded.sub)
    }

    if (!user) return res.status(401).json({ error: 'Session expired.' })
    res.json({ ok: true, user: sanitizeUser(user) })
  } catch {
    res.status(401).json({ error: 'Invalid or expired session.' })
  }
})

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('cc_token', getCookieOptions())
  res.json({ ok: true })
})

async function requireUser(req, res, next) {
  try {
    const token = getAuthTokenFromReq(req)
    if (!token) return res.status(401).json({ error: 'Authentication required.' })

    const decoded = jwt.verify(token, JWT_SECRET)
    const user = isDbConnected()
      ? await User.findById(decoded.sub)
      : memoryUsers.find((u) => u.id === decoded.sub)

    if (!user) return res.status(401).json({ error: 'Session expired.' })
    if (user.status === 'suspended') return res.status(403).json({ error: 'Account suspended.' })

    req.user = user
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired session.' })
  }
}

app.patch('/api/auth/role', requireUser, async (req, res) => {
  try {
    const nextRole = req.body.role === 'brand' ? 'brand' : 'creator'
    req.user.role = nextRole
    if (nextRole === 'brand' && !req.user.companyName) {
      req.user.companyName = req.user.name || req.user.email.split('@')[0]
    }
    if (isDbConnected()) {
      await req.user.save()
    }
    const token = issueSessionCookie(res, req.user, true)
    res.json({ ok: true, user: sanitizeUser(req.user), token })
  } catch (err) {
    console.error('Switch role error:', err)
    res.status(500).json({ error: 'Unable to update role.' })
  }
})

// ── GOOGLE OAUTH 2.0 ────────────────────────────────────────────
function resolveGoogleRedirectUri(req) {
  const host = String(req.get('x-forwarded-host') || req.get('host') || '').trim()
  const isLocalHost = !host || host.includes('localhost') || host.includes('127.0.0.1')
  const envUri = (process.env.GOOGLE_REDIRECT_URI || '').trim()

  if (!isLocalHost && (!envUri || envUri.includes('localhost') || envUri.includes('127.0.0.1'))) {
    const proto = String(req.get('x-forwarded-proto') || 'https').split(',')[0].trim()
    return `${proto}://${host}/api/auth/google/callback`
  }

  return GOOGLE_REDIRECT_URI
}

app.get('/api/auth/google', (req, res) => {
  if (!oauth2Client) {
    return res.redirect(`${FRONTEND_URL}/auth?google=error&reason=oauth_not_configured`)
  }

  const role = req.query.role === 'brand' ? 'brand' : 'creator'
  const mode = req.query.mode === 'signup' ? 'signup' : 'signin'
  const requestedOrigin = String(req.query.origin || '').trim().replace(/\/+$/, '')
  const origin = requestedOrigin && isAllowedOrigin(requestedOrigin) ? requestedOrigin : FRONTEND_URL
  const redirectUri = resolveGoogleRedirectUri(req)

  const state = jwt.sign({ role, mode, origin, redirectUri }, JWT_SECRET, { expiresIn: '10m' })

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['openid', 'email', 'profile'],
    prompt: 'select_account',
    redirect_uri: redirectUri,
    state,
  })

  res.redirect(authUrl)
})

async function handleGoogleCallback(req, res) {
  if (!oauth2Client) {
    return res.redirect(`${FRONTEND_URL}/auth?google=error&reason=oauth_not_configured`)
  }

  try {
    const { code, state, error } = req.query
    if (error || !code) {
      return res.redirect(`${FRONTEND_URL}/auth?google=error&reason=access_denied`)
    }

    let parsedState = { role: 'creator', mode: 'signin', origin: FRONTEND_URL }
    if (state) {
      try {
        parsedState = jwt.verify(String(state), JWT_SECRET)
      } catch {
        return res.redirect(`${FRONTEND_URL}/auth?google=error&reason=invalid_state`)
      }
    }
    const targetFrontend =
      parsedState.origin && isAllowedOrigin(parsedState.origin)
        ? parsedState.origin.replace(/\/+$/, '')
        : FRONTEND_URL
    const redirectUri = parsedState.redirectUri || resolveGoogleRedirectUri(req)

    const { tokens } = await oauth2Client.getToken({
      code: String(code),
      redirect_uri: redirectUri,
    })
    const ticket = await oauth2Client.verifyIdToken({
      idToken: tokens.id_token,
      audience: GOOGLE_CLIENT_ID,
    })

    const payload = ticket.getPayload()
    if (!payload?.email) {
      return res.redirect(`${targetFrontend}/auth?google=error&reason=no_email`)
    }

    const email = payload.email.toLowerCase()
    const googleId = payload.sub
    const name = payload.name || email.split('@')[0]
    const avatar = payload.picture || ''
    const role = parsedState.role === 'brand' ? 'brand' : 'creator'

    let user
    if (isDbConnected()) {
      user = await User.findOne({ $or: [{ googleId }, { email }] })
      if (user) {
        if (!user.googleId) user.googleId = googleId
        if (avatar) user.avatar = avatar
        if (!user.name && name) user.name = name
        await user.save()
      } else {
        user = await User.create({
          role,
          email,
          name,
          companyName: role === 'brand' ? name : '',
          googleId,
          avatar,
          authProvider: 'google',
        })
      }
    } else {
      user = memoryUsers.find((u) => u.googleId === googleId || u.email === email)
      if (!user) {
        user = {
          id: crypto.randomUUID(),
          role,
          email,
          name,
          companyName: role === 'brand' ? name : '',
          googleId,
          avatar,
          formats: [],
          authProvider: 'google',
          createdAt: new Date().toISOString(),
        }
        memoryUsers.push(user)
      }
    }

    const sessionToken = issueSessionCookie(res, user, true)
    console.log(`\n🔵 Google OAuth login (${user.role}): ${user.email}`)
    res.redirect(`${targetFrontend}/?google=success#token=${encodeURIComponent(sessionToken)}`)
  } catch (err) {
    console.error('Google OAuth callback error:', err)
    res.redirect(`${FRONTEND_URL}/auth?google=error&reason=callback_failed`)
  }
}

app.get('/api/auth/google/callback', handleGoogleCallback)
app.get('/', (req, res, next) => {
  if (req.query.code || req.query.error) {
    return handleGoogleCallback(req, res)
  }
  return next()
})

// ── CONTACT SUBMISSIONS ─────────────────────────────────────────
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, company, role, message, interest, type } = req.body

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' })
    }

    const entryData = {
      type: type === 'creator' ? 'creator' : 'brand',
      name: name.trim(),
      email: email.trim().toLowerCase(),
      company: (company || '').trim(),
      role: (role || '').trim(),
      interest: (interest || '').trim(),
      message: (message || '').trim(),
    }

    if (isDbConnected()) {
      await Submission.create(entryData)
      if (entryData.type === 'brand') {
        await Campaign.create({
          title: `${entryData.company || entryData.name} — ${entryData.interest || 'Multi-Format Sprint'}`,
          companyName: entryData.company || entryData.name,
          brandEmail: entryData.email,
          formats: ['video_clips', 'ugc'],
          brief: entryData.message,
          status: 'pending',
        })
      }
    } else {
      memorySubmissions.push({ id: Date.now(), ...entryData, status: 'pending', createdAt: new Date().toISOString() })
      if (entryData.type === 'brand') {
        memoryCampaigns.push({
          id: String(Date.now() + 1),
          title: `${entryData.company || entryData.name} — ${entryData.interest || 'Multi-Format Sprint'}`,
          companyName: entryData.company || entryData.name,
          brandEmail: entryData.email,
          formats: ['video_clips', 'ugc'],
          cpmRate: 3.5,
          budget: 2500,
          brief: entryData.message,
          status: 'pending',
          createdAt: new Date().toISOString(),
        })
      }
    }

    console.log(`\n📬 New ${entryData.type} submission: ${entryData.email}`)
    res.json({ ok: true, message: "Thanks! We'll be in touch soon." })
  } catch (err) {
    console.error('Contact error:', err)
    res.status(500).json({ error: 'Unable to submit brief right now.' })
  }
})

// ── ADMIN AUTH & MODERATION ─────────────────────────────────────
function safeStringEqual(a, b) {
  const bufA = Buffer.from(String(a))
  const bufB = Buffer.from(String(b))
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

function requireAdmin(req, res, next) {
  try {
    const auth = req.headers.authorization || ''
    const bearer = auth.startsWith('Bearer ') ? auth.slice(7) : ''
    const token = bearer || req.cookies?.cc_admin_token
    if (!token) return res.status(401).json({ error: 'Admin authentication required.' })
    const decoded = jwt.verify(token, JWT_SECRET)
    if (!decoded?.isAdmin) return res.status(403).json({ error: 'Forbidden.' })
    req.admin = { email: decoded.email }
    next()
  } catch {
    res.status(401).json({ error: 'Admin session expired.' })
  }
}

app.post('/api/admin/login', (req, res) => {
  const { email = '', password = '' } = req.body
  const cleanEmail = String(email).trim().toLowerCase()
  const cleanPassword = String(password).trim()

  if (!safeStringEqual(cleanEmail, ADMIN_EMAIL) || !safeStringEqual(cleanPassword, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Invalid admin email or password.' })
  }

  const token = jwt.sign({ isAdmin: true, email: ADMIN_EMAIL }, JWT_SECRET, { expiresIn: '12h' })
  res.cookie('cc_admin_token', token, getCookieOptions(12 * 60 * 60 * 1000))

  console.log(`\n🛡️  Admin signed in: ${ADMIN_EMAIL}`)
  res.json({ ok: true, admin: { email: ADMIN_EMAIL }, token })
})

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ ok: true, admin: req.admin })
})

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('cc_admin_token', getCookieOptions())
  res.json({ ok: true })
})

app.get('/api/admin/overview', requireAdmin, async (req, res) => {
  try {
    const [rawUsers, rawCampaigns, rawSubmissions] = isDbConnected()
      ? await Promise.all([
        User.find().sort({ createdAt: -1 }).lean(),
        Campaign.find().sort({ createdAt: -1 }).lean(),
        Submission.find().sort({ createdAt: -1 }).lean(),
      ])
      : [memoryUsers, memoryCampaigns, memorySubmissions]

    const users = rawUsers.map(sanitizeUser)
    const creators = users.filter((u) => u.role === 'creator')
    const companies = users.filter((u) => u.role === 'brand')
    const campaigns = rawCampaigns.map((c) => ({ ...c, id: String(c._id || c.id) }))
    const submissions = rawSubmissions.map((s) => ({ ...s, id: String(s._id || s.id) }))

    res.json({
      ok: true,
      db: isDbConnected() ? 'mongodb' : 'memory',
      hasMongoUri: Boolean(process.env.MONGODB_URI),
      dbError: isDbConnected() ? '' : lastDbError,
      stats: {
        totalUsers: users.length,
        creatorsCount: creators.length,
        companiesCount: companies.length,
        pendingCampaigns: campaigns.filter((c) => c.status === 'pending').length,
        pendingSubmissions: submissions.filter((s) => (s.status || 'pending') === 'pending').length,
      },
      users,
      creators,
      companies,
      campaigns,
      submissions,
    })
  } catch (err) {
    console.error('Admin overview error:', err)
    res.status(500).json({ error: 'Failed to load admin overview.' })
  }
})

app.patch('/api/admin/campaigns/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { status, reviewNote = '' } = req.body
    if (!['pending', 'approved', 'disapproved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid campaign status.' })
    }

    if (isDbConnected()) {
      const updated = await Campaign.findByIdAndUpdate(
        id,
        { status, reviewNote, reviewedAt: new Date() },
        { new: true }
      ).lean()
      if (!updated) return res.status(404).json({ error: 'Campaign not found.' })
      return res.json({ ok: true, campaign: { ...updated, id: String(updated._id) } })
    }

    const item = memoryCampaigns.find((c) => String(c.id) === String(id))
    if (!item) return res.status(404).json({ error: 'Campaign not found.' })
    item.status = status
    item.reviewNote = reviewNote
    item.reviewedAt = new Date().toISOString()
    res.json({ ok: true, campaign: item })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update campaign status.' })
  }
})

app.delete('/api/admin/campaigns/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    if (isDbConnected()) {
      const deleted = await Campaign.findByIdAndDelete(id).lean()
      if (!deleted) return res.status(404).json({ error: 'Campaign not found.' })
      await ClipSubmission.deleteMany({ campaignId: id })
      return res.json({ ok: true })
    }

    const idx = memoryCampaigns.findIndex((c) => String(c.id) === String(id))
    if (idx === -1) return res.status(404).json({ error: 'Campaign not found.' })
    memoryCampaigns.splice(idx, 1)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete campaign.' })
  }
})

app.delete('/api/admin/submissions/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    if (isDbConnected()) {
      const deleted = await Submission.findByIdAndDelete(id).lean()
      if (!deleted) return res.status(404).json({ error: 'Submission not found.' })
      return res.json({ ok: true })
    }

    const idx = memorySubmissions.findIndex((s) => String(s.id) === String(id))
    if (idx === -1) return res.status(404).json({ error: 'Submission not found.' })
    memorySubmissions.splice(idx, 1)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete submission.' })
  }
})

app.patch('/api/admin/submissions/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body
    if (!['pending', 'approved', 'disapproved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid submission status.' })
    }

    if (isDbConnected()) {
      const updated = await Submission.findByIdAndUpdate(id, { status }, { new: true }).lean()
      if (!updated) return res.status(404).json({ error: 'Submission not found.' })
      return res.json({ ok: true, submission: { ...updated, id: String(updated._id) } })
    }

    const item = memorySubmissions.find((s) => String(s.id) === String(id))
    if (!item) return res.status(404).json({ error: 'Submission not found.' })
    item.status = status
    res.json({ ok: true, submission: item })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update submission.' })
  }
})

app.patch('/api/admin/users/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body
    if (!['active', 'approved', 'suspended'].includes(status)) {
      return res.status(400).json({ error: 'Invalid user status.' })
    }

    if (isDbConnected()) {
      const updated = await User.findByIdAndUpdate(id, { status }, { new: true }).lean()
      if (!updated) return res.status(404).json({ error: 'User not found.' })
      return res.json({ ok: true, user: sanitizeUser(updated) })
    }

    const item = memoryUsers.find((u) => String(u.id) === String(id))
    if (!item) return res.status(404).json({ error: 'User not found.' })
    item.status = status
    res.json({ ok: true, user: sanitizeUser(item) })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user status.' })
  }
})

app.post('/api/admin/seed-demo', requireAdmin, async (req, res) => {
  try {
    const samples = [
      {
        title: 'Launch Week Podcast Clipping Sprint',
        companyName: 'Linearity Cloud',
        brandEmail: 'growth@linearity.io',
        formats: ['video_clips', 'x'],
        cpmRate: 3.5,
        budget: 4500,
        brief: 'Cut 30–50s high-retention vertical clips from our founder keynote + launch breakdown threads on X.',
        sourceVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        status: 'pending',
      },
      {
        title: 'B2B Operator Case Study Wave',
        companyName: 'MetricFlow',
        brandEmail: 'team@metricflow.co',
        formats: ['linkedin', 'ugc'],
        cpmRate: 5.0,
        budget: 6000,
        brief: 'Native LinkedIn carousel teardowns and short product walkthroughs for rev-ops teams.',
        sourceVideoUrl: 'https://drive.google.com/drive/folders/sample-assets',
        status: 'pending',
      },
      {
        title: 'Creator Studio Hardware UGC Push',
        companyName: 'Kinetix Audio',
        brandEmail: 'collabs@kinetix.audio',
        formats: ['ugc', 'video_clips'],
        cpmRate: 4.2,
        budget: 3200,
        brief: 'Desk setup integrations and studio mic A/B reels across TikTok & Instagram.',
        sourceVideoUrl: 'https://www.youtube.com/watch?v=kinetix-demo-footage',
        status: 'approved',
      },
    ]

    if (isDbConnected()) {
      await Campaign.insertMany(samples)
    } else {
      samples.forEach((s, idx) =>
        memoryCampaigns.push({ id: String(Date.now() + idx), ...s, createdAt: new Date().toISOString() })
      )
    }

    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to seed demo campaigns.' })
  }
})

// ── WORKSPACE CAMPAIGNS & CLIPS (CREATORS & BRANDS) ─────────────
app.get('/api/campaigns', requireUser, async (req, res) => {
  try {
    const userEmail = req.user.email.toLowerCase()
    const userId = String(req.user._id || req.user.id)

    if (req.user.role === 'brand') {
      const campaigns = isDbConnected()
        ? await Campaign.find({ brandEmail: userEmail }).sort({ createdAt: -1 }).lean()
        : memoryCampaigns.filter((c) => c.brandEmail === userEmail)

      const campaignIds = campaigns.map((c) => String(c._id || c.id))
      const clips = isDbConnected()
        ? await ClipSubmission.find({ campaignId: { $in: campaignIds } }).sort({ createdAt: -1 }).lean()
        : memoryClipSubmissions.filter((cl) => campaignIds.includes(String(cl.campaignId)))

      return res.json({
        ok: true,
        campaigns: campaigns.map((c) => ({ ...c, id: String(c._id || c.id) })),
        clips: clips.map((cl) => ({ ...cl, id: String(cl._id || cl.id), campaignId: String(cl.campaignId) })),
      })
    }

    // Creator / Clipper view: only approved campaigns + creator's own submissions
    const campaigns = isDbConnected()
      ? await Campaign.find({ status: 'approved' }).sort({ createdAt: -1 }).lean()
      : memoryCampaigns.filter((c) => c.status === 'approved')

    const clips = isDbConnected()
      ? await ClipSubmission.find({ creatorId: userId }).sort({ createdAt: -1 }).lean()
      : memoryClipSubmissions.filter((cl) => cl.creatorId === userId)

    return res.json({
      ok: true,
      campaigns: campaigns.map((c) => ({ ...c, id: String(c._id || c.id) })),
      clips: clips.map((cl) => ({ ...cl, id: String(cl._id || cl.id), campaignId: String(cl.campaignId) })),
    })
  } catch (err) {
    console.error('Get campaigns error:', err)
    res.status(500).json({ error: 'Failed to load campaigns.' })
  }
})

app.post('/api/campaigns', requireUser, async (req, res) => {
  try {
    if (req.user.role !== 'brand') {
      return res.status(403).json({ error: 'Switch to a Brand/Company account to launch campaigns.' })
    }

    const { title, companyName, formats, cpmRate, budget, brief, sourceVideoUrl } = req.body
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Campaign title is required.' })
    }

    const cleanCompany = (companyName || req.user.companyName || req.user.name || 'Brand').trim()
    const cleanFormats = Array.isArray(formats) && formats.length > 0 ? formats : ['video_clips']
    const payload = {
      title: title.trim(),
      companyName: cleanCompany,
      brandEmail: req.user.email.toLowerCase(),
      formats: cleanFormats,
      cpmRate: Number(cpmRate) || 3.5,
      budget: Number(budget) || 2500,
      brief: (brief || '').trim(),
      sourceVideoUrl: (sourceVideoUrl || '').trim(),
      status: 'pending',
    }

    let created
    if (isDbConnected()) {
      created = await Campaign.create(payload)
    } else {
      created = { id: String(Date.now()), ...payload, createdAt: new Date().toISOString() }
      memoryCampaigns.unshift(created)
    }

    console.log(`\n🚀 New campaign launched by ${cleanCompany}: ${payload.title} (pending admin review)`)
    res.status(201).json({
      ok: true,
      campaign: { ...created.toObject?.() ?? created, id: String(created._id || created.id) },
    })
  } catch (err) {
    console.error('Create campaign error:', err)
    res.status(500).json({ error: 'Failed to launch campaign.' })
  }
})

app.delete('/api/campaigns/:id', requireUser, async (req, res) => {
  try {
    const { id } = req.params
    if (req.user.role !== 'brand') {
      return res.status(403).json({ error: 'Only companies can delete their campaigns.' })
    }

    if (isDbConnected()) {
      const campaign = await Campaign.findById(id)
      if (!campaign) return res.status(404).json({ error: 'Campaign not found.' })
      if (campaign.brandEmail !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: 'Unauthorized.' })
      }
      await Campaign.findByIdAndDelete(id)
      await ClipSubmission.deleteMany({ campaignId: id })
      return res.json({ ok: true })
    }

    const idx = memoryCampaigns.findIndex(
      (c) => String(c.id) === String(id) && c.brandEmail === req.user.email.toLowerCase()
    )
    if (idx === -1) return res.status(404).json({ error: 'Campaign not found.' })
    memoryCampaigns.splice(idx, 1)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete campaign.' })
  }
})

app.post('/api/clips', requireUser, async (req, res) => {
  try {
    if (req.user.role !== 'creator') {
      return res.status(403).json({ error: 'Switch to a Creator account to submit clips.' })
    }

    const { campaignId, format = 'video_clips', postUrl, notes = '' } = req.body
    if (!campaignId || !postUrl || !postUrl.trim()) {
      return res.status(400).json({ error: 'Campaign and post URL are required.' })
    }

    const campaign = isDbConnected()
      ? await Campaign.findById(campaignId).lean()
      : memoryCampaigns.find((c) => String(c.id) === String(campaignId))

    if (!campaign || campaign.status !== 'approved') {
      return res.status(404).json({ error: 'Approved campaign not found.' })
    }

    const clipData = {
      campaignId: campaign._id || campaign.id,
      campaignTitle: campaign.title,
      companyName: campaign.companyName,
      creatorId: String(req.user._id || req.user.id),
      creatorEmail: req.user.email.toLowerCase(),
      creatorName: req.user.name || req.user.email.split('@')[0],
      format,
      postUrl: postUrl.trim(),
      notes: notes.trim(),
      cpmRate: Number(campaign.cpmRate) || 3.5,
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      estimatedPayout: 0,
      status: 'submitted',
    }

    let created
    if (isDbConnected()) {
      created = await ClipSubmission.create(clipData)
    } else {
      created = { id: String(Date.now()), ...clipData, createdAt: new Date().toISOString() }
      memoryClipSubmissions.unshift(created)
    }

    res.status(201).json({
      ok: true,
      clip: { ...created.toObject?.() ?? created, id: String(created._id || created.id), campaignId: String(campaignId) },
    })
  } catch (err) {
    console.error('Submit clip error:', err)
    res.status(500).json({ error: 'Failed to submit clip.' })
  }
})

app.patch('/api/clips/:id', requireUser, async (req, res) => {
  try {
    if (req.user.role !== 'brand') {
      return res.status(403).json({ error: 'Only companies can review clip submissions.' })
    }
    const { status, views, likes, comments, shares } = req.body
    if (status && !['submitted', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' })
    }

    const applyUpdates = (clip, campaignCpm) => {
      if (status) {
        clip.status = status
        if (status === 'approved' && !clip.approvedAt) {
          clip.approvedAt = new Date()
        }
      }
      if (views !== undefined) clip.views = Math.max(0, Number(views) || 0)
      if (likes !== undefined) clip.likes = Math.max(0, Number(likes) || 0)
      if (comments !== undefined) clip.comments = Math.max(0, Number(comments) || 0)
      if (shares !== undefined) clip.shares = Math.max(0, Number(shares) || 0)
      const rate = Number(clip.cpmRate || campaignCpm || 3.5)
      clip.cpmRate = rate
      clip.estimatedPayout = Number(((Number(clip.views || 0) / 1000) * rate).toFixed(2))
    }

    if (isDbConnected()) {
      const clip = await ClipSubmission.findById(req.params.id)
      if (!clip) return res.status(404).json({ error: 'Submission not found.' })
      const campaign = await Campaign.findById(clip.campaignId).lean()
      if (!campaign || campaign.brandEmail !== req.user.email.toLowerCase()) {
        return res.status(403).json({ error: 'Unauthorized.' })
      }
      applyUpdates(clip, campaign.cpmRate)
      await clip.save()
      return res.json({
        ok: true,
        clip: { ...clip.toObject(), id: String(clip._id), campaignId: String(clip.campaignId) },
      })
    }

    const clip = memoryClipSubmissions.find((c) => String(c.id) === String(req.params.id))
    if (!clip) return res.status(404).json({ error: 'Submission not found.' })
    applyUpdates(clip, 3.5)
    res.json({ ok: true, clip })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update clip status.' })
  }
})

app.delete('/api/clips/:id', requireUser, async (req, res) => {
  try {
    if (isDbConnected()) {
      const clip = await ClipSubmission.findById(req.params.id)
      if (!clip) return res.status(404).json({ error: 'Submission not found.' })
      const campaign = await Campaign.findById(clip.campaignId).lean()
      const isOwningBrand =
        req.user.role === 'brand' && campaign?.brandEmail === req.user.email.toLowerCase()
      const isOwningCreator =
        req.user.role === 'creator' && clip.creatorId === String(req.user._id || req.user.id)
      if (!isOwningBrand && !isOwningCreator) {
        return res.status(403).json({ error: 'Unauthorized.' })
      }
      await ClipSubmission.findByIdAndDelete(req.params.id)
      return res.json({ ok: true })
    }

    const idx = memoryClipSubmissions.findIndex((c) => String(c.id) === String(req.params.id))
    if (idx === -1) return res.status(404).json({ error: 'Submission not found.' })
    memoryClipSubmissions.splice(idx, 1)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete submission.' })
  }
})

app.get('/api/submissions', async (req, res) => {
  try {
    const data = isDbConnected()
      ? await Submission.find().sort({ createdAt: -1 }).lean()
      : memorySubmissions
    res.json({ count: data.length, data })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch submissions.' })
  }
})

app.get('/api/health', (req, res) =>
  res.json({
    status: 'ok',
    db: isDbConnected() ? 'mongodb' : 'memory',
    hasMongoUri: Boolean(process.env.MONGODB_URI),
    dbError: isDbConnected() ? '' : lastDbError,
    googleOAuth: isGoogleConfigured,
    uptime: process.uptime(),
  })
)

app.get('/', (req, res) => {
  res.json({
    ok: true,
    service: 'CreatorsCrew API',
    health: '/api/health',
  })
})

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 CreatorsCrew backend running on ${BACKEND_URL}`)
  })
}

export default app
