import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../prisma.js'
import {
  authRequired,
  requireRoles,
  serializeProduct,
  serializeSeller,
  serializeUser,
  parseJson,
  generateSku
} from '../middleware.js'
import { ORDER_STATUSES, PAYMENT_STATUSES, cancelOrder } from './orders.js'

const router = Router()

router.use(authRequired, requireRoles('admin', 'manager'))

const nonEmptyStr = z.string().min(1).max(300)

const productCreateSchema = z.object({
  name: z.string().min(2).max(300),
  sku: z.string().max(40).optional(),
  brand: z.string().max(64).optional(),
  brandId: z.string().max(64).optional(),
  category: z.string().min(1).max(64).optional(),
  categoryId: z.string().min(1).max(64).optional(),
  sellerId: z.string().min(1).max(64),
  price: z.number().positive().max(10_000_000),
  originalPrice: z.number().positive().max(10_000_000).nullable().optional(),
  rating: z.number().min(0).max(5).optional(),
  reviews: z.number().int().min(0).optional(),
  image: z.string().max(200_000).optional(),
  images: z.array(z.string().max(200_000)).max(20).optional(),
  badges: z.array(z.string().max(60)).max(10).optional(),
  stock: z.number().int().min(0).max(1_000_000).optional(),
  colors: z.union([z.array(z.string().max(60)), z.object({}).passthrough()]).optional(),
  colorsMeta: z.object({}).passthrough().optional(),
  colorVariants: z.array(z.object({}).passthrough()).max(50).optional(),
  sizes: z.array(z.string().max(30)).max(50).optional(),
  fabric: z.string().max(200).optional(),
  measurements: z.object({}).passthrough().optional(),
  attributes: z.object({}).passthrough().optional(),
  videos: z.array(z.string().max(500)).max(10).optional(),
  subcategory: z.string().max(120).optional(),
  description: z.string().max(20_000).optional(),
  specs: z.array(z.string().max(300)).max(50).optional(),
  active: z.boolean().optional(),
  flashPercent: z.number().int().min(1).max(99).nullable().optional()
})

const productPatchSchema = productCreateSchema.partial()

const sellerPatchSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  status: z.enum(['pending', 'approved', 'suspended', 'rejected']).optional(),
  commissionRate: z.number().min(0).max(100).optional(),
  country: z.string().max(100).optional()
}).strict()

const orderPatchSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  notes: z.string().max(2000).optional()
}).strict()

function badRequest(res, parsed) {
  return res.status(400).json({ error: parsed.error.flatten() })
}

router.get('/overview', async (_req, res) => {
  const [productCount, orderCount, sellerCount, userCount, orders] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.order.count(),
    prisma.seller.count(),
    prisma.user.count({ where: { role: 'customer' } }),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 8, include: { items: true } })
  ])
  const revenue = await prisma.order.aggregate({
    _sum: { total: true },
    where: { paymentStatus: { in: ['paid', 'cod'] } }
  })
  const pendingSellers = await prisma.seller.count({ where: { status: 'pending' } })

  res.json({
    stats: {
      products: productCount,
      orders: orderCount,
      sellers: sellerCount,
      customers: userCount,
      revenue: revenue._sum.total || 0,
      pendingSellers
    },
    recentOrders: orders.map((o) => ({
      id: o.id,
      email: o.email,
      total: o.total,
      status: o.status,
      paymentStatus: o.paymentStatus,
      date: o.createdAt.toISOString()
    }))
  })
})

router.get('/products', async (_req, res) => {
  const products = await prisma.product.findMany({
    include: { seller: true },
    orderBy: { updatedAt: 'desc' },
    take: 1000
  })
  res.json({ products: products.map(serializeProduct) })
})

function packColorsMeta(d) {
  if (d.colorsMeta && typeof d.colorsMeta === 'object') return JSON.stringify(d.colorsMeta)
  if (d.colors && !Array.isArray(d.colors) && typeof d.colors === 'object') return JSON.stringify(d.colors)
  const swatches = Array.isArray(d.colors) ? d.colors : []
  if (d.sizes || d.fabric || d.measurements || d.subcategory || d.colorVariants || d.videos || d.attributes) {
    return JSON.stringify({
      swatches,
      variants: d.colorVariants || [],
      sizes: d.sizes || [],
      fabric: d.fabric || '',
      measurements: d.measurements || {},
      attributes: d.attributes || {},
      videos: d.videos || [],
      subcategory: d.subcategory || ''
    })
  }
  return JSON.stringify(swatches)
}

async function mergeVideos(productId, videos) {
  const existing = await prisma.product.findUnique({ where: { id: productId }, select: { colors: true } })
  const raw = parseJson(existing?.colors, [])
  const meta = Array.isArray(raw) ? { swatches: raw } : raw || {}
  return JSON.stringify({ ...meta, videos: Array.isArray(videos) ? videos : [] })
}

// PATCH: merge meta fields with the stored blob so partial updates keep siblings.
async function mergeMeta(productId, d) {
  if (d.colorsMeta && typeof d.colorsMeta === 'object') return JSON.stringify(d.colorsMeta)
  const existing = await prisma.product.findUnique({ where: { id: productId }, select: { colors: true } })
  const raw = parseJson(existing?.colors, [])
  const base = Array.isArray(raw) ? { swatches: raw } : { ...raw }
  if (d.colors != null) {
    base.swatches = Array.isArray(d.colors) ? d.colors : d.colors.swatches ?? base.swatches
  }
  if (d.colorVariants != null) base.variants = d.colorVariants
  if (d.sizes != null) base.sizes = d.sizes
  if (d.fabric != null) base.fabric = d.fabric
  if (d.measurements != null) base.measurements = d.measurements
  if (d.attributes != null) base.attributes = d.attributes
  if (d.videos != null) base.videos = d.videos
  if (d.subcategory != null) base.subcategory = d.subcategory
  return JSON.stringify(base)
}

router.post('/products', async (req, res) => {
  const parsed = productCreateSchema.safeParse(req.body)
  if (!parsed.success) return badRequest(res, parsed)
  const d = parsed.data
  const images = Array.isArray(d.images) && d.images.length ? d.images : [d.image].filter(Boolean)
  const product = await prisma.product.create({
    data: {
      sku: d.sku || generateSku(d.category || d.categoryId),
      name: d.name,
      brandId: d.brand || d.brandId || '',
      categoryId: d.category || d.categoryId || '',
      sellerId: d.sellerId,
      price: Number(d.price),
      originalPrice: d.originalPrice != null ? Number(d.originalPrice) : null,
      rating: d.rating != null ? Number(d.rating) : 0,
      reviewsCount: d.reviews != null ? Number(d.reviews) : 0,
      image: d.image || images[0] || '',
      images: JSON.stringify(images),
      badges: JSON.stringify(d.badges || []),
      stock: Number(d.stock || 0),
      colors: packColorsMeta(d),
      description: d.description || '',
      specs: JSON.stringify(d.specs || []),
      active: d.active !== false,
      flashPercent: d.flashPercent != null && d.flashPercent !== '' ? Number(d.flashPercent) : null
    },
    include: { seller: true }
  })
  res.status(201).json({ product: serializeProduct(product) })
})

router.patch('/products/:id', async (req, res) => {
  const parsed = productPatchSchema.safeParse(req.body)
  if (!parsed.success) return badRequest(res, parsed)
  const d = parsed.data
  const existing = await prisma.product.findUnique({ where: { id: req.params.id } })
  const catId = d.category || d.categoryId || existing?.categoryId || ''
  const data = {
    ...(d.name != null ? { name: d.name } : {}),
    ...(d.sku != null ? { sku: d.sku || generateSku(catId) } : {}),
    ...(d.price != null ? { price: Number(d.price) } : {}),
    ...(d.originalPrice != null ? { originalPrice: Number(d.originalPrice) || null } : {}),
    ...(d.stock != null ? { stock: Number(d.stock) } : {}),
    ...(d.active != null ? { active: Boolean(d.active) } : {}),
    ...(d.sellerId ? { sellerId: d.sellerId } : {}),
    ...(d.brand || d.brandId ? { brandId: d.brand || d.brandId } : {}),
    ...(d.category || d.categoryId ? { categoryId: d.category || d.categoryId } : {}),
    ...(d.image != null ? { image: d.image } : {}),
    ...(d.images ? { images: JSON.stringify(d.images) } : {}),
    ...(d.badges ? { badges: JSON.stringify(d.badges) } : {}),
    ...(d.description != null ? { description: d.description } : {}),
    ...(d.specs ? { specs: JSON.stringify(d.specs) } : {}),
    ...(d.rating != null ? { rating: Number(d.rating) } : {}),
    ...(d.reviews != null ? { reviewsCount: Number(d.reviews) } : {}),
    ...(d.flashPercent !== undefined
      ? { flashPercent: d.flashPercent != null && d.flashPercent !== '' ? Number(d.flashPercent) : null }
      : {}),
    ...(d.colors != null || d.colorsMeta != null || d.sizes != null || d.fabric != null || d.measurements != null || d.subcategory != null || d.attributes != null
      ? { colors: await mergeMeta(req.params.id, d) }
      : d.videos != null
        ? { colors: await mergeVideos(req.params.id, d.videos) }
        : {})
  }
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data,
    include: { seller: true }
  })
  res.json({ product: serializeProduct(product) })
})

router.delete('/products/:id', async (req, res) => {
  await prisma.product.update({ where: { id: req.params.id }, data: { active: false } })
  res.json({ ok: true })
})

router.get('/sellers', async (_req, res) => {
  const sellers = await prisma.seller.findMany({ orderBy: { createdAt: 'desc' } })
  res.json({ sellers: sellers.map(serializeSeller) })
})

router.patch('/sellers/:id', async (req, res) => {
  const parsed = sellerPatchSchema.safeParse(req.body)
  if (!parsed.success) return badRequest(res, parsed)
  const d = parsed.data
  const seller = await prisma.seller.update({
    where: { id: req.params.id },
    data: {
      ...(d.name != null ? { name: d.name } : {}),
      ...(d.status != null ? { status: d.status } : {}),
      ...(d.commissionRate != null ? { commissionRate: Number(d.commissionRate) } : {}),
      ...(d.country != null ? { country: d.country } : {})
    }
  })

  if (d.status === 'approved' && seller.userId) {
    await prisma.user.update({ where: { id: seller.userId }, data: { role: 'seller' } })
  }

  res.json({ seller: serializeSeller(seller) })
})

router.get('/orders', async (_req, res) => {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: 'desc' },
    take: 1000
  })
  res.json({
    orders: orders.map((o) => ({
      id: o.id,
      email: o.email,
      status: o.status,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      total: o.total,
      subtotal: o.subtotal,
      date: o.createdAt.toISOString(),
      items: o.items
    }))
  })
})

router.patch('/orders/:id', async (req, res) => {
  const parsed = orderPatchSchema.safeParse(req.body)
  if (!parsed.success) return badRequest(res, parsed)
  const { status, paymentStatus, notes } = parsed.data

  try {
    // Cancelling reverses stock/coupon/earnings atomically — route through cancelOrder.
    if (status === 'cancelled') {
      const existing = await prisma.order.findUnique({ where: { id: req.params.id } })
      if (!existing) return res.status(404).json({ error: 'Order not found' })
      if (existing.status !== 'cancelled') {
        const cancelled = await cancelOrder(req.params.id)
        return res.json({ order: cancelled })
      }
      return res.json({ order: existing })
    }

    const existing = await prisma.order.findUnique({ where: { id: req.params.id } })
    if (!existing) return res.status(404).json({ error: 'Order not found' })
    if (existing.status === 'cancelled') {
      return res.status(400).json({ error: 'A cancelled order cannot be changed' })
    }
    if (status === 'awaiting_payment' && existing.status !== 'awaiting_payment') {
      return res.status(400).json({ error: 'Cannot move an order back to awaiting payment' })
    }

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        ...(status ? { status } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(notes != null ? { notes } : {})
      },
      include: { items: true }
    })
    res.json({ order })
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Update failed' })
  }
})

router.get('/users', async (_req, res) => {
  const users = await prisma.user.findMany({
    include: { seller: true, orders: true },
    orderBy: { createdAt: 'desc' }
  })
  res.json({
    users: users.map((u) => ({
      ...serializeUser(u),
      orders: u.orders.length,
      spent: u.orders
        .filter((o) => o.status !== 'cancelled' && ['paid', 'cod'].includes(o.paymentStatus))
        .reduce((s, o) => s + o.total, 0),
      joined: u.createdAt.toISOString().slice(0, 10),
      status: 'active'
    }))
  })
})

router.get('/settings', async (_req, res) => {
  const rows = await prisma.siteSetting.findMany()
  const settings = {}
  for (const row of rows) settings[row.key] = parseJson(row.value, row.value)
  res.json({ settings })
})

const couponSchema = z.object({
  code: z.string().min(2).max(40),
  type: z.enum(['percent', 'fixed']).default('percent'),
  value: z.number().positive().max(1_000_000),
  status: z.enum(['active', 'inactive']).default('active'),
  limit: z.number().int().min(0).max(1_000_000).default(100),
  minOrder: z.number().min(0).max(10_000_000).default(0),
  expiresAt: z.string().datetime({ offset: true }).nullable().optional(),
  perUserLimit: z.number().int().min(0).max(1000).default(0)
})

const serializeCoupon = (c) => ({
  ...c,
  discount: c.value,
  expires: c.expiresAt ? c.expiresAt.toISOString().slice(0, 10) : ''
})

router.get('/coupons', async (_req, res) => {
  const coupons = await prisma.coupon.findMany({ orderBy: { code: 'asc' } })
  res.json({ coupons: coupons.map(serializeCoupon) })
})

router.post('/coupons', async (req, res) => {
  const parsed = couponSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const d = parsed.data
  const exists = await prisma.coupon.findUnique({ where: { code: d.code.toUpperCase() } })
  if (exists) return res.status(409).json({ error: 'Coupon code already exists' })
  const coupon = await prisma.coupon.create({
    data: {
      code: d.code.toUpperCase(),
      type: d.type,
      value: d.value,
      status: d.status,
      limit: d.limit,
      minOrder: d.minOrder,
      expiresAt: d.expiresAt ? new Date(d.expiresAt) : null,
      perUserLimit: d.perUserLimit
    }
  })
  res.status(201).json({ coupon: serializeCoupon(coupon) })
})

router.patch('/coupons/:id', async (req, res) => {
  const parsed = couponSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const d = parsed.data
  try {
    const coupon = await prisma.coupon.update({
      where: { id: req.params.id },
      data: {
        ...(d.code ? { code: d.code.toUpperCase() } : {}),
        ...(d.type ? { type: d.type } : {}),
        ...(d.value != null ? { value: d.value } : {}),
        ...(d.status ? { status: d.status } : {}),
        ...(d.limit != null ? { limit: d.limit } : {}),
        ...(d.minOrder != null ? { minOrder: d.minOrder } : {}),
        ...(d.expiresAt !== undefined ? { expiresAt: d.expiresAt ? new Date(d.expiresAt) : null } : {}),
        ...(d.perUserLimit != null ? { perUserLimit: d.perUserLimit } : {})
      }
    })
    res.json({ coupon: serializeCoupon(coupon) })
  } catch {
    res.status(404).json({ error: 'Coupon not found' })
  }
})

router.delete('/coupons/:id', async (req, res) => {
  try {
    await prisma.coupon.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch {
    res.status(404).json({ error: 'Coupon not found' })
  }
})

// Publish storefront content (siteData minus API-owned collections).
router.patch('/site-content', async (req, res) => {
  const content = req.body?.content
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    return res.status(400).json({ error: 'content must be an object' })
  }
  if (JSON.stringify(content).length > 2_000_000) {
    return res.status(400).json({ error: 'content too large' })
  }
  await prisma.siteSetting.upsert({
    where: { key: 'siteContent' },
    create: { key: 'siteContent', value: JSON.stringify(content) },
    update: { value: JSON.stringify(content) }
  })
  res.json({ ok: true })
})

router.patch('/settings', async (req, res) => {
  const entries = Object.entries(req.body || {})
  if (!entries.length) return res.status(400).json({ error: 'No settings provided' })
  for (const [key, value] of entries) {
    if (typeof key !== 'string' || key.length > 64 || !/^[\w.-]+$/.test(key)) {
      return res.status(400).json({ error: `Invalid setting key: ${key}` })
    }
    await prisma.siteSetting.upsert({
      where: { key },
      create: { key, value: JSON.stringify(value) },
      update: { value: JSON.stringify(value) }
    })
  }
  res.json({ ok: true })
})

// Dispatch notes (صادر المخزون) — persisted so every admin sees them
const dispatchSchema = z.object({
  orderId: z.string(),
  customer: z.string(),
  items: z.string(),
  pieces: z.number().int().min(0),
  total: z.number()
}).strict()

router.get('/dispatches', async (_req, res) => {
  const dispatches = await prisma.dispatch.findMany({ orderBy: { date: 'desc' } })
  res.json({ dispatches })
})

router.post('/dispatches', async (req, res) => {
  const parsed = dispatchSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const d = parsed.data
  const dispatch = await prisma.dispatch.create({
    data: {
      orderId: d.orderId,
      customer: d.customer,
      items: d.items,
      pieces: d.pieces,
      total: d.total
    }
  })
  res.status(201).json({ dispatch })
})

router.delete('/dispatches/:id', async (req, res) => {
  try {
    await prisma.dispatch.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch {
    res.status(404).json({ error: 'Dispatch not found' })
  }
})

export default router
