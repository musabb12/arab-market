import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { createHash, randomBytes } from 'crypto'
import { prisma } from '../prisma.js'
import { signToken, serializeUser, authRequired, loadUser } from '../middleware.js'

const router = Router()

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional()
})

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const email = parsed.data.email.toLowerCase().trim()
  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) return res.status(409).json({ error: 'Email already registered' })

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name.trim(),
      email,
      phone: parsed.data.phone || null,
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
      role: 'customer'
    },
    include: { seller: true }
  })

  const token = signToken(user)
  res.status(201).json({ token, user: serializeUser(user) })
})

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim()
  const password = String(req.body.password || '')
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  const user = await prisma.user.findUnique({ where: { email }, include: { seller: true } })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' })

  res.json({ token: signToken(user), user: serializeUser(user) })
})

router.get('/me', authRequired, loadUser, async (req, res) => {
  if (!req.dbUser) return res.status(404).json({ error: 'User not found' })
  res.json({ user: serializeUser(req.dbUser) })
})

router.patch('/me', authRequired, loadUser, async (req, res) => {
  if (!req.dbUser) return res.status(404).json({ error: 'User not found' })
  const name = req.body.name ? String(req.body.name).trim() : undefined
  const phone = req.body.phone !== undefined ? String(req.body.phone) : undefined
  const user = await prisma.user.update({
    where: { id: req.dbUser.id },
    data: {
      ...(name ? { name } : {}),
      ...(phone !== undefined ? { phone } : {})
    },
    include: { seller: true }
  })
  res.json({ user: serializeUser(user) })
})

const RESET_TTL_MS = 60 * 60 * 1000

router.post('/forgot-password', async (req, res) => {
  const generic = {
    ok: true,
    message: 'If an account exists for that email, reset instructions will be sent.'
  }
  const email = String(req.body.email || '').toLowerCase().trim()
  if (!email) return res.json(generic)

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.json(generic)

  // Invalidate previous tokens, then issue a single-use hashed token.
  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() }
  })
  const token = randomBytes(32).toString('hex')
  const tokenHash = createHash('sha256').update(token).digest('hex')
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + RESET_TTL_MS) }
  })

  // No mailer is configured — expose the link in non-production only.
  const out = { ...generic }
  if (process.env.NODE_ENV !== 'production') {
    out.devResetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`
  }
  res.json(out)
})

router.post('/reset-password', async (req, res) => {
  const token = String(req.body.token || '')
  const password = String(req.body.password || '')
  if (!token || password.length < 6) {
    return res.status(400).json({ error: 'Reset link is invalid or expired' })
  }
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } })
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return res.status(400).json({ error: 'Reset link is invalid or expired' })
  }
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash: await bcrypt.hash(password, 10) }
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() }
    })
  ])
  res.json({ ok: true })
})

export default router
