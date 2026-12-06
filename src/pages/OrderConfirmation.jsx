import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useStore } from '../context/StoreContext.jsx'
import { api } from '../api/client.js'
import { getBrand, formatDate, skuFor } from '../utils/helpers.js'
import Icon from '../components/Icons.jsx'
import { findCountry, countryLabel } from '../data/countries.js'

// Modern half-A4 invoice — clean, minimal, print-friendly.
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

  const addr = order.address || {}
  const country = findCountry(addr.country)
  const countryName = country ? countryLabel(country, i18n.language) : addr.country
  const storeName = `${settings?.siteName || 'Ciar'} ${settings?.siteSuffix || 'VIP'}`
  const accentColor = '#111111'
  const brandColor = settings?.brandColor || '#e04418'

  const subtotal = order.subtotal || order.items?.reduce((s, i) => s + (i.product?.price || 0) * i.qty, 0) || 0
  const shipping = order.shippingFee || 0
  const tax = order.tax || 0
  const discount = order.discount || 0
  const total = order.total || subtotal + shipping + tax - discount

  const cell = 'border border-slate-200 px-2 py-1.5 align-top'
  const lbl = 'text-[8.5px] font-bold uppercase tracking-widest text-slate-400'

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 print:bg-white print:py-2 print:px-0 print-area">
      {/* Invoice — half A4 */}
      <div className="mx-auto w-full max-w-[10.5cm] bg-white shadow-soft print:shadow-none border border-slate-200 print:border-0">

        {/* Accent top bar */}
        <div className="h-1.5 w-full" style={{ background: brandColor }} />

        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-4 pb-3">
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight" style={{ color: accentColor }}>{storeName}</h1>
            <p className="mt-0.5 text-[9px] text-slate-400" dir="ltr">
              {[settings?.phone, settings?.email].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className="text-end">
            <p className="font-mono text-[12px] font-bold text-midnight-900" dir="ltr">{order.id.slice(0, 12).toUpperCase()}</p>
            <p className="text-[9px] text-slate-400">{formatDate(order.date)}</p>
          </div>
        </div>

        {/* Customer */}
        <div className="border-t border-slate-200 px-5 py-3">
          <p className={`${lbl} mb-1`}>{t('invoice.billTo')}</p>
          <p className="text-[11.5px] font-bold text-midnight-900">{addr.firstName} {addr.lastName}</p>
          <p className="text-[10px] text-slate-600 leading-snug">
            {addr.line}<br />
            {addr.city}{addr.state ? `, ${addr.state}` : ''} {addr.zip}<br />
            {countryName}
            {addr.phone && <span dir="ltr"> · {addr.phone}</span>}
          </p>
        </div>

        {/* Items table */}
        <table className="w-full border-collapse text-[10px] border-t border-slate-200">
          <thead>
            <tr className="bg-slate-50 text-slate-500">
              <th className={`${cell} text-start font-bold ${lbl}`}>#</th>
              <th className={`${cell} text-start font-bold ${lbl}`}>{t('invoice.item')}</th>
              <th className={`${cell} text-start font-bold ${lbl}`}>{t('invoice.sku')}</th>
              <th className={`${cell} text-center font-bold ${lbl}`}>{t('invoice.qty')}</th>
              <th className={`${cell} text-end font-bold ${lbl}`}>{t('invoice.total')}</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map((item, idx) => {
              const lineTotal = (item.product?.price || 0) * item.qty
              const variant = [item.color, item.size].filter(Boolean).join(' / ')
              const sku = skuFor(item.product)
              return (
                <tr key={item.id}>
                  <td className={`${cell} text-center text-slate-400`}>{idx + 1}</td>
                  <td className={cell}>
                    <div className="flex items-start gap-1.5">
                      {item.product?.image && (
                        <img src={item.product.image} alt="" className="h-7 w-7 rounded object-cover border border-slate-100 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-midnight-900 leading-snug line-clamp-2">{item.product?.name}</p>
                        {variant && <p className="text-[8.5px] text-slate-400">{variant}</p>}
                      </div>
                    </div>
                  </td>
                  <td className={`${cell} font-mono text-[8.5px] text-slate-500 whitespace-nowrap`} dir="ltr">{sku}</td>
                  <td className={`${cell} text-center font-semibold text-midnight-900`}>{item.qty}</td>
                  <td className={`${cell} text-end font-bold text-midnight-900 whitespace-nowrap`}>{formatPrice(lineTotal)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Totals */}
        <div className="border-t-2 px-5 py-3 text-[10.5px]" style={{ borderColor: accentColor }}>
          <div className="space-y-1 ms-auto w-3/5">
            <div className="flex justify-between"><span className="text-slate-500">{t('invoice.subtotal')}</span><span className="font-medium text-midnight-900">{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t('invoice.shipping')}</span><span className="font-medium text-midnight-900">{formatPrice(shipping)}</span></div>
            {tax > 0 && <div className="flex justify-between"><span className="text-slate-500">{t('invoice.tax')}</span><span className="font-medium text-midnight-900">{formatPrice(tax)}</span></div>}
            {discount > 0 && (
              <div className="flex justify-between" style={{ color: brandColor }}><span>{t('invoice.discount')}</span><span>-{formatPrice(discount)}</span></div>
            )}
            <div className="mt-1.5 flex justify-between border-t border-slate-200 pt-1.5 text-[12.5px] font-bold">
              <span style={{ color: accentColor }}>{t('invoice.total')}</span>
              <span style={{ color: brandColor }}>{formatPrice(total)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-5 py-3 text-[9.5px]">
          <div className="flex justify-between">
            <span className="text-slate-400">{t('invoice.method')}</span>
            <span className="font-semibold text-midnight-900">{t(`paymentMethod.${order.paymentMethod || 'cod'}`)}</span>
          </div>
          <div className="mt-0.5 flex justify-between">
            <span className="text-slate-400">{t('invoice.paymentStatus')}</span>
            <span className={`font-bold ${order.paymentStatus === 'paid' ? 'text-midnight-900' : ''}`} style={order.paymentStatus !== 'paid' ? { color: brandColor } : undefined}>
              {t(`paymentStatus.${order.paymentStatus || 'pending'}`)}
            </span>
          </div>
          {order.notes && (
            <div className="mt-2 p-2 border border-dashed border-slate-300 rounded text-[9px] text-slate-600 leading-snug">
              {order.notes}
            </div>
          )}
          <div className="mt-2.5 pt-2 border-t border-dashed border-slate-200 text-center">
            <p className="text-[9.5px] font-semibold text-slate-500">{t('invoice.thankYou')}</p>
            <p className="mt-1 text-[8px] leading-relaxed text-slate-400">{t('invoice.terms')}</p>
          </div>
        </div>
      </div>

      {/* Actions (hidden on print) */}
      <div className="mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-2.5 print:hidden">
        <button onClick={() => window.print()} className="px-6 py-2.5 rounded-full text-sm font-semibold text-white flex items-center gap-2" style={{ background: accentColor }}>
          <Icon name="printer" size={15} /> {t('invoice.print')}
        </button>
        <button onClick={() => {
          const content = `${storeName}\n${t('invoice.invoiceNo')}: ${order.id.slice(0, 12).toUpperCase()}\n${t('invoice.total')}: ${formatPrice(total)}\n${t('invoice.date')}: ${formatDate(order.date)}`
          const a = document.createElement('a')
          a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
          a.download = `invoice-${order.id.slice(0, 12).toUpperCase()}.txt`
          a.click()
        }} className="px-6 py-2.5 rounded-full border border-slate-200 text-sm font-semibold text-midnight-900 flex items-center gap-2">
          <Icon name="download" size={15} /> {t('invoice.download')}
        </button>
        <button onClick={async () => {
          const url = window.location.href
          if (navigator.share) await navigator.share({ title: `${storeName}`, url })
          else { navigator.clipboard.writeText(url); alert(t('invoice.share')) }
        }} className="px-6 py-2.5 rounded-full border border-slate-200 text-sm font-semibold text-midnight-900 flex items-center gap-2">
          <Icon name="share" size={15} /> {t('invoice.share')}
        </button>
      </div>
    </div>
  )
}
