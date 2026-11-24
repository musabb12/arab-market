import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import path from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import catalogRoutes from './routes/catalog.js'
import sellerRoutes from './routes/sellers.js'
import orderRoutes, { startOrderSweeper } from './routes/orders.js'
import adminRoutes from './routes/admin.js'
import uploadRoutes, { uploadsDir } from './routes/upload.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = Number(process.env.PORT || 4010)
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'
const IS_PROD = process.env.NODE_ENV === 'production'

// ---- Production safety gate: never boot with default secrets ----
if (IS_PROD) {
  const weak = !process.env.JWT_SECRET || process.env.JWT_SECRET === 'lumina-dev-secret'
  if (weak) {
    console.error('FATAL: JWT_SECRET must be set to a strong value in production.')
    process.exit(1)
  }
}

// Behind a proxy/load balancer in production (needed for correct client IPs).
app.set('trust proxy', process.env.TRUST_PROXY === 'false' ? false : 1)
app.disable('x-powered-by')

// ---- Security headers (uploads stay cross-origin-loadable for the SPA) ----
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: IS_PROD ? undefined : false
  })
)
app.use(compression())

// ---- CORS ----
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)
app.use(
  cors({
    origin: [
      CLIENT_URL,
      ...allowedOrigins,
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174'
    ],
    credentials: true
  })
)

// ---- Rate limiting ----
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts, please try again later' }
})
// Credential endpoints get a much stricter cap — brute-force surface.
const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts, please try again later' }
})
const checkoutLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many checkout attempts, please try again later' }
})
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many uploads, please try again later' }
})

// ---- Body parsing ----
// Stripe webhook needs the raw body for signature verification — mount before JSON.
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }))
// Upload route accepts base64 videos — needs a larger body limit than the rest of the API.
app.use('/api/upload', express.json({ limit: '90mb' }))
app.use(express.json({ limit: '12mb' }))

// ---- Static uploads: no sniffing, no execution, cacheable ----
app.use(
  '/uploads',
  express.static(uploadsDir, {
    fallthrough: true,
    maxAge: '7d',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Content-Disposition', 'inline')
    }
  })
)

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ciar-api' })
})

app.use('/api/upload', uploadLimiter, uploadRoutes)
app.use('/api/auth/login', credentialLimiter)
app.use('/api/auth/forgot-password', credentialLimiter)
app.use('/api/auth/reset-password', credentialLimiter)
app.use('/api/auth', authLimiter, authRoutes)
app.use('/api', catalogRoutes)
app.use('/api/seller', sellerRoutes)
app.use('/api/checkout', checkoutLimiter)
app.use('/api', orderRoutes)
app.use('/api/admin', adminRoutes)

const distPath = path.join(__dirname, '../../dist')
app.use(express.static(distPath))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next()
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) res.status(404).json({ error: 'Not found. Run frontend build for production.' })
  })
})

app.use((_req, res) => res.status(404).json({ error: 'Not found' }))

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' })
})

const sweeper = startOrderSweeper()

const server = app.listen(PORT, () => {
  console.log(`Ciar API listening on http://localhost:${PORT}`)
})

function shutdown(signal) {
  console.log(`${signal} received — shutting down`)
  clearInterval(sweeper)
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 5000).unref()
}
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
