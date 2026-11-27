import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useStore } from '../context/StoreContext.jsx'
import { api } from '../api/client.js'
import { getBrand, formatDate, skuFor } from '../utils/helpers.js'
import Icon from '../components/Icons.jsx'
import { findCountry, countryLabel } from '../data/countries.js'

// Compact official receipt — half A4 width, dashed separators, store branding.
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
      } catch { /* keep local order if any */ }
      finally { if (!cancelled) setLoading(false) }
    })()
    return () => { cancelled = true }
  }, [id, sessionId])

  if (loading) {
    return <div className="max-w-md mx-auto px-4 py-24 text-center text-slate-500">Loading order...</div>
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <h2 className="font-display text-3xl font-semibold text-midnight-900 mb-4">{t('notFound.title')}</h2>
        <Link to="/" className="text-brand-600 font-semibold hover:underline">{t('notFound.home')}</Link>
      </div>
    )
  }

  const deliveryDate = new Date(Date.now() + (order.delivery === 'express' ? 3 : 7) * 86400000)
  const addr = order.address || {}
  const country = findCountry(addr.country)
  const storeName = `${settings?.siteName || 'Ciar'} ${settings?.siteSuffix || 'VIP'}`
  const logoLetter = settings?.logoText || 'C'
  const brandColor = settings?.brandColor || '#e04418'
  const accentColor = settings?.accentColor || '#0f2137'

  const subtotal = order.subtotal || order.items?.reduce((s, i) => s + (i.product?.price || 0) * i.qty, 0) || 0
  const shipping = order.shippingFee || 0
  const tax = order.tax || 0
  const discount = order.discount || 0
  const total = order.total || subtotal + shipping + tax - discount

  const dash = 'border-t border-dashed border-slate-300'

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 print:bg-white print:py-2 print:px-0 print-area">
      {/* Receipt — half A4 width */}
      <div className="mx-auto w-full max-w-md bg-white shadow-soft print:shadow-none print:border-0" style={{ fontFamily: 'inherit' }}>

        {/* Store header */}
        <div className="px-6 pt-7 pb-5 text-center">
          <div
            className="mx-auto mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl text-white font-display text-2xl font-bold shadow-sm"
            style={{ background: `linear-gradient(135deg, ${brandColor}, ${accentColor})` }}
          >
            {logoLetter}
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight" style={{ color: accentColor }}>{storeName}</h1>
          <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">{t('invoice.taxInvoice')}</p>
          <div className={`mt-4 ${dash}`} />
        </div>

        {/* Meta row */}
        <div className="px-6 py-4 text-[13px] leading-relaxed">
          <div className="flex justify-between">
            <span className="text-slate-400">{t('invoice.invoiceNo')}</span>
            <span className="font-mono font-bold" dir="ltr">{order.id.slice(0, 12).toUpperCase()}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-slate-400">{t('invoice.date')}</span>
            <span className="font-medium text-midnight-900">{formatDate(order.date)}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-slate-400">{t('invoice.estimatedDelivery')}</span>
            <span className="font-medium text-midnight-900">{formatDate(deliveryDate.toISOString())}</span>
          </div>
          <div className={`mt-4 ${dash}`} />
        </div>

        {/* Bill / ship compact */}
        <div className="px-6 py-4 text-[13px] leading-relaxed">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">{t('invoice.billTo')}</p>
          <p className="font-semibold text-midnight-900">{addr.firstName} {addr.lastName}</p>
          <p className="text-slate-600">{addr.line}</p>
          <p className="text-slate-600">{addr.city}{addr.state ? `, ${addr.state}` : ''} {addr.zip}</p>
          <p className="text-slate-600">{country ? countryLabel(country, i18n.language) : addr.country}</p>
          {addr.phone && <p className="text-slate-600" dir="ltr">{addr.phone}</p>}
          <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">{t('invoice.shipTo')}</p>
          <p className="text-slate-600">{addr.firstName} {addr.lastName} — {addr.city}</p>
          <p className="text-slate-600">{country ? countryLabel(country, i18n.language) : addr.country}</p>
          <div className={`mt-4 ${dash}`} />
        </div>

        {/* Items — compact table */}
        <div className="px-6 py-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">{t('invoice.items')}</p>
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-[9px] uppercase tracking-wider text-slate-400">
                <th className="pb-1.5 text-start font-semibold">{t('invoice.item')}</th>
                <th className="pb-1.5 text-center font-semibold">{t('invoice.qty')}</th>
                <th className="pb-1.5 text-end font-semibold">{t('invoice.total')}</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map((item) => {
                const lineTotal = (item.product?.price || 0) * item.qty
                const variant = [item.color, item.size].filter(Boolean).join(' / ')
                return (
                  <tr key={item.id} className="border-t border-slate-100 align-top">
                    <td className="py-2 pe-2">
                      <div className="flex items-start gap-2">
                        {item.product?.image && (
                          <img src={item.product.image} alt="" className="h-9 w-9 rounded-md object-cover border border-slate-100 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-midnight-900 leading-snug line-clamp-2">{item.product?.name}</p>
                          <p className="mt-0.5 font-mono text-[10px] text-slate-400" dir="ltr">#{skuFor(item.product)}</p>
                          {variant && <p className="text-[10px] text-slate-400">{variant}</p>}
                          <p className="text-[10px] text-slate-400">{getBrand(item.product?.brand || '').name} · {formatPrice(item.product?.price || 0)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 text-center font-semibold text-midnight-900 align-top">{item.qty}</td>
                    <td className="py-2 text-end font-semibold text-midnight-900 whitespace-nowrap align-top">{formatPrice(lineTotal)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className={`mt-3 ${dash}`} />
        </div>

        {/* Totals — compact */}
        <div className="px-6 py-4 text-[13px]">
          <div className="space-y-1">
            <div className="flex justify-between"><span className="text-slate-500">{t('invoice.subtotal')}</span><span className="font-medium text-midnight-900">{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t('invoice.shipping')}</span><span className="font-medium text-midnight-900">{formatPrice(shipping)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t('invoice.tax')}</span><span className="font-medium text-midnight-900">{formatPrice(tax)}</span></div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600"><span>{t('invoice.discount')}</span><span>-{formatPrice(discount)}</span></div>
            )}
            <div className={`pt-2 mt-2 flex justify-between text-base font-bold ${dash}`}>
              <span style={{ color: accentColor }}>{t('invoice.total')}</span>
              <span style={{ color: brandColor }}>{formatPrice(total)}</span>
            </div>
          </div>
        </div>

        {/* Payment + footer */}
        <div className="px-6 py-4">
          <div className={`pt-3 ${dash}`} />
          <div className="mt-3 flex justify-between text-[12px]">
            <span className="text-slate-400">{t('invoice.method')}</span>
            <span className="font-medium text-midnight-900">{t(`paymentMethod.${order.paymentMethod || 'cod'}`)}</span>
          </div>
          <div className="mt-1 flex justify-between text-[12px]">
            <span className="text-slate-400">{t('invoice.paymentStatus')}</span>
            <span className={`font-semibold ${order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
              {t(`paymentStatus.${order.paymentStatus || 'pending'}`)}
            </span>
          </div>
          <div className={`mt-4 ${dash}`} />
          <p className="mt-3 text-center text-[11px] font-semibold text-slate-400">{t('invoice.thankYou')}</p>
          {(settings?.phone || settings?.email) && (
            <p className="mt-1 text-center text-[10px] text-slate-400" dir="ltr">
              {[settings?.phone, settings?.email].filter(Boolean).join(' · ')}
            </p>
          )}
          <p className="mt-2 text-center text-[9px] leading-relaxed text-slate-300">{t('invoice.terms')}</p>
        </div>
      </div>

      {/* Actions (hidden on print) */}
      <div className="mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-2.5 print:hidden">
        <button onClick={() => window.print()} className="px-6 py-2.5 rounded-full text-sm font-semibold text-white flex items-center gap-2" style={{ background: accentColor }}>
          <Icon name="printer" size={15} /> {t('invoice.print')}
        </button>
        <button onClick={() => {
          const content = `${storeName} — ${t('invoice.taxInvoice')} ${order.id.slice(0, 12).toUpperCase()}\n${t('invoice.total')}: ${formatPrice(total)}\n${t('invoice.date')}: ${formatDate(order.date)}`
          const a = document.createElement('a')
          a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
          a.download = `invoice-${order.id.slice(0, 12).toUpperCase()}.txt`
          a.click()
        }} className="px-6 py-2.5 rounded-full border border-slate-200 text-sm font-semibold text-midnight-900 flex items-center gap-2">
          <Icon name="download" size={15} /> {t('invoice.download')}
        </button>
        <button onClick={async () => {
          const url = window.location.href
          if (navigator.share) await navigator.share({ title: `${storeName} — ${t('invoice.taxInvoice')}`, url })
          else { navigator.clipboard.writeText(url); alert(t('invoice.share')) }
        }} className="px-6 py-2.5 rounded-full border border-slate-200 text-sm font-semibold text-midnight-900 flex items-center gap-2">
          <Icon name="share" size={15} /> {t('invoice.share')}
        </button>
      </div>
    </div>
  )
}
