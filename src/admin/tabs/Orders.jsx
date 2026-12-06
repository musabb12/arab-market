import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Badge, Select, SearchInput, Table, Empty, Modal, Button } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import { formatDate, getBrand, skuFor } from '../../utils/helpers.js'
import DispatchVoucher from '../DispatchVoucher.jsx'

const STATUSES = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const LOW_STOCK = 5

// Normalizes an order line (API format or local cart format) for the ticket.
function lineInfo(item, products) {
  const pid = item.product?.id || item.id
  const catalogProduct = products.find((p) => p.id === pid)
  const color = item.color || item.product?.selectedColor || ''
  const size = item.size || item.product?.selectedSize || ''
  const stock = catalogProduct ? Number(catalogProduct.stock) : null
  const availability =
    stock == null ? 'unknown' : stock === 0 ? 'out' : stock < item.qty || stock <= LOW_STOCK ? 'low' : 'ok'
  return {
    pid,
    name: item.product?.name || '—',
    image: item.product?.image || '',
    sku: skuFor(item.product || catalogProduct),
    color,
    size,
    qty: item.qty,
    price: item.product?.price || 0,
    availability
  }
}

const AVAIL_STYLES = {
  ok: { dot: 'bg-emerald-500', tone: 'green', key: 'availOk' },
  low: { dot: 'bg-amber-500', tone: 'amber', key: 'availLow' },
  out: { dot: 'bg-red-500', tone: 'red', key: 'availOut' },
  unknown: { dot: 'bg-slate-400', tone: 'gray', key: 'availUnknown' }
}

function PickTicket({ order, products, t }) {
  const [skuQuery, setSkuQuery] = useState('')
  const lines = order.items?.map((i) => lineInfo(i, products)) || []
  const q = skuQuery.trim().toLowerCase()
  const totalPieces = lines.reduce((s, l) => s + l.qty, 0)
  const address = order.address || {}
  const matchCount = q ? lines.filter((l) => l.sku.toLowerCase().includes(q) || l.name.toLowerCase().includes(q)).length : 0

  return (
    <div>
      {/* warehouse lookup — screen only */}
      <div className="print:hidden mb-4 flex items-center gap-3">
        <div className="relative flex-1">
          <Icon name="search" size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={skuQuery}
            onChange={(e) => setSkuQuery(e.target.value)}
            placeholder={t('admin.ticket.skuLookup')}
            className="w-full rounded-xl border border-slate-200 py-2.5 ps-10 pe-4 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10"
            dir="auto"
          />
        </div>
        {q && (
          <Badge tone={matchCount ? 'green' : 'red'}>
            {matchCount ? t('admin.ticket.matched', { count: matchCount }) : t('admin.ticket.noMatch')}
          </Badge>
        )}
      </div>

      {/* ===== printable ticket ===== */}
      <div className="print-area rounded-2xl border-2 border-midnight-900 overflow-hidden">
        {/* head */}
        <div className="flex items-center justify-between bg-midnight-900 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
              <Icon name="box" size={20} className="text-brand-300" />
            </span>
            <div>
              <p className="font-display text-base font-bold leading-none">Ciar VIP</p>
              <p className="mt-1 text-[10px] uppercase tracking-widest text-slate-300">{t('admin.ticket.title')}</p>
            </div>
          </div>
          <div className="text-end">
            <p className="font-mono text-sm font-bold" dir="ltr">#{order.id}</p>
            <p className="mt-0.5 text-[11px] text-slate-300">{formatDate(order.date)}</p>
          </div>
        </div>

        {/* order info strip */}
        <div className="grid grid-cols-2 gap-px border-b-2 border-midnight-900 bg-slate-200 sm:grid-cols-4">
          {[
            { l: t('admin.ticket.customer'), v: order.email || '—' },
            { l: t('admin.ticket.city'), v: [address.city, address.country].filter(Boolean).join('، ') || '—' },
            { l: t('admin.ticket.delivery'), v: t(`checkout.${order.delivery || 'standard'}`) },
            { l: t('admin.ticket.pieces'), v: totalPieces }
          ].map((f) => (
            <div key={f.l} className="bg-slate-50 px-3 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{f.l}</p>
              <p className="mt-0.5 truncate text-xs font-bold text-midnight-900">{f.v}</p>
            </div>
          ))}
        </div>

        {/* items */}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-midnight-900 bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
              <th className="px-3 py-2.5 text-start font-bold">#</th>
              <th className="px-3 py-2.5 text-start font-bold">{t('admin.ticket.sku')}</th>
              <th className="px-3 py-2.5 text-start font-bold">{t('admin.ticket.product')}</th>
              <th className="px-3 py-2.5 text-center font-bold">{t('admin.ticket.color')}</th>
              <th className="px-3 py-2.5 text-center font-bold">{t('admin.ticket.size')}</th>
              <th className="px-3 py-2.5 text-center font-bold">{t('admin.ticket.qty')}</th>
              <th className="px-3 py-2.5 text-center font-bold">{t('admin.ticket.availability')}</th>
              <th className="print:hidden px-3 py-2.5 text-center font-bold">{t('admin.ticket.picked')}</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => {
              const a = AVAIL_STYLES[l.availability]
              const matched = q && (l.sku.toLowerCase().includes(q) || l.name.toLowerCase().includes(q))
              return (
                <tr
                  key={l.pid + i}
                  className={`border-b border-slate-100 transition-colors ${matched ? 'bg-brand-50 ring-1 ring-inset ring-brand-300' : q ? 'opacity-40' : ''}`}
                >
                  <td className="px-3 py-2.5 text-slate-500">{i + 1}</td>
                  <td className="px-3 py-2.5">
                    <span className="font-mono text-xs font-bold text-midnight-900" dir="ltr">{l.sku}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {l.image ? <img src={l.image} alt="" className="h-9 w-9 shrink-0 rounded-md object-cover" /> : null}
                      <span className="text-xs font-semibold text-midnight-900 line-clamp-2">{l.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-center text-xs font-semibold text-midnight-800">{l.color || '—'}</td>
                  <td className="px-3 py-2.5 text-center text-xs font-semibold text-midnight-800">{l.size || '—'}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-midnight-900 px-1.5 text-xs font-bold text-white">{l.qty}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${a.dot}`} />
                      <span className="text-[11px] font-bold text-midnight-800">{t(`admin.ticket.${a.key}`)}</span>
                    </span>
                  </td>
                  <td className="print:hidden px-3 py-2.5 text-center">
                    <span className="inline-block h-5 w-5 rounded-md border-2 border-slate-300" />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* signatures */}
        <div className="grid grid-cols-3 gap-4 border-t-2 border-midnight-900 px-5 py-4">
          {[t('admin.ticket.preparedBy'), t('admin.ticket.warehouseKeeper'), t('admin.ticket.courier')].map((l) => (
            <div key={l}>
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{l}</p>
              <div className="mt-5 border-b border-dashed border-slate-400" />
            </div>
          ))}
        </div>
      </div>

      <div className="print:hidden mt-4 flex items-center justify-end gap-2">
        <Button variant="dark" size="sm" onClick={() => window.print()}>
          <Icon name="download" size={14} />
          {t('admin.ticket.print')}
        </Button>
      </div>
    </div>
  )
}

export default function Orders() {
  const { t } = useTranslation()
  const { orders, updateOrder, updateSite, toast, products, siteData } = useStore()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [viewing, setViewing] = useState(null)
  const [ticket, setTicket] = useState(null)
  const [dispatchView, setDispatchView] = useState(null)

  const statusOptions = STATUSES.map((s) => ({ value: s, label: t(`admin.status.${s}`) }))

  const list = useMemo(() => {
    let l = [...orders]
    if (status !== 'all') l = l.filter((o) => o.status === status)
    if (q) l = l.filter((o) => o.id.toLowerCase().includes(q.toLowerCase()) || o.email?.toLowerCase().includes(q.toLowerCase()))
    return l
  }, [orders, q, status])

  const dispatchOf = (orderId) => (siteData?.inventory?.dispatches || []).find((d) => d.orderId === orderId)

  const recordDispatch = (o) => {
    if (dispatchOf(o.id)) return
    const items = (o.items || []).map((i) => {
      const price = Number(i.product?.price) || 0
      const qty = i.qty || 1
      return {
        name: i.product?.name || '—',
        image: i.product?.image || '',
        sku: skuFor(i.product),
        color: i.color || i.product?.selectedColor || '',
        size: i.size || i.product?.selectedSize || '',
        qty,
        price,
        lineTotal: price * qty
      }
    })
    const a = o.address || {}
    const entry = {
      id: `d${Date.now()}${o.id}`,
      orderId: o.id,
      date: new Date().toISOString(),
      customer: {
        name: `${a.firstName || ''} ${a.lastName || ''}`.trim() || o.email || '',
        email: o.email || '',
        phone: a.phone || '',
        city: a.city || '',
        country: a.country || ''
      },
      items,
      pieces: items.reduce((s, i) => s + i.qty, 0),
      total: Number(o.total) || items.reduce((s, i) => s + i.lineTotal, 0)
    }
    updateSite((prev) => {
      const list = prev.inventory?.dispatches || []
      if (list.some((d) => d.orderId === o.id)) return prev
      return { ...prev, inventory: { ...(prev.inventory || {}), dispatches: [entry, ...list].slice(0, 300) } }
    })
    import('../../api/client.js').then(({ api }) =>
      api.adminCreateDispatch({
        orderId: entry.orderId,
        customer: JSON.stringify(entry.customer),
        items: JSON.stringify(entry.items),
        pieces: entry.pieces,
        total: entry.total
      })
    ).catch(() => {})
  }

  const setStatusOf = (id, s) => {
    const o = orders.find((x) => x.id === id)
    updateOrder(id, { status: s })
    if (s === 'shipped' && o) {
      recordDispatch(o)
      toast(t('admin.dispatch.recorded'))
    } else {
      toast(t(`admin.status.${s}`))
    }
  }

  return (
    <div>
      <SectionTitle title={t('admin.orders.title')} subtitle={t('admin.orders.subtitle', { count: list.length })} />

      <Card className="mb-5">
        <div className="grid md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <SearchInput value={q} onChange={setQ} placeholder={t('admin.orders.search')} />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} options={[{ value: 'all', label: t('admin.common.all') }, ...statusOptions]} />
        </div>
      </Card>

      <Card className="overflow-hidden">
        {list.length === 0 ? (
          <Empty icon="cart" title={t('admin.orders.empty')} subtitle={t('admin.orders.emptySub')} />
        ) : (
          <Table head={[t('admin.orders.title'), t('admin.common.customer'), t('admin.common.items'), t('admin.common.total'), t('admin.common.status'), t('admin.common.date'), t('admin.common.actions')]}>
            {list.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-4 py-3 font-semibold text-brand-600">{o.id}</td>
                <td className="px-4 py-3 text-slate-600">{o.email || t('admin.common.customer')}</td>
                <td className="px-4 py-3 text-slate-600">{o.items?.reduce((s, i) => s + i.qty, 0) || 0}</td>
                <td className="px-4 py-3 font-semibold text-midnight-900">${o.total?.toFixed?.(2) || '0.00'}</td>
                <td className="px-4 py-3">
                  <Select
                    value={o.status}
                    onChange={(e) => setStatusOf(o.id, e.target.value)}
                    options={statusOptions}
                    className="!py-1.5 !text-xs w-36"
                  />
                </td>
                <td className="px-4 py-3 text-slate-500">{formatDate(o.date)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setTicket(o)}
                      title={t('admin.ticket.title')}
                      className="p-2 rounded-lg hover:bg-brand-50 text-slate-500 hover:text-brand-600 transition-colors"
                    >
                      <Icon name="box" size={16} />
                    </button>
                    {dispatchOf(o.id) && (
                      <button
                        onClick={() => setDispatchView(dispatchOf(o.id))}
                        title={t('admin.dispatch.title')}
                        className="p-2 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-colors"
                      >
                        <Icon name="truck" size={16} />
                      </button>
                    )}
                    <button onClick={() => setViewing(o)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-brand-600 transition-colors">
                      <Icon name="eye" size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing ? t('admin.orders.order', { id: viewing.id }) : ''}>
        {viewing && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">{t(`admin.status.${viewing.status}`)}</Badge>
                <span className="text-xs text-slate-400">{formatDate(viewing.date)}</span>
              </div>
              <div className="flex gap-2">
                {dispatchOf(viewing.id) && (
                  <Button variant="outline" size="sm" onClick={() => { setDispatchView(dispatchOf(viewing.id)); setViewing(null) }}>
                    <Icon name="truck" size={14} />
                    {t('admin.dispatch.title')}
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => { setTicket(viewing); setViewing(null) }}>
                  <Icon name="box" size={14} />
                  {t('admin.ticket.title')}
                </Button>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('admin.common.customer')}</p>
              <p className="text-sm text-midnight-900">{viewing.email}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('admin.common.items')}</p>
              <div className="space-y-2">
                {viewing.items?.map((i, idx) => (
                  <div key={i.id || idx} className="flex items-center gap-3">
                    <img src={i.product?.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-midnight-900 truncate">{i.product?.name}</p>
                      <p className="text-xs text-slate-600">
                        <span className="font-mono" dir="ltr">{skuFor(i.product)}</span>
                        {i.color ? ` · ${i.color}` : ''}
                        {i.size ? ` · ${i.size}` : ''}
                        {` · ${i.qty}`}
                      </p>
                    </div>
                    <span className="text-sm font-semibold">${((i.product?.price || 0) * i.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
              <span className="font-semibold text-midnight-900">{t('admin.orders.orderTotal')}</span>
              <span className="text-lg font-bold text-midnight-900">${viewing.total?.toFixed?.(2) || '0.00'}</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{t('admin.orders.invoiceNotes')}</p>
              <textarea
                defaultValue={viewing.notes || ''}
                onBlur={(e) => { if ((e.target.value || '') !== (viewing.notes || '')) { updateOrder(viewing.id, { notes: e.target.value }); setViewing({ ...viewing, notes: e.target.value }) } }}
                placeholder={t('admin.orders.invoiceNotesHint')}
                rows={2}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-400 resize-none"
              />
            </div>
            <div className="flex gap-2 justify-end">
              {STATUSES.filter((s) => s !== viewing.status).map((s) => (
                <Button key={s} size="sm" variant={s === 'cancelled' ? 'danger' : 'outline'} onClick={() => { setStatusOf(viewing.id, s); setViewing(null) }}>
                  {t(`admin.status.${s}`)}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* warehouse pick ticket */}
      <Modal open={!!ticket} onClose={() => setTicket(null)} title={t('admin.ticket.title')} width="max-w-3xl">
        {ticket && <PickTicket order={ticket} products={products} t={t} />}
      </Modal>

      {/* dispatch voucher (صادر) */}
      <Modal open={!!dispatchView} onClose={() => setDispatchView(null)} title={t('admin.dispatch.title')} width="max-w-lg">
        {dispatchView && (
          <div>
            <div className="print:hidden mb-4 flex justify-end">
              <Button variant="dark" size="sm" onClick={() => window.print()}>
                <Icon name="printer" size={14} />
                {t('admin.dispatch.print')}
              </Button>
            </div>
            <DispatchVoucher dispatch={dispatchView} />
          </div>
        )}
      </Modal>
    </div>
  )
}
