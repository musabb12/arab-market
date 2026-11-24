import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { useStore } from '../context/StoreContext.jsx'
import { api } from '../api/client.js'
import { getBrand, formatDate, skuFor } from '../utils/helpers.js'
import Icon from '../components/Icons.jsx'
import { findCountry, countryLabel } from '../data/countries.js'

export default function OrderConfirmation() {
  const { t, i18n } = useTranslation()
  const { orders, formatPrice, clearCart, settings } = useStore()
  const [params] = useSearchParams()
  const id = params.get('id')
  const sessionId = params.get('session_id')
  const [order, setOrder] = useState(() => orders.find((o) => o.id === id) || null)
  const [loading, setLoading] = useState(Boolean(sessionId || (id && !orders.find((o) => o.id === id))))

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        if (sessionId) {
          const { order: remote } = await api.orderBySession(sessionId)
          if (!cancelled) {
            setOrder(remote)
            clearCart()
          }
        } else if (id && !order) {
          const { order: remote } = await api.getOrder(id)
          if (!cancelled) setOrder(remote)
        }
      } catch {
        /* keep local order if any */
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id, sessionId])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-slate-500">
        Loading order...
      </div>
    )
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h2 className="font-display text-3xl font-semibold text-midnight-900 mb-4">{t('notFound.title')}</h2>
        <Link to="/" className="text-brand-600 font-semibold hover:underline">{t('notFound.home')}</Link>
      </div>
    )
  }

  const deliveryDate = new Date(Date.now() + (order.delivery === 'express' ? 3 : 7) * 86400000)
  const addr = order.address || {}
  const country = findCountry(addr.country)
  const storeName = `${settings?.siteName || 'Ciar'} ${settings?.siteSuffix || 'VIP'}`

  const subtotal = order.subtotal || order.items?.reduce((s, i) => s + (i.product?.price || 0) * i.qty, 0) || 0
  const shipping = order.shippingFee || 0
  const tax = order.tax || 0
  const discount = order.discount || 0
  const total = order.total || subtotal + shipping + tax - discount

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 print:bg-white print:py-0 print:px-0 print-area">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-lift border border-slate-100 overflow-hidden print:shadow-none print:border-none">
        {/* Invoice header */}
        <div className="p-8 md:p-10 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-midnight-900 tracking-tight">{storeName}</h1>
            <p className="text-sm text-slate-500 mt-1">{t('invoice.taxInvoice')}</p>
          </div>
          <div className="text-right print:text-left">
            <p className="text-xs text-slate-400 uppercase tracking-wider">{t('invoice.invoiceNo')}</p>
            <p className="font-mono font-bold text-midnight-900 text-lg">{order.id.slice(0, 12).toUpperCase()}</p>
            <p className="text-xs text-slate-400 mt-2">{t('invoice.date')}</p>
            <p className="font-semibold text-midnight-900">{formatDate(order.date)}</p>
          </div>
        </div>

        {/* Invoice meta (customer, delivery, payment) */}
        <div className="p-8 md:p-10 grid md:grid-cols-3 gap-8 border-b border-slate-100">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('invoice.billTo')}</p>
            <p className="font-semibold text-midnight-900">{addr.firstName} {addr.lastName}</p>
            <p className="text-sm text-slate-600 mt-1">{addr.line}</p>
            <p className="text-sm text-slate-600">{addr.city}, {addr.state || ''} {addr.zip}</p>
            <p className="text-sm text-slate-600">{country ? countryLabel(country, i18n.language) : addr.country}</p>
            <p className="text-sm text-slate-600 mt-1">{addr.phone}</p>
            <p className="text-sm text-slate-600">{order.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('invoice.shipTo')}</p>
            <p className="font-semibold text-midnight-900">{addr.firstName} {addr.lastName}</p>
            <p className="text-sm text-slate-600 mt-1">{addr.line}</p>
            <p className="text-sm text-slate-600">{addr.city}, {addr.state || ''} {addr.zip}</p>
            <p className="text-sm text-slate-600">{country ? countryLabel(country, i18n.language) : addr.country}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('invoice.paymentStatus')}</p>
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${order.paymentStatus === 'paid' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="font-semibold text-midnight-900">{t(`paymentStatus.${order.paymentStatus || 'pending'}`)}</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">{t('invoice.method')}</p>
            <p className="text-sm text-slate-600">{t(`paymentMethod.${order.paymentMethod || 'cod'}`)}</p>
            <p className="text-xs text-slate-400 mt-2">{t('invoice.estimatedDelivery')}</p>
            <p className="text-sm text-slate-600">{formatDate(deliveryDate.toISOString())}</p>
          </div>
        </div>

        {/* Items table */}
        <div className="p-8 md:p-10">
          <h3 className="font-bold text-midnight-900 mb-4">{t('invoice.items')}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase tracking-wider">
                  <th className="pb-3 text-start">{t('invoice.item')}</th>
                  <th className="pb-3 text-start">{t('invoice.modelNo')}</th>
                  <th className="pb-3 text-start">{t('invoice.sku')}</th>
                  <th className="pb-3 text-start">{t('invoice.variant')}</th>
                  <th className="pb-3 text-center">{t('invoice.qty')}</th>
                  <th className="pb-3 text-end">{t('invoice.price')}</th>
                  <th className="pb-3 text-end">{t('invoice.total')}</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item) => {
                  const brand = getBrand(item.product?.brand || '').name
                  const sku = item.product?.sku || skuFor(item.product)
                  const variant = [item.color, item.size].filter(Boolean).join(' / ') || '—'
                  const lineTotal = (item.product?.price || 0) * item.qty
                  return (
                    <tr key={item.id} className="border-b border-slate-50">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <img src={item.product?.image} alt="" className="h-12 w-12 rounded-lg object-cover border border-slate-100" />
                          <div>
                            <p className="text-xs font-semibold text-brand-600">{brand}</p>
                            <p className="font-medium text-midnight-900">{item.product?.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-mono text-xs text-slate-500">{sku}</td>
                      <td className="py-4 text-mono text-xs text-slate-500">{sku}</td>
                      <td className="py-4 text-xs text-slate-600">{variant}</td>
                      <td className="py-4 text-center text-slate-600">{item.qty}</td>
                      <td className="py-4 text-end text-slate-600">{formatPrice(item.product?.price || 0)}</td>
                      <td className="py-4 text-end font-semibold text-midnight-900">{formatPrice(lineTotal)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals */}
        <div className="p-8 md:p-10 bg-slate-50 print:bg-white flex flex-col md:flex-row justify-end items-start md:items-center gap-8">
          <div className="w-full md:w-72 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">{t('invoice.subtotal')}</span>
              <span className="text-midnight-900">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">{t('invoice.shipping')}</span>
              <span className="text-midnight-900">{formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">{t('invoice.tax')}</span>
              <span className="text-midnight-900">{formatPrice(tax)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-emerald-600">
                <span>{t('invoice.discount')}</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between pt-3 border-t border-slate-200">
              <span className="font-bold text-midnight-900">{t('invoice.total')}</span>
              <span className="font-bold text-xl text-midnight-900">{formatPrice(total)}</span>
            </div>
          </div>
        </div>

        {/* Footer / notes */}
        <div className="p-8 md:p-10 border-t border-slate-100 text-xs text-slate-400 leading-relaxed">
          <p>{t('invoice.thankYou')}</p>
          <p className="mt-2">{t('invoice.terms')}</p>
        </div>
      </div>

      {/* Actions (hidden on print) */}
      <div className="max-w-4xl mx-auto mt-6 flex flex-wrap justify-center gap-3 print:hidden">
        <button onClick={() => window.print()} className="px-6 py-3 rounded-full bg-midnight-900 text-white text-sm font-semibold flex items-center gap-2">
          <Icon name="printer" size={16} /> {t('invoice.print')}
        </button>
        <button onClick={() => {
          const url = window.location.href
          const filename = `invoice-${order.id.slice(0, 12).toUpperCase()}.txt`
          const content = `${storeName}\n${t('invoice.taxInvoice')}\n${t('invoice.invoiceNo')}: ${order.id.slice(0, 12).toUpperCase()}\n${t('invoice.date')}: ${formatDate(order.date)}\n\n${t('invoice.items')}:\n${order.items?.map(i => `- ${i.product?.name} x${i.qty} ${formatPrice((i.product?.price || 0) * i.qty)}`).join('\n')}\n\n${t('invoice.total')}: ${formatPrice(total)}`
          const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
          const a = document.createElement('a')
          a.href = URL.createObjectURL(blob)
          a.download = filename
          a.click()
        }} className="px-6 py-3 rounded-full border border-slate-200 text-sm font-semibold text-midnight-900 flex items-center gap-2">
          <Icon name="download" size={16} /> {t('invoice.download')}
        </button>
        <button onClick={async () => {
          const url = window.location.href
          if (navigator.share) {
            await navigator.share({ title: `${storeName} - ${t('invoice.taxInvoice')}`, url })
          } else {
            navigator.clipboard.writeText(url)
            alert(t('invoice.share'))
          }
        }} className="px-6 py-3 rounded-full border border-slate-200 text-sm font-semibold text-midnight-900 flex items-center gap-2">
          <Icon name="share" size={16} /> {t('invoice.share')}
        </button>
        <Link to="/account/orders" className="px-6 py-3 rounded-full border border-slate-200 text-sm font-semibold text-midnight-900">
          {t('account.orders')}
        </Link>
        <Link to="/products" className="px-6 py-3 rounded-full border border-slate-200 text-sm font-semibold text-midnight-900">
          {t('cart.startShopping')}
        </Link>
      </div>
    </div>
  )
}
