import { Router } from 'express'
import { z } from 'zod'
import Stripe from 'stripe'
import { prisma } from '../prisma.js'
import { authRequired, optionalAuth, loadUser, parseJson } from '../middleware.js'

const router = Router()

export const ORDER_STATUSES = ['awaiting_payment', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
export const PAYMENT_STATUSES = ['pending', 'paid', 'cod', 'refunded', 'failed']
const CANCELLABLE = ['awaiting_payment', 'confirmed', 'processing']
const PAYMENT_ABANDON_MS = 30 * 60 * 1000

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

async function getSettings() {
  const rows = await prisma.siteSetting.findMany()
  const settings = {}
  for (const row of rows) settings[row.key] = parseJson(row.value, row.value)
  return settings
}

const checkoutSchema = z.object({
  email: z.string().email(),
  paymentMethod: z.enum(['cod', 'card']),
  deliveryMethod: z.enum(['standard', 'express']).default('standard'),
  currency: z.string().regex(/^[A-Za-z]{3}$/).default('USD'),
  couponCode: z.string().max(64).optional(),
  address: z.object({
    firstName: z.string().min(1).max(80),
    lastName: z.string().min(1).max(80),
    line1: z.string().min(3).max(200),
    city: z.string().min(1).max(100),
    state: z.string().max(100).optional(),
    zip: z.string().min(1).max(20),
    country: z.string().min(1).max(100),
    phone: z.string().max(30).optional()
  }),
  items: z
    .array(
      z.object({
        productId: z.string().max(64),
        qty: z.number().int().positive().max(99),
        color: z.string().max(80).optional(),
        size: z.string().max(40).optional()
      })
    )
    .min(1)
    .max(50)
})

async function priceCart(items, deliveryMethod, couponCode, email) {
  const settings = await getSettings()
  const productIds = items.map((i) => i.productId)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, active: true }
  })
  const byId = Object.fromEntries(products.map((p) => [p.id, p]))

  const lineItems = []
  let subtotal = 0
  for (const item of items) {
    const product = byId[item.productId]
    if (!product) throw Object.assign(new Error(`Product ${item.productId} not found`), { status: 400 })
    if (product.stock < item.qty) {
      throw Object.assign(new Error(`Insufficient stock for ${product.name}`), { status: 400 })
    }
    subtotal += product.price * item.qty
    lineItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty: item.qty,
      image: product.image,
      color: item.color || '',
      size: item.size || '',
      sellerId: product.sellerId
    })
  }

  let shippingFee = deliveryMethod === 'express' ? Number(settings.expressFee ?? 19.95) : 0
  const threshold = Number(settings.freeShippingThreshold ?? 99)
  if (deliveryMethod === 'standard' && subtotal < threshold) {
    shippingFee = Number(settings.shippingFee ?? 9.95)
  }
  if (deliveryMethod === 'standard' && subtotal >= threshold) shippingFee = 0

  let discount = 0
  let coupon = null
  if (couponCode) {
    coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase() } })
    if (!coupon || coupon.status !== 'active' || coupon.used >= coupon.limit) {
      throw Object.assign(new Error('Invalid coupon'), { status: 400 })
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      throw Object.assign(new Error('Coupon expired'), { status: 400 })
    }
    if (coupon.perUserLimit > 0 && email) {
      const usedByCustomer = await prisma.order.count({
        where: { couponCode: coupon.code, email: email.toLowerCase(), status: { not: 'cancelled' } }
      })
      if (usedByCustomer >= coupon.perUserLimit) {
        throw Object.assign(new Error('Coupon usage limit reached'), { status: 400 })
      }
    }
    if (subtotal < coupon.minOrder) {
      throw Object.assign(new Error(`Minimum order for coupon is ${coupon.minOrder}`), { status: 400 })
    }
    discount = coupon.type === 'fixed' ? coupon.value : (subtotal * coupon.value) / 100
  }

  const taxRate = Number(settings.taxRate ?? 5) / 100
  const taxable = Math.max(0, subtotal + shippingFee - discount)
  const tax = taxable * taxRate
  const total = taxable + tax

  return { lineItems, subtotal, shippingFee, discount, tax, total, coupon, settings }
}

router.post('/checkout', optionalAuth, loadUser, async (req, res) => {
  const parsed = checkoutSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  try {
    const data = parsed.data
    if (data.paymentMethod === 'card' && !process.env.STRIPE_SECRET_KEY) {
      return res.status(400).json({
        error: 'Card payments are not configured. Use Cash on Delivery or set STRIPE_SECRET_KEY.'
      })
    }

    const priced = await priceCart(data.items, data.deliveryMethod, data.couponCode, data.email)

    // Idempotency: a duplicate submit within 90s returns the existing order.
    const recent = await prisma.order.findFirst({
      where: {
        email: data.email.toLowerCase(),
        total: { gt: priced.total - 0.01, lt: priced.total + 0.01 },
        createdAt: { gt: new Date(Date.now() - 90_000) },
        status: { not: 'cancelled' }
      },
      include: { items: true },
      orderBy: { createdAt: 'desc' }
    })
    if (recent && data.paymentMethod === 'cod') {
      return res.status(200).json({ order: formatOrder(recent), checkoutUrl: null, duplicate: true })
    }

    if (data.paymentMethod === 'cod') {
      const order = await createOrder({
        ...data,
        ...priced,
        paymentStatus: 'cod',
        status: 'confirmed',
        userId: req.dbUser?.id || null
      })
      return res.status(201).json({ order, checkoutUrl: null })
    }

    const stripe = getStripe()
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: data.email,
      success_url: `${clientUrl}/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/checkout?cancelled=1`,
      line_items: [
        ...priced.lineItems.map((i) => ({
          quantity: i.qty,
          price_data: {
            currency: (data.currency || 'USD').toLowerCase(),
            unit_amount: Math.round(i.price * 100),
            product_data: { name: i.name, images: i.image ? [i.image] : [] }
          }
        })),
        ...(priced.shippingFee > 0
          ? [
              {
                quantity: 1,
                price_data: {
                  currency: (data.currency || 'USD').toLowerCase(),
                  unit_amount: Math.round(priced.shippingFee * 100),
                  product_data: { name: 'Shipping' }
                }
              }
            ]
          : []),
        ...(priced.tax > 0
          ? [
              {
                quantity: 1,
                price_data: {
                  currency: (data.currency || 'USD').toLowerCase(),
                  unit_amount: Math.round(priced.tax * 100),
                  product_data: { name: 'Tax' }
                }
              }
            ]
          : [])
      ],
      metadata: {
        email: data.email,
        deliveryMethod: data.deliveryMethod,
        couponCode: data.couponCode || '',
        userId: req.dbUser?.id || '',
        address: JSON.stringify(data.address),
        items: JSON.stringify(data.items)
      }
    })

    const order = await createOrder({
      ...data,
      ...priced,
      paymentStatus: 'pending',
      status: 'awaiting_payment',
      stripeSessionId: session.id,
      userId: req.dbUser?.id || null
    })

    res.status(201).json({ order, checkoutUrl: session.url })
  } catch (err) {
    const status = err.status || 500
    res.status(status).json({ error: err.message || 'Checkout failed' })
  }
})

async function createOrder({
  email,
  paymentMethod,
  deliveryMethod,
  currency,
  address,
  lineItems,
  subtotal,
  shippingFee,
  discount,
  tax,
  total,
  coupon,
  couponCode,
  paymentStatus,
  status,
  stripeSessionId,
  userId
}) {
  return prisma.$transaction(async (tx) => {
    // Atomic stock reservation: fails if stock dropped below qty since pricing.
    for (const item of lineItems) {
      const updated = await tx.product.updateMany({
        where: { id: item.productId, stock: { gte: item.qty } },
        data: { stock: { decrement: item.qty } }
      })
      if (updated.count === 0) {
        throw Object.assign(new Error(`Insufficient stock for ${item.name}`), { status: 400 })
      }
    }

    if (coupon) {
      const bumped = await tx.coupon.updateMany({
        where: { id: coupon.id, used: { lt: coupon.limit } },
        data: { used: { increment: 1 } }
      })
      if (bumped.count === 0) {
        throw Object.assign(new Error('Coupon usage limit reached'), { status: 400 })
      }
    }

    const order = await tx.order.create({
      data: {
        userId,
        email: email.toLowerCase(),
        status,
        paymentMethod,
        paymentStatus,
        stripeSessionId: stripeSessionId || null,
        subtotal,
        shippingFee,
        tax,
        discount,
        total,
        currency: (currency || 'USD').toUpperCase(),
        couponCode: coupon?.code || null,
        shippingAddress: JSON.stringify(address),
        deliveryMethod,
        items: {
          create: lineItems.map((i) => ({
            productId: i.productId,
            name: i.name,
            price: i.price,
            qty: i.qty,
            image: i.image,
            color: i.color || '',
            size: i.size || '',
            sellerId: i.sellerId
          }))
        }
      },
      include: { items: true }
    })

    const sellerTotals = {}
    for (const i of lineItems) {
      sellerTotals[i.sellerId] = (sellerTotals[i.sellerId] || 0) + i.price * i.qty
    }
    for (const [sellerId, amount] of Object.entries(sellerTotals)) {
      const seller = await tx.seller.findUnique({ where: { id: sellerId } })
      if (!seller) continue
      const net = amount * (1 - seller.commissionRate / 100)
      await tx.seller.update({
        where: { id: sellerId },
        data: { earnings: { increment: net } }
      })
    }

    return formatOrder(order)
  })
}

/**
 * Cancel an order and reverse its side effects inside one transaction:
 * restock items, release the coupon use, and pull back seller earnings.
 */
export async function cancelOrder(orderId) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } })
    if (!order) throw Object.assign(new Error('Order not found'), { status: 404 })
    if (!CANCELLABLE.includes(order.status)) {
      throw Object.assign(new Error('Order cannot be cancelled in its current status'), { status: 400 })
    }

    for (const item of order.items) {
      await tx.product.updateMany({
        where: { id: item.productId },
        data: { stock: { increment: item.qty } }
      })
    }

    if (order.couponCode) {
      await tx.coupon.updateMany({
        where: { code: order.couponCode, used: { gt: 0 } },
        data: { used: { decrement: 1 } }
      })
    }

    const sellerTotals = {}
    for (const i of order.items) {
      sellerTotals[i.sellerId] = (sellerTotals[i.sellerId] || 0) + i.price * i.qty
    }
    for (const [sellerId, amount] of Object.entries(sellerTotals)) {
      const seller = await tx.seller.findUnique({ where: { id: sellerId } })
      if (!seller) continue
      const net = amount * (1 - seller.commissionRate / 100)
      await tx.seller.update({
        where: { id: sellerId },
        data: { earnings: { decrement: net } }
      })
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status: 'cancelled', paymentStatus: order.paymentStatus === 'paid' ? 'refunded' : 'failed' },
      include: { items: true }
    })
  })
}

function formatOrder(order) {
  return {
    id: order.id,
    email: order.email,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    tax: order.tax,
    discount: order.discount,
    total: order.total,
    currency: order.currency,
    delivery: order.deliveryMethod,
    notes: order.notes || '',
    address: parseJson(order.shippingAddress, {}),
    date: order.createdAt.toISOString(),
    items: (order.items || []).map((i) => ({
      id: i.productId,
      qty: i.qty,
      color: i.color || '',
      size: i.size || '',
      product: {
        id: i.productId,
        name: i.name,
        price: i.price,
        image: i.image,
        sellerId: i.sellerId,
        sku: i.product?.sku || ''
      }
    }))
  }
}

function canViewOrder(req, order) {
  const u = req.dbUser || req.user
  const uid = u && (u.id || u.sub)
  if (u && ['admin', 'manager'].includes(u.role)) return true
  const email = String(req.query.email || '').toLowerCase()
  if (u && (uid === order.userId || (u.email || '').toLowerCase() === order.email)) return true
  // Guests must prove ownership by supplying the order email.
  if (!u && email && email === order.email) return true
  return false
}

router.get('/orders/mine', authRequired, loadUser, async (req, res) => {
  if (!req.dbUser) return res.status(401).json({ error: 'Authentication required' })
  const orders = await prisma.order.findMany({
    where: {
      OR: [{ userId: req.dbUser.id }, { email: req.dbUser.email }]
    },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
    take: 200
  })
  res.json({ orders: orders.map(formatOrder) })
})

router.get('/orders/by-session/:sessionId', async (req, res) => {
  const order = await prisma.order.findFirst({
    where: { stripeSessionId: req.params.sessionId },
    include: { items: { include: { product: true } } }
  })
  if (!order) return res.status(404).json({ error: 'Order not found' })

  if (order.paymentStatus === 'pending' && process.env.STRIPE_SECRET_KEY) {
    const stripe = getStripe()
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId)
    if (session.payment_status === 'paid') {
      const updated = await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'paid', status: 'confirmed' },
        include: { items: { include: { product: true } } }
      })
      return res.json({ order: formatOrder(updated) })
    }
  }

  res.json({ order: formatOrder(order) })
})

router.get('/orders/:id', optionalAuth, loadUser, async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: { items: { include: { product: true } } }
  })
  if (!order || !canViewOrder(req, order)) return res.status(404).json({ error: 'Order not found' })
  res.json({ order: formatOrder(order) })
})

router.post('/orders/:id/cancel', authRequired, loadUser, async (req, res) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.id } })
    if (!order) return res.status(404).json({ error: 'Order not found' })
    const u = req.dbUser || req.user
    const uid = u && (u.id || u.sub)
    const isAdmin = u && ['admin', 'manager'].includes(u.role)
    const isOwner = u && (uid === order.userId || (u.email || '').toLowerCase() === order.email)
    if (!isAdmin && !isOwner) return res.status(403).json({ error: 'Not allowed' })

    const cancelled = await cancelOrder(order.id)
    res.json({ order: formatOrder(cancelled) })
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Cancel failed' })
  }
})

router.post('/track', async (req, res) => {
  const id = String(req.body.orderId || '').trim()
  const email = String(req.body.email || '').trim().toLowerCase()
  if (!id || !email) return res.status(400).json({ error: 'Order ID and email required' })
  const order = await prisma.order.findFirst({
    where: { id, email },
    include: { items: true }
  })
  if (!order) return res.status(404).json({ error: 'Order not found' })
  res.json({ order: formatOrder(order) })
})

// Stripe webhook — raw body mounted in index.js before the JSON parser.
router.post('/stripe/webhook', async (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const stripe = getStripe()
  if (!secret || !stripe) return res.status(400).json({ error: 'Webhook not configured' })

  let event
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], secret)
  } catch (err) {
    return res.status(400).json({ error: `Webhook signature failed: ${err.message}` })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    if (session.payment_status === 'paid') {
      await prisma.order.updateMany({
        where: { stripeSessionId: session.id, paymentStatus: 'pending' },
        data: { paymentStatus: 'paid', status: 'confirmed' }
      })
    }
  }

  res.json({ received: true })
})

// Periodically release stock held by abandoned card checkouts.
async function sweepAbandonedOrders() {
  try {
    const stale = await prisma.order.findMany({
      where: { status: 'awaiting_payment', createdAt: { lt: new Date(Date.now() - PAYMENT_ABANDON_MS) } },
      select: { id: true }
    })
    for (const o of stale) {
      try {
        await cancelOrder(o.id)
      } catch (err) {
        console.error(`Failed to cancel abandoned order ${o.id}:`, err.message)
      }
    }
    if (stale.length) console.log(`Swept ${stale.length} abandoned order(s)`)
  } catch (err) {
    console.error('Order sweeper failed:', err.message)
  }
}

export function startOrderSweeper() {
  sweepAbandonedOrders()
  return setInterval(sweepAbandonedOrders, 10 * 60 * 1000)
}

export default router
