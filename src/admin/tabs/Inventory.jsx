import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Stat, Badge, TextInput, Select, Button, Field, Empty, SearchInput, Table, Modal } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import DispatchVoucher from '../DispatchVoucher.jsx'
import { catName } from '../../utils/catalog.js'
import { formatDate, skuFor } from '../../utils/helpers.js'

const DEFAULT_MIN = 5
const stockOf = (p) => Math.max(0, Math.floor(Number(p.stock) || 0))
const statusOf = (p, m) =>
  stockOf(p) <= 0 ? { key: 'out', tone: 'red' } : stockOf(p) <= m ? { key: 'low', tone: 'amber' } : { key: 'ok', tone: 'green' }

export default function Inventory() {
  const { t } = useTranslation()
  const { siteData, updateSite, formatPrice, toast } = useStore()
  const allProducts = siteData.products || []
  const cats = (siteData.categories || []).filter((c) => c.active !== false)
  const [wh, setWh] = useState('all')
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState('deficit')
  const [dispatchView, setDispatchView] = useState(null)
  const [tab, setTab] = useState('stock')
  const [selIds, setSelIds] = useState(() => new Set())
  const [bulkQty, setBulkQty] = useState('')
  const [bulkBusy, setBulkBusy] = useState(false)

  const thresholds = siteData.inventory?.thresholds || {}
  const minFor = (id) => thresholds[id] ?? DEFAULT_MIN
  const catIdOf = (p) => (cats.some((c) => c.id === p.category) ? p.category : 'none')
  const minForProduct = (p) => minFor(catIdOf(p))
  const setMin = (id, v) =>
    updateSite((prev) => ({
      ...prev,
      inventory: {
        ...(prev.inventory || {}),
        thresholds: { ...(prev.inventory?.thresholds || {}), [id]: Math.max(0, Math.floor(Number(v) || 0)) }
      }
    }))

  const stats = (items, min) => ({
    skus: items.length,
    units: items.reduce((s, p) => s + stockOf(p), 0),
    value: items.reduce((s, p) => s + stockOf(p) * (Number(p.price) || 0), 0),
    low: items.filter((p) => statusOf(p, min).key === 'low').length,
    out: items.filter((p) => stockOf(p) <= 0).length,
    deficit: items.reduce((s, p) => s + Math.max(0, min - stockOf(p)), 0)
  })

  const orphan = allProducts.filter((p) => !cats.some((c) => c.id === p.category))
  const warehouses = [
    { id: 'all', name: t('admin.inventory.allWarehouses'), items: allProducts },
    ...cats.map((c) => ({ id: c.id, name: catName(c, t), image: c.image, items: allProducts.filter((p) => p.category === c.id) })),
    ...(orphan.length ? [{ id: 'none', name: t('admin.inventory.uncategorized'), items: orphan }] : [])
  ]
  const selected = warehouses.find((w) => w.id === wh) || warehouses[0]
  const isAll = selected.id === 'all'
  const min = minFor(isAll ? 'all' : selected.id)
  const productMin = (p) => (isAll ? minForProduct(p) : min)
  const sel = stats(selected.items, isAll ? minFor('all') : min)

  const global = {
    units: allProducts.reduce((s, p) => s + stockOf(p), 0),
    value: allProducts.reduce((s, p) => s + stockOf(p) * (Number(p.price) || 0), 0),
    ok: allProducts.filter((p) => statusOf(p, minForProduct(p)).key === 'ok').length,
    low: allProducts.filter((p) => statusOf(p, minForProduct(p)).key === 'low').length,
    out: allProducts.filter((p) => stockOf(p) <= 0).length,
    deficit: allProducts.reduce((s, p) => s + Math.max(0, minForProduct(p) - stockOf(p)), 0)
  }
  const statusCounts = {
    ok: selected.items.filter((p) => statusOf(p, productMin(p)).key === 'ok').length,
    low: selected.items.filter((p) => statusOf(p, productMin(p)).key === 'low').length,
    out: selected.items.filter((p) => statusOf(p, productMin(p)).key === 'out').length
  }

  const logStock = (s, entry) => ({
    ...s,
    inventory: {
      ...(s.inventory || {}),
      log: [entry, ...(s.inventory?.log || [])].slice(0, 60)
    }
  })

  const setStock = async (p, v, { silent } = {}) => {
    const stock = Math.max(0, Math.floor(Number(v) || 0))
    const delta = stock - stockOf(p)
    updateSite((prev) => {
      let next = { ...prev, products: prev.products.map((x) => (x.id === p.id ? { ...x, stock } : x)) }
      if (delta) next = logStock(next, { id: `mv${Date.now()}${p.id}`, name: p.name, delta, stock, at: new Date().toISOString() })
      return next
    })
    try {
      const { api } = await import('../../api/client.js')
      await api.adminUpdateProduct(p.id, { stock })
    } catch { /* offline: local value kept */ }
  }

  const deficitItems = selected.items.filter((p) => stockOf(p) < productMin(p))
  const restockDeficit = async () => {
    if (!deficitItems.length) return
    for (const p of deficitItems) await setStock(p, productMin(p), { silent: true })
    toast(t('admin.inventory.restocked', { count: deficitItems.length }))
  }

  const exportCsv = () => {
    const head = ['id', 'name', 'category', 'price', 'stock', 'min', 'deficit', 'status', 'value']
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = rows.map((p) => {
      const m = productMin(p)
      const st = statusOf(p, m)
      return [
        p.id, esc(p.name), esc(catName(cats.find((c) => c.id === p.category) || {}, t) || p.category),
        Number(p.price) || 0, stockOf(p), m, Math.max(0, m - stockOf(p)), st.key, stockOf(p) * (Number(p.price) || 0)
      ].join(',')
    })
    const blob = new Blob(['﻿' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `inventory-${selected.id}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const rows = useMemo(() => {
    let list = selected.items.filter((p) => {
      const needle = q.trim().toLowerCase()
      if (!needle) return true
      return (
        p.name?.toLowerCase().includes(needle) ||
        p.id?.toLowerCase().includes(needle) ||
        skuFor(p).toLowerCase().includes(needle)
      )
    })
    if (statusFilter !== 'all') list = list.filter((p) => statusOf(p, productMin(p)).key === statusFilter)
    const by = {
      deficit: (a, b) => Math.max(0, productMin(b) - stockOf(b)) - Math.max(0, productMin(a) - stockOf(a)) || stockOf(a) - stockOf(b),
      stockAsc: (a, b) => stockOf(a) - stockOf(b),
      valueDesc: (a, b) => stockOf(b) * (Number(b.price) || 0) - stockOf(a) * (Number(a.price) || 0),
      name: (a, b) => String(a.name || '').localeCompare(String(b.name || ''))
    }
    return [...list].sort(by[sort] || by.deficit)
  }, [selected.items, q, statusFilter, sort, wh, thresholds])

  const healthPct = (n) => (selected.items.length ? Math.round((n / selected.items.length) * 100) : 0)
  const log = siteData.inventory?.log || []
  const dispatches = siteData.inventory?.dispatches || []

  // Sales velocity from real orders — powers "days of stock left" forecast
  const sales = useMemo(() => {
    const now = Date.now()
    const map = {}
    for (const o of siteData.orders || []) {
      if (o.status === 'cancelled') continue
      const d = new Date(o.date || o.createdAt || 0).getTime()
      if (!d || now - d > 30 * 864e5) continue
      for (const i of o.items || []) {
        const pid = i.product?.id || i.id
        if (!pid) continue
        const e = map[pid] || (map[pid] = { d7: 0, d30: 0 })
        e.d30 += i.qty || 1
        if (now - d <= 7 * 864e5) e.d7 += i.qty || 1
      }
    }
    return map
  }, [siteData.orders])

  const daysLeft = (p) => {
    const s7 = sales[p.id]?.d7 || 0
    const daily = s7 / 7
    if (daily <= 0) return null
    return Math.max(0, Math.floor(stockOf(p) / daily))
  }

  const toggleSel = (id) =>
    setSelIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  const allRowIds = rows.map((p) => p.id)
  const allChecked = allRowIds.length > 0 && allRowIds.every((id) => selIds.has(id))
  const toggleAll = () =>
    setSelIds((prev) => {
      const next = new Set(prev)
      if (allChecked) allRowIds.forEach((id) => next.delete(id))
      else allRowIds.forEach((id) => next.add(id))
      return next
    })

  const bulkApply = async (mode) => {
    const qty = Math.max(0, Math.floor(Number(bulkQty) || 0))
    if (!qty || !selIds.size) return
    setBulkBusy(true)
    try {
      for (const p of allProducts.filter((x) => selIds.has(x.id))) {
        const target = mode === 'set' ? qty : stockOf(p) + qty
        await setStock(p, target, { silent: true })
      }
      toast(t('admin.inventory.bulkDone', { count: selIds.size, qty }))
      setSelIds(new Set())
      setBulkQty('')
    } finally {
      setBulkBusy(false)
    }
  }
  const dispatchStats = {
    count: dispatches.length,
    pieces: dispatches.reduce((s, d) => s + (d.pieces || 0), 0),
    value: dispatches.reduce((s, d) => s + (Number(d.total) || 0), 0)
  }

  return (
    <div>
      <SectionTitle title={t('admin.inventory.title')} subtitle={t('admin.inventory.subtitle')} />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
        <Stat icon="box" label={t('admin.inventory.units')} value={global.units.toLocaleString()} color="bg-midnight-800" />
        <Stat icon="wallet" label={t('admin.inventory.value')} value={formatPrice(global.value)} color="bg-emerald-600" />
        <Stat icon="tag" label={t('admin.inventory.skus')} value={allProducts.length} color="bg-brand-600" />
        <Stat icon="info" label={t('admin.inventory.low')} value={global.low} color="bg-amber-500" />
        <Stat icon="close" label={t('admin.inventory.out')} value={global.out} color="bg-red-600" />
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1 rounded-2xl bg-slate-100 p-1 w-fit mb-5">
        {[
          ['stock', 'box', t('admin.inventory.tabStock')],
          ['dispatches', 'truck', t('admin.inventory.tabDispatches', { count: dispatchStats.count })],
          ['log', 'chart', t('admin.inventory.tabLog')]
        ].map(([k, icon, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              tab === k ? 'bg-white text-midnight-900 shadow-sm' : 'text-slate-500 hover:text-midnight-900'
            }`}
          >
            <Icon name={icon} size={14} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'stock' && (<>
      {/* Stock health bar */}
      <Card className="mb-6" bodyClass="py-4">
        <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
          <p className="text-sm font-bold text-midnight-900 flex items-center gap-2">
            <Icon name="chart" size={15} /> {t('admin.inventory.health')} — {selected.name}
          </p>
          {global.deficit > 0 && (
            <Badge tone="amber">{t('admin.inventory.totalDeficit', { count: global.deficit })}</Badge>
          )}
        </div>
        <div className="flex h-3 rounded-full overflow-hidden bg-slate-100">
          <div className="bg-emerald-500 transition-all" style={{ width: `${healthPct(statusCounts.ok)}%` }} />
          <div className="bg-amber-400 transition-all" style={{ width: `${healthPct(statusCounts.low)}%` }} />
          <div className="bg-red-500 transition-all" style={{ width: `${healthPct(statusCounts.out)}%` }} />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-emerald-500" />{t('admin.inventory.ok')} — {statusCounts.ok} ({healthPct(statusCounts.ok)}%)</span>
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-amber-400" />{t('admin.inventory.low')} — {statusCounts.low} ({healthPct(statusCounts.low)}%)</span>
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-red-500" />{t('admin.inventory.out')} — {statusCounts.out} ({healthPct(statusCounts.out)}%)</span>
        </div>
      </Card>

      {/* المستودعات — قسم لكل تصنيف */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 mb-6">
        {warehouses.map((w) => {
          const m = minFor(w.id === 'all' ? 'all' : w.id)
          const s = stats(w.items, m)
          const active = wh === w.id
          const healthy = s.skus ? Math.round(((s.skus - s.low - s.out) / s.skus) * 100) : 100
          return (
            <button
              key={w.id}
              onClick={() => { setWh(w.id); setStatusFilter('all') }}
              className={`rounded-2xl border p-4 text-start transition-all ${
                active ? 'border-brand-600 bg-brand-50 shadow-soft' : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-soft'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                {w.image ? (
                  <img src={w.image} alt="" className="h-11 w-11 rounded-full object-cover ring-1 ring-slate-200" />
                ) : (
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full ${active ? 'bg-brand-600 text-white' : 'bg-midnight-50 text-midnight-700'}`}>
                    <Icon name={w.id === 'none' ? 'tag' : 'box'} size={18} />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold text-midnight-900 truncate">{w.name}</p>
                  <p className="text-[10px] text-slate-400">{s.skus} {t('admin.inventory.products')} · {s.units} {t('admin.inventory.unitsShort')}</p>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-2.5">
                <div className={`h-full rounded-full ${healthy > 60 ? 'bg-emerald-500' : healthy > 30 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${healthy}%` }} />
              </div>
              <div className="flex items-center gap-2 flex-wrap text-[10px]">
                {s.out > 0 && <Badge tone="red">{t('admin.inventory.outShort')}: {s.out}</Badge>}
                {s.deficit > 0 && <Badge tone="amber">{t('admin.inventory.deficitShort')}: {s.deficit}</Badge>}
                {s.out === 0 && s.deficit === 0 && <Badge tone="green">{t('admin.inventory.ok')}</Badge>}
              </div>
            </button>
          )
        })}
      </div>

      <Card
        title={selected.name}
        subtitle={`${sel.skus} ${t('admin.inventory.products')} · ${sel.units} ${t('admin.inventory.unitsShort')} · ${formatPrice(sel.value)}`}
        actions={
          <div className="flex items-end gap-2 flex-wrap">
            <Field label={t('admin.inventory.minStock')} hint={t('admin.inventory.minStockHint')} className="w-24">
              <TextInput type="number" min="0" value={min} onChange={(e) => setMin(isAll ? 'all' : selected.id, e.target.value)} />
            </Field>
            <Button variant="outline" size="sm" onClick={restockDeficit} disabled={!deficitItems.length}>
              <Icon name="refresh" size={14} /> {t('admin.inventory.restockDeficit', { count: deficitItems.length })}
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Icon name="download" size={14} /> CSV
            </Button>
          </div>
        }
      >
        {/* Bulk actions */}
        {selIds.size > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3">
            <span className="text-xs font-bold text-brand-700">{t('admin.inventory.selected', { count: selIds.size })}</span>
            <input
              type="number"
              min="0"
              value={bulkQty}
              onChange={(e) => setBulkQty(e.target.value)}
              placeholder={t('admin.inventory.bulkQty')}
              className="w-24 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-bold text-center outline-none focus:border-brand-400"
            />
            <Button size="sm" disabled={bulkBusy || !bulkQty} onClick={() => bulkApply('set')}>
              {t('admin.inventory.bulkSet')}
            </Button>
            <Button variant="outline" size="sm" disabled={bulkBusy || !bulkQty} onClick={() => bulkApply('add')}>
              <Icon name="plus" size={13} /> {t('admin.inventory.bulkAdd')}
            </Button>
            <button onClick={() => { setSelIds(new Set()); setBulkQty('') }} className="ms-auto text-xs font-semibold text-slate-500 hover:text-red-600">
              {t('admin.inventory.clearSel')}
            </button>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex items-center gap-3 flex-wrap mb-4">
          <SearchInput value={q} onChange={setQ} placeholder={t('admin.inventory.searchProduct')} />
          <div className="flex items-center gap-1 rounded-xl bg-slate-50 p-1">
            {[['all', null], ['ok', 'emerald'], ['low', 'amber'], ['out', 'red']].map(([k]) => (
              <button
                key={k}
                onClick={() => setStatusFilter(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === k ? 'bg-white text-midnight-900 shadow-sm' : 'text-slate-500 hover:text-midnight-900'
                }`}
              >
                {k === 'all' ? t('admin.inventory.all') : t(`admin.inventory.${k}`)}
              </button>
            ))}
          </div>
          <Select value={sort} onChange={(e) => setSort(e.target.value)} className="ms-auto !w-auto text-xs">
            <option value="deficit">{t('admin.inventory.sortDeficit')}</option>
            <option value="stockAsc">{t('admin.inventory.sortStockAsc')}</option>
            <option value="valueDesc">{t('admin.inventory.sortValue')}</option>
            <option value="name">{t('admin.inventory.sortName')}</option>
          </Select>
        </div>

        {rows.length === 0 ? (
          <Empty icon="box" title={t('admin.inventory.empty')} />
        ) : (
          <Table
            head={[
              <button key="all" onClick={toggleAll} className={`flex h-4 w-4 items-center justify-center rounded border ${allChecked ? 'bg-brand-600 border-brand-600 text-white' : 'border-slate-300'}`} aria-label={t('admin.inventory.selectAll')}>
                {allChecked && <Icon name="check" size={10} />}
              </button>,
              t('admin.inventory.product'),
              t('admin.inventory.category'),
              t('admin.common.price'),
              t('admin.inventory.available'),
              t('admin.inventory.salesDays'),
              t('admin.inventory.deficit'),
              t('admin.inventory.status'),
              t('admin.inventory.value')
            ]}
          >
            {rows.map((p) => {
              const m = productMin(p)
              const st = statusOf(p, m)
              const deficit = Math.max(0, m - stockOf(p))
              const s7 = sales[p.id]?.d7 || 0
              const dl = daysLeft(p)
              const cat = cats.find((c) => c.id === p.category)
              const maxBar = Math.max(m * 2, stockOf(p), 1)
              return (
                <tr key={p.id} className={`transition-colors ${st.key === 'out' ? 'bg-red-50/50' : st.key === 'low' ? 'bg-amber-50/40' : 'hover:bg-slate-50/60'}`}>
                  <td className="px-2 py-3">
                    <button
                      onClick={() => toggleSel(p.id)}
                      className={`flex h-4 w-4 items-center justify-center rounded border ${selIds.has(p.id) ? 'bg-brand-600 border-brand-600 text-white' : 'border-slate-300'}`}
                      aria-label={t('admin.inventory.selectAll')}
                    >
                      {selIds.has(p.id) && <Icon name="check" size={10} />}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 min-w-48">
                      <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-100" />
                      <div className="min-w-0">
                        <p className="font-semibold text-midnight-900 truncate max-w-56">{p.name}</p>
                        <p className="text-[10px] font-mono font-bold text-slate-500" dir="ltr">{skuFor(p)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{cat ? catName(cat, t) : '—'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setStock(p, stockOf(p) - 1)}
                        disabled={stockOf(p) <= 0}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-brand-400 hover:text-brand-600 disabled:opacity-30"
                      >
                        <Icon name="minus" size={13} />
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={stockOf(p)}
                        onChange={(e) => setStock(p, e.target.value)}
                        className="w-14 rounded-lg border border-slate-200 px-2 py-1.5 text-center text-sm font-bold text-midnight-900 outline-none focus:border-brand-400"
                      />
                      <button
                        onClick={() => setStock(p, stockOf(p) + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-brand-400 hover:text-brand-600"
                      >
                        <Icon name="plus" size={13} />
                      </button>
                      <div className="hidden xl:block w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full rounded-full ${st.key === 'out' ? 'bg-red-500' : st.key === 'low' ? 'bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (stockOf(p) / maxBar) * 100)}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <p className="text-xs font-bold text-midnight-900">{s7 > 0 ? `×${s7}` : '—'}</p>
                    <p className={`text-[10px] font-semibold ${dl != null && dl <= 7 ? 'text-red-600' : dl != null && dl <= 14 ? 'text-amber-600' : 'text-slate-400'}`}>
                      {dl == null ? t('admin.inventory.noSales') : dl === 0 ? t('admin.inventory.stockoutSoon') : t('admin.inventory.daysLeft', { count: dl })}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {deficit > 0 ? (
                      <button onClick={() => setStock(p, m)} className="group flex items-center gap-1 font-bold text-red-600 hover:text-red-700" title={t('admin.inventory.restockToMin')}>
                        -{deficit}
                        <Icon name="refresh" size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={st.tone}>{t(`admin.inventory.${st.key}`)}</Badge>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">{formatPrice(stockOf(p) * (Number(p.price) || 0))}</td>
                </tr>
              )
            })}
          </Table>
        )}
      </Card>
      </>)}

      {/* صادر المخزون — سندات الصرف */}
      {tab === 'dispatches' && (
        <Card
          title={t('admin.inventory.dispatches')}
          subtitle={t('admin.dispatch.count', { count: dispatchStats.count }) + ` · ${dispatchStats.pieces} ${t('admin.inventory.unitsShort')} · ${t('admin.dispatch.totalValue')}: ${formatPrice(dispatchStats.value)}`}
        >
          {dispatches.length === 0 ? (
            <div className="py-10 text-center">
              <Icon name="truck" size={36} className="mx-auto text-slate-200 mb-3" />
              <p className="text-sm text-slate-400">{t('admin.dispatch.empty')}</p>
            </div>
          ) : (
            <div className="max-h-[560px] overflow-y-auto space-y-2 pe-1">
              {dispatches.map((d) => (
                <div key={d.id} className="flex items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-2.5 hover:border-emerald-200 transition-colors">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Icon name="truck" size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-midnight-900 font-mono" dir="ltr">#{String(d.orderId).slice(0, 12).toUpperCase()}</p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {d.customer?.name || d.customer?.email || '—'} · {d.pieces} {t('admin.inventory.unitsShort')} · {formatDate(d.date)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-midnight-900 whitespace-nowrap">{formatPrice(d.total)}</span>
                  <button
                    onClick={() => setDispatchView(d)}
                    className="flex items-center gap-1.5 rounded-lg bg-midnight-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-midnight-800 transition-colors"
                  >
                    <Icon name="printer" size={12} /> {t('admin.dispatch.print')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* حركات المخزون — سجل كامل */}
      {tab === 'log' && (
        <Card title={t('admin.inventory.movements')} subtitle={t('admin.inventory.movementsHint')}>
          {log.length === 0 ? (
            <div className="py-10 text-center">
              <Icon name="chart" size={36} className="mx-auto text-slate-200 mb-3" />
              <p className="text-sm text-slate-400">{t('admin.inventory.logEmpty')}</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-2">
              {log.map((e) => (
                <div key={e.id} className="flex items-center gap-3 rounded-xl border border-slate-50 px-3.5 py-2.5">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${e.delta > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                    <Icon name={e.delta > 0 ? 'plus' : 'minus'} size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-midnight-900 truncate">{e.name}</p>
                    <p className="text-[10px] text-slate-400">{new Date(e.at).toLocaleString()}</p>
                  </div>
                  <div className="text-end shrink-0">
                    <p className={`text-xs font-bold ${e.delta > 0 ? 'text-emerald-600' : 'text-red-600'}`}>{e.delta > 0 ? '+' : ''}{e.delta}</p>
                    <p className="text-[10px] text-slate-400">→ {e.stock}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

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
