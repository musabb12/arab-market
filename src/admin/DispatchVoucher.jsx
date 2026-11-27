import React from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../context/StoreContext.jsx'
import Icon from '../components/Icons.jsx'
import { formatDate, skuFor } from '../utils/helpers.js'

// Printable warehouse dispatch note (صادر مخزون) — half-page slip to attach to the parcel.
export default function DispatchVoucher({ dispatch }) {
  const { t } = useTranslation()
  const { settings, formatPrice } = useStore()
  if (!dispatch) return null

  const storeName = `${settings?.siteName || 'Ciar'} ${settings?.siteSuffix || 'VIP'}`
  const accent = settings?.accentColor || '#0f2137'
  const brand = settings?.brandColor || '#e04418'
  const c = dispatch.customer || {}
  const cell = 'border border-slate-300 px-1.5 py-1 align-top'
  const lbl = 'text-[8px] font-bold uppercase tracking-widest text-slate-500'

  return (
    <div className="print-area mx-auto w-full max-w-[10.5cm] bg-white">
      {/* head */}
      <div className="border-b-2 px-4 py-3 text-center" style={{ borderColor: accent }}>
        <p className="font-display text-base font-bold" style={{ color: accent }}>{storeName}</p>
        <p className="mt-0.5 text-[8px] text-slate-400">{settings?.phone || ''} {settings?.email || ''}</p>
        <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-midnight-900">{t('admin.dispatch.title')}</p>
        <p className="text-[8px] text-slate-400">{t('admin.dispatch.subtitle')}</p>
      </div>

      {/* meta strip */}
      <div className="grid grid-cols-3 divide-x divide-slate-300 border-b border-slate-300 text-center rtl:divide-x-reverse">
        <div className="px-2 py-1.5">
          <p className={lbl}>{t('admin.dispatch.orderNo')}</p>
          <p className="font-mono text-[10px] font-bold text-midnight-900" dir="ltr">#{dispatch.orderId?.slice(0, 12).toUpperCase()}</p>
        </div>
        <div className="px-2 py-1.5">
          <p className={lbl}>{t('admin.dispatch.issuedAt')}</p>
          <p className="text-[10px] font-semibold text-midnight-900">{formatDate(dispatch.date)}</p>
        </div>
        <div className="px-2 py-1.5">
          <p className={lbl}>{t('admin.ticket.pieces')}</p>
          <p className="text-[10px] font-bold text-midnight-900">{dispatch.pieces}</p>
        </div>
      </div>

      {/* customer */}
      <div className="border-b border-slate-300 px-4 py-2 text-[10px] leading-snug">
        <span className={`${lbl} me-2`}>{t('admin.dispatch.customer')}:</span>
        <span className="font-bold text-midnight-900">{c.name || '—'}</span>
        {c.phone && <span className="text-slate-500" dir="ltr"> · {c.phone}</span>}
        <span className="mx-2 text-slate-300">|</span>
        <span className={`${lbl} me-1`}>{t('admin.dispatch.city')}:</span>
        <span className="font-semibold text-midnight-900">{[c.city, c.country].filter(Boolean).join('، ') || '—'}</span>
      </div>

      {/* items */}
      <table className="w-full border-collapse text-[9.5px]">
        <thead>
          <tr className="bg-slate-100 text-slate-500">
            <th className={`${cell} text-start font-bold`}>#</th>
            <th className={`${cell} text-start font-bold`}>{t('admin.ticket.sku')}</th>
            <th className={`${cell} text-start font-bold`}>{t('admin.ticket.product')}</th>
            <th className={`${cell} text-center font-bold`}>{t('admin.ticket.qty')}</th>
            <th className={`${cell} text-end font-bold`}>{t('admin.dispatch.price')}</th>
            <th className={`${cell} text-end font-bold`}>{t('admin.dispatch.lineTotal')}</th>
          </tr>
        </thead>
        <tbody>
          {dispatch.items?.map((it, i) => (
            <tr key={i}>
              <td className={`${cell} text-center text-slate-400`}>{i + 1}</td>
              <td className={`${cell} font-mono text-[8.5px] text-slate-600 whitespace-nowrap`} dir="ltr">{it.sku || skuFor(it)}</td>
              <td className={cell}>
                <p className="font-semibold text-midnight-900 leading-snug line-clamp-2">{it.name}</p>
                {(it.color || it.size) && <p className="text-[8px] text-slate-400">{[it.color, it.size].filter(Boolean).join(' / ')}</p>}
              </td>
              <td className={`${cell} text-center font-bold text-midnight-900`}>{it.qty}</td>
              <td className={`${cell} text-end whitespace-nowrap text-slate-600`}>{formatPrice(it.price)}</td>
              <td className={`${cell} text-end font-bold text-midnight-900 whitespace-nowrap`}>{formatPrice(it.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* totals */}
      <div className="border-t-2 px-4 py-2 text-[10px]" style={{ borderColor: accent }}>
        <div className="ms-auto flex w-2/3 items-center justify-between">
          <span className="font-bold text-midnight-900">{t('admin.dispatch.grandTotal')}</span>
          <span className="text-[13px] font-bold" style={{ color: brand }}>{formatPrice(dispatch.total)}</span>
        </div>
      </div>

      {/* signatures */}
      <div className="grid grid-cols-3 gap-3 border-t border-slate-300 px-4 py-3">
        {[t('admin.ticket.preparedBy'), t('admin.ticket.warehouseKeeper'), t('admin.ticket.courier')].map((l) => (
          <div key={l}>
            <p className={lbl}>{l}</p>
            <div className="mt-4 border-b border-dashed border-slate-400" />
          </div>
        ))}
      </div>
    </div>
  )
}
