import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Field, TextInput, Textarea, Button, Toggle, Badge, Stat, Bar, Empty, inputClass } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import { defaultSiteData } from '../../data/siteDefaults.js'
import { skuFor } from '../../utils/helpers.js'
import { Link } from 'react-router-dom'

const POSITIVE_WORDS = [
  'love', 'loved', 'great', 'excellent', 'amazing', 'perfect', 'beautiful', 'flawless', 'superb', 'wonderful',
  'fantastic', 'good', 'best', 'happy', 'recommend', 'impeccable', 'gorgeous', 'stunning',
  'ممتاز', 'ممتازة', 'رائع', 'رائعة', 'جميل', 'جميلة', 'مذهل', 'أحب', 'احب', 'سعيد', 'مثالي', 'شكرا',
  'سريع', 'أفضل', 'افضل', 'ممتازه', 'خدمة رائعة', 'تعامل راقي', 'انصح', 'أنصح'
]

const NEGATIVE_WORDS = [
  'bad', 'terrible', 'awful', 'worst', 'hate', 'disappointed', 'broken', 'late', 'never', 'poor', 'issue',
  'problem', 'refund', 'charged', 'scam', 'fake', 'slow', 'rude',
  'سيئ', 'سيئة', 'مؤسف', 'متأخر', 'مشكلة', 'غاضب', 'أسوأ', 'اسوأ', 'زعلان', 'مكسور', 'مزيف', 'تأخر',
  'لم يصل', 'لم تصل', 'سيء', 'خايب', 'مخيب', 'استرداد'
]

function sentimentScore(text, rating) {
  const norm = String(text || '').toLowerCase()
  let score = 0
  for (const w of POSITIVE_WORDS) if (norm.includes(w)) score += 1
  for (const w of NEGATIVE_WORDS) if (norm.includes(w)) score -= 1
  if (rating >= 4) score += 1
  else if (rating && rating <= 2) score -= 1
  return score
}

function orderTotal(o) {
  if (typeof o.total === 'number') return o.total
  if (typeof o.subtotal === 'number') return o.subtotal
  return (o.items || []).reduce((s, i) => s + (i.product?.price || i.price || 0) * (i.qty || 1), 0)
}

function SettingRow({ icon, title, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-100 bg-white hover:border-brand-200 hover:shadow-soft transition-all">
      <div className="flex items-center gap-3 min-w-0">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${checked ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
          <Icon name={icon} size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-midnight-900">{title}</p>
          {hint && <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{hint}</p>}
        </div>
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  )
}

export default function AI() {
  const { t, i18n } = useTranslation()
  const { siteData, updateSite, toast, reviews, tickets, orders, users, products, formatPrice } = useStore()
  const ai = siteData.ai || {}
  const [tab, setTab] = useState('assistant')
  const [fraudFilter, setFraudFilter] = useState('all')

  const setAi = (patch) => updateSite((prev) => ({ ...prev, ai: { ...prev.ai, ...patch } }))

  const suggestions = ai.suggestions || []
  const faqs = ai.faqs || []
  const [newSuggestion, setNewSuggestion] = useState('')

  const setFaq = (id, patch) => setAi({ faqs: faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)) })
  const addFaq = () => setAi({ faqs: [...faqs, { id: `f${Date.now()}`, q: '', a: '' }] })
  const removeFaq = (id) => setAi({ faqs: faqs.filter((f) => f.id !== id) })

  const restoreDefaults = () => {
    setAi({ ...(defaultSiteData.ai || {}) })
    toast(t('admin.common.saved'))
  }

  // ---- Sentiment analysis ----
  const sentiment = useMemo(() => {
    const analyzedReviews = (reviews || []).map((r) => ({
      ...r,
      score: sentimentScore(r.comment, r.rating)
    }))
    const analyzedTickets = (tickets || []).map((tk) => ({
      ...tk,
      score: sentimentScore((tk.messages || []).join(' '))
    }))
    const pos = analyzedReviews.filter((r) => r.score > 0).length
    const neg = analyzedReviews.filter((r) => r.score < 0).length
    const neu = analyzedReviews.length - pos - neg
    const angryTickets = analyzedTickets.filter((tk) => tk.score < 0 && tk.status !== 'closed')
    const total = analyzedReviews.length || 1
    return {
      analyzedReviews, analyzedTickets, pos, neg, neu, angryTickets,
      dist: { pos: Math.round((pos / total) * 100), neu: Math.round((neu / total) * 100), neg: Math.round((neg / total) * 100) }
    }
  }, [reviews, tickets])

  // ---- Behavior analysis ----
  const behavior = useMemo(() => {
    const list = orders || []
    const totals = list.map(orderTotal)
    const revenue = totals.reduce((s, v) => s + v, 0)
    const avgOrder = list.length ? revenue / list.length : 0

    const byEmail = {}
    for (const o of list) {
      const email = (o.email || 'guest').toLowerCase()
      byEmail[email] = byEmail[email] || { count: 0, total: 0 }
      byEmail[email].count += 1
      byEmail[email].total += orderTotal(o)
    }
    const repeat = Object.values(byEmail).filter((c) => c.count > 1).length

    const catCount = {}
    const weekday = new Array(7).fill(0)
    for (const o of list) {
      for (const item of o.items || []) {
        const cat = item.product?.category || item.category
        if (cat) catCount[cat] = (catCount[cat] || 0) + (item.qty || 1)
      }
      const d = new Date(o.date)
      if (!isNaN(d)) weekday[d.getDay()] += 1
    }
    const topCats = Object.entries(catCount).sort((a, b) => b[1] - a[1]).slice(0, 6)
    const maxCat = topCats[0]?.[1] || 1
    const maxDay = Math.max(...weekday, 1)
    const bestDay = weekday.indexOf(Math.max(...weekday))

    const topCustomers = (users || [])
      .filter((u) => (u.spent || 0) > 0)
      .sort((a, b) => (b.spent || 0) - (a.spent || 0))
      .slice(0, 5)

    const insights = []
    if (repeat > 0) insights.push({ icon: 'refresh', key: 'repeat', value: repeat })
    const pendingReviews = (reviews || []).filter((r) => r.status === 'pending').length
    if (pendingReviews) insights.push({ icon: 'star', key: 'pendingReviews', value: pendingReviews })
    const openTickets = (tickets || []).filter((tk) => tk.status === 'open').length
    if (openTickets) insights.push({ icon: 'chat', key: 'openTickets', value: openTickets })
    const lowStock = (products || []).filter((p) => (p.stock ?? 0) <= (siteData.settings?.lowStockThreshold || 50)).length
    if (lowStock) insights.push({ icon: 'box', key: 'lowStock', value: lowStock })

    return { count: list.length, revenue, avgOrder, repeat, byEmail, topCats, maxCat, topCustomers, insights, weekday, maxDay, bestDay }
  }, [orders, users, reviews, tickets, products, siteData.settings])

  // ---- Fraud detection ----
  const fraud = useMemo(() => {
    const threshold = Number(ai.fraudThreshold) > 0 ? Number(ai.fraudThreshold) : Math.max(2000, behavior.avgOrder * 3)
    const flags = []
    const list = orders || []

    const byEmailDay = {}
    for (const o of list) {
      const email = (o.email || 'guest').toLowerCase()
      const day = String(o.date || '').slice(0, 10)
      const key = `${email}|${day}`
      byEmailDay[key] = byEmailDay[key] || { count: 0, orders: [] }
      byEmailDay[key].count += 1
      byEmailDay[key].orders.push(o)
    }

    for (const o of list) {
      const total = orderTotal(o)
      const email = (o.email || '').toLowerCase()
      const day = String(o.date || '').slice(0, 10)

      if (total > threshold) {
        flags.push({ id: `hv-${o.id}`, severity: 'high', reason: 'highValue', order: o, detail: total })
      }
      if (byEmailDay[`${email}|${day}`]?.count >= 3) {
        flags.push({ id: `burst-${o.id}`, severity: 'medium', reason: 'orderBurst', order: o, detail: byEmailDay[`${email}|${day}`].count })
      }
      const u = (users || []).find((x) => x.email?.toLowerCase() === email)
      if (u) {
        const joined = new Date(u.joined)
        const ordered = new Date(o.date)
        const days = (ordered - joined) / 86400000
        if (days >= 0 && days < 7 && total > threshold * 0.5) {
          flags.push({ id: `new-${o.id}`, severity: 'medium', reason: 'newAccountHighOrder', order: o, detail: Math.round(days) })
        }
        if (u.status === 'suspended') {
          flags.push({ id: `susp-${o.id}`, severity: 'high', reason: 'suspendedUser', order: o, detail: u.name })
        }
      }
      if (o.status === 'cancelled' && total > threshold * 0.5) {
        flags.push({ id: `cxl-${o.id}`, severity: 'low', reason: 'cancelledHighValue', order: o, detail: total })
      }
    }

    const seen = new Set()
    const unique = flags.filter((f) => (seen.has(f.id) ? false : seen.add(f.id)))
    const high = unique.filter((f) => f.severity === 'high').length
    const medium = unique.filter((f) => f.severity === 'medium').length
    return { flags: unique, high, medium, threshold }
  }, [orders, users, ai.fraudThreshold, behavior.avgOrder])

  const weekdayNames = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(i18n.language, { weekday: 'short' })
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 7 + i)))
  }, [i18n.language])

  // ---- Inventory forecast: sales velocity -> days until stockout ----
  const FORECAST_DAYS = 30
  const forecast = useMemo(() => {
    const sold = {}
    const lastSold = {}
    for (const o of orders || []) {
      if (o.status === 'cancelled') continue
      const d = new Date(o.date)
      for (const it of o.items || []) {
        const pid = it.product?.id || it.id
        if (!pid) continue
        sold[pid] = (sold[pid] || 0) + (it.qty || 1)
        if (!lastSold[pid] || d > lastSold[pid]) lastSold[pid] = d
      }
    }
    const rows = (products || []).map((p) => {
      const stock = Number(p.stock) || 0
      const soldQty = sold[p.id] || 0
      const dailyRate = soldQty / FORECAST_DAYS
      const daysLeft = dailyRate > 0 ? Math.floor(stock / dailyRate) : stock > 0 ? Infinity : 0
      const urgency = stock === 0 ? 'out' : daysLeft <= 7 ? 'critical' : daysLeft <= 21 ? 'warning' : 'ok'
      const suggested = dailyRate > 0 ? Math.max(0, Math.ceil(dailyRate * FORECAST_DAYS) - stock) : 0
      return { p, stock, soldQty, dailyRate, daysLeft, urgency, suggested, lastSold: lastSold[p.id] }
    })
    const rank = { out: 0, critical: 1, warning: 2, ok: 3 }
    rows.sort((a, b) => rank[a.urgency] - rank[b.urgency] || a.daysLeft - b.daysLeft)
    const counts = { out: 0, critical: 0, warning: 0, ok: 0 }
    rows.forEach((r) => counts[r.urgency]++)
    const dormant = rows.filter((r) => r.soldQty === 0 && r.stock > 0)
    return { rows, counts, dormant }
  }, [orders, products])

  // ---- Unified executive insights: every signal in one feed ----
  const insights = useMemo(() => {
    const feed = []
    if (fraud.high) {
      feed.push({ icon: 'shield', tone: 'red', key: 'fraudHigh', value: fraud.high, to: null })
    }
    const stockout = forecast.counts.out + forecast.counts.critical
    if (stockout) {
      feed.push({ icon: 'box', tone: 'red', key: 'stockout', value: stockout, to: '/admin/inventory' })
    }
    if (forecast.counts.warning) {
      feed.push({ icon: 'clock', tone: 'amber', key: 'forecastWarn', value: forecast.counts.warning, to: '/admin/inventory' })
    }
    if (forecast.dormant.length) {
      const value = forecast.dormant.reduce((s, r) => s + r.stock * (r.p.price || 0), 0)
      feed.push({ icon: 'bag', tone: 'gray', key: 'dormant', value: forecast.dormant.length, detail: formatPrice(value), to: '/admin/inventory' })
    }
    if (sentiment.angryTickets.length) {
      feed.push({ icon: 'chat', tone: 'amber', key: 'angryTickets', value: sentiment.angryTickets.length, to: '/admin/tickets' })
    }
    const pendingReviews = (reviews || []).filter((r) => r.status === 'pending').length
    if (pendingReviews) {
      feed.push({ icon: 'star', tone: 'gray', key: 'pendingReviews', value: pendingReviews, to: '/admin/reviews' })
    }
    if (behavior.repeat) {
      feed.push({ icon: 'refresh', tone: 'green', key: 'repeatCustomers', value: behavior.repeat, to: '/admin/users' })
    }
    if (behavior.bestDay >= 0 && behavior.weekday[behavior.bestDay] > 0) {
      feed.push({ icon: 'chart', tone: 'blue', key: 'bestDay', value: weekdayNames?.[behavior.bestDay], to: '/admin/analytics' })
    }
    return feed
  }, [fraud, forecast, sentiment, reviews, behavior, weekdayNames])

  const tabs = [
    { key: 'assistant', icon: 'sparkle', label: t('admin.ai.tabs.assistant') },
    { key: 'insights', icon: 'zap', label: t('admin.ai.tabs.insights') },
    { key: 'forecast', icon: 'box', label: t('admin.ai.tabs.forecast') },
    { key: 'sentiment', icon: 'heart', label: t('admin.ai.tabs.sentiment') },
    { key: 'behavior', icon: 'chart', label: t('admin.ai.tabs.behavior') },
    { key: 'fraud', icon: 'shield', label: t('admin.ai.tabs.fraud') }
  ]

  const severityTone = { high: 'red', medium: 'amber', low: 'gray' }
  const sentimentTone = (s) => (s > 0 ? 'green' : s < 0 ? 'red' : 'gray')
  const fraudFiltered = fraudFilter === 'all' ? fraud.flags : fraud.flags.filter((f) => f.severity === fraudFilter)
  const online = ai.enabled !== false

  return (
    <div>
      <SectionTitle title={t('admin.ai.title')} subtitle={t('admin.ai.subtitle')} />

      {/* Segmented tabs */}
      <div className="inline-flex flex-wrap gap-1 p-1.5 mb-6 rounded-2xl bg-white border border-slate-100 shadow-soft">
        {tabs.map((tb) => (
          <button
            key={tb.key}
            onClick={() => setTab(tb.key)}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${tab === tb.key ? 'text-white' : 'text-slate-500 hover:text-midnight-900'}`}
          >
            {tab === tb.key && (
              <motion.span layoutId="aiTab" className="absolute inset-0 rounded-xl bg-midnight-900" transition={{ type: 'spring', duration: 0.45 }} />
            )}
            <Icon name={tb.icon} size={15} className="relative" />
            <span className="relative">{tb.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>

      {tab === 'assistant' && (
        <>
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <Card
                title={t('admin.ai.assistant')}
                subtitle={t('admin.ai.assistantSub')}
                actions={<Badge tone={online ? 'green' : 'gray'}>{online ? t('admin.common.enabled') : t('admin.common.disabled')}</Badge>}
              >
                <div className="space-y-4">
                  <SettingRow
                    icon="sparkle"
                    title={t('admin.ai.enabled')}
                    hint={t('admin.ai.enabledHint')}
                    checked={online}
                    onChange={(v) => setAi({ enabled: v })}
                  />
                  <Field label={t('admin.ai.name')}>
                    <TextInput value={ai.name || ''} onChange={(e) => setAi({ name: e.target.value })} />
                  </Field>
                  <Field label={t('admin.ai.welcome')} hint={t('admin.ai.welcomeHint')}>
                    <Textarea rows={3} value={ai.welcome || ''} onChange={(e) => setAi({ welcome: e.target.value })} />
                  </Field>
                  <SettingRow
                    icon="whatsapp"
                    title={t('admin.ai.whatsappFallback')}
                    hint={t('admin.ai.whatsappFallbackHint')}
                    checked={ai.whatsappFallback !== false}
                    onChange={(v) => setAi({ whatsappFallback: v })}
                  />
                </div>
              </Card>

              <Card title={t('admin.ai.display')} subtitle={t('admin.ai.displayHint')}>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <Icon name="layoutGrid" size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-midnight-900">{t('admin.ai.position')}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{t('admin.ai.positionHint')}</p>
                      </div>
                    </div>
                    <div className="flex rounded-xl border border-slate-200 p-1 gap-1 shrink-0">
                      {['end', 'start'].map((p) => (
                        <button
                          key={p}
                          onClick={() => setAi({ position: p })}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${(ai.position || 'end') === p ? 'bg-midnight-900 text-white' : 'text-slate-500 hover:text-midnight-900'}`}
                        >
                          {t(`admin.ai.position_${p}`)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <SettingRow
                    icon="chat"
                    title={t('admin.ai.showSuggestions')}
                    hint={t('admin.ai.showSuggestionsHint')}
                    checked={ai.showSuggestions !== false}
                    onChange={(v) => setAi({ showSuggestions: v })}
                  />
                  <div className="p-4 rounded-2xl border border-slate-100">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                          <Icon name="zap" size={18} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-midnight-900">{t('admin.ai.autoOpen')}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{t('admin.ai.autoOpenHint')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="number"
                          min={0}
                          max={120}
                          value={ai.autoOpenDelay ?? 0}
                          onChange={(e) => setAi({ autoOpenDelay: Number(e.target.value) })}
                          className={`${inputClass} w-20 text-center font-bold`}
                        />
                        <span className="text-xs font-semibold text-slate-400">{t('admin.ai.seconds')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <Card title={t('admin.ai.suggestions')} subtitle={t('admin.ai.suggestionsHint')}>
                <div className="space-y-2">
                  {suggestions.map((s, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <TextInput
                        value={s}
                        onChange={(e) => setAi({ suggestions: suggestions.map((x, xi) => (xi === i ? e.target.value : x)) })}
                      />
                      <button
                        onClick={() => setAi({ suggestions: suggestions.filter((_, xi) => xi !== i) })}
                        className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 shrink-0"
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    <TextInput
                      value={newSuggestion}
                      onChange={(e) => setNewSuggestion(e.target.value)}
                      placeholder={t('admin.ai.newSuggestion')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newSuggestion.trim()) {
                          setAi({ suggestions: [...suggestions, newSuggestion.trim()] })
                          setNewSuggestion('')
                        }
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={() => {
                        if (!newSuggestion.trim()) return
                        setAi({ suggestions: [...suggestions, newSuggestion.trim()] })
                        setNewSuggestion('')
                      }}
                    >
                      <Icon name="plus" size={14} /> {t('admin.common.add')}
                    </Button>
                  </div>
                </div>
              </Card>

              <Card
                title={t('admin.ai.preview')}
                subtitle={t('admin.ai.previewSub')}
                actions={
                  <Button variant="ghost" size="sm" onClick={restoreDefaults} title={t('admin.ai.restoreDefaults')}>
                    <Icon name="refresh" size={14} /> {t('admin.ai.restoreDefaults')}
                  </Button>
                }
              >
                <div className="rounded-2xl border border-slate-100 overflow-hidden">
                  <div className="flex items-center gap-3 bg-midnight-900 px-4 py-3">
                    <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Icon name="sparkle" size={14} />
                      <span className="absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-midnight-900" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{ai.name || t('chat.assistantName')}</p>
                      <p className="text-[10px] text-emerald-300">{t('admin.ai.online')}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 space-y-3">
                    <div className="max-w-[85%] rounded-2xl rounded-bs-sm bg-white border border-slate-100 px-3.5 py-2.5 text-sm text-slate-700 shadow-sm">
                      {ai.welcome || t('chat.welcome')}
                    </div>
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-be-sm bg-brand-600 px-3.5 py-2.5 text-sm text-white shadow-sm">
                        {t('admin.ai.sampleQuestion')}
                      </div>
                    </div>
                    <div className="max-w-[60%] rounded-2xl rounded-bs-sm bg-white border border-slate-100 px-4 py-3 shadow-sm">
                      <span className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <motion.span
                            key={i}
                            className="h-1.5 w-1.5 rounded-full bg-slate-400"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
                          />
                        ))}
                      </span>
                    </div>
                    {ai.showSuggestions !== false && (
                      <div className="flex flex-wrap gap-1.5">
                        {suggestions.slice(0, 3).map((s, i) => (
                          <span key={i} className="rounded-full border border-brand-200 bg-brand-50 text-brand-700 px-3 py-1 text-xs font-semibold">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <div className="mt-6">
            <Card
              title={t('admin.ai.faqs')}
              subtitle={t('admin.ai.faqsHint')}
              actions={<Button variant="outline" size="sm" onClick={addFaq}><Icon name="plus" size={14} /> {t('admin.ai.addFaq')}</Button>}
            >
              <div className="grid lg:grid-cols-2 gap-4">
                {faqs.map((f, i) => (
                  <div key={f.id} className="border border-slate-100 rounded-2xl p-4 space-y-3 bg-white hover:border-brand-200 hover:shadow-soft transition-all">
                    <div className="flex items-center justify-between">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-midnight-900 text-white text-[11px] font-bold">{i + 1}</span>
                      <button onClick={() => removeFaq(f.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600">
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                    <Field label={t('admin.ai.faqQ')} hint={t('admin.ai.faqQHint')}>
                      <TextInput value={f.q} onChange={(e) => setFaq(f.id, { q: e.target.value })} />
                    </Field>
                    <Field label={t('admin.ai.faqA')}>
                      <Textarea rows={2} value={f.a} onChange={(e) => setFaq(f.id, { a: e.target.value })} />
                    </Field>
                  </div>
                ))}
              </div>
              {faqs.length === 0 && <p className="text-sm text-slate-400 text-center py-4">{t('admin.ai.noFaqs')}</p>}
            </Card>
          </div>
        </>
      )}

      {tab === 'sentiment' && (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <Stat icon="star" label={t('admin.ai.sent.positive')} value={sentiment.pos} color="bg-emerald-600" hint={t('admin.ai.sent.ofReviews', { count: reviews.length })} />
            <Stat icon="minus" label={t('admin.ai.sent.neutral')} value={sentiment.neu} color="bg-slate-400" />
            <Stat icon="info" label={t('admin.ai.sent.negative')} value={sentiment.neg} color="bg-red-600" />
            <Stat icon="chat" label={t('admin.ai.sent.angryTickets')} value={sentiment.angryTickets.length} color="bg-amber-500" hint={t('admin.ai.sent.angryHint')} />
          </div>

          <Card title={t('admin.ai.sent.distribution')} subtitle={t('admin.ai.sent.distributionSub')} className="mb-6">
            <div className="flex h-4 rounded-full overflow-hidden bg-slate-100">
              {sentiment.dist.pos > 0 && <div className="bg-emerald-500 transition-all" style={{ width: `${sentiment.dist.pos}%` }} />}
              {sentiment.dist.neu > 0 && <div className="bg-slate-300 transition-all" style={{ width: `${sentiment.dist.neu}%` }} />}
              {sentiment.dist.neg > 0 && <div className="bg-red-500 transition-all" style={{ width: `${sentiment.dist.neg}%` }} />}
            </div>
            <div className="flex flex-wrap items-center gap-5 mt-3">
              {[
                { label: t('admin.ai.sent.positive'), pct: sentiment.dist.pos, dot: 'bg-emerald-500' },
                { label: t('admin.ai.sent.neutral'), pct: sentiment.dist.neu, dot: 'bg-slate-300' },
                { label: t('admin.ai.sent.negative'), pct: sentiment.dist.neg, dot: 'bg-red-500' }
              ].map((x) => (
                <span key={x.label} className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <span className={`h-2.5 w-2.5 rounded-full ${x.dot}`} />
                  {x.label} <span className="text-slate-400">{x.pct}%</span>
                </span>
              ))}
            </div>
          </Card>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card title={t('admin.ai.sent.reviews')} subtitle={t('admin.ai.sent.reviewsSub')}>
              <div className="space-y-2.5">
                {sentiment.analyzedReviews.map((r) => (
                  <div key={r.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-100">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-500 mt-0.5">
                      <Icon name="star" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-midnight-900 truncate">{r.author}</p>
                        <Badge tone={sentimentTone(r.score)}>
                          {r.score > 0 ? t('admin.ai.sent.positive') : r.score < 0 ? t('admin.ai.sent.negative') : t('admin.ai.sent.neutral')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{r.comment}</p>
                    </div>
                  </div>
                ))}
                {sentiment.analyzedReviews.length === 0 && <Empty icon="star" title={t('admin.ai.sent.empty')} />}
              </div>
            </Card>

            <Card title={t('admin.ai.sent.tickets')} subtitle={t('admin.ai.sent.ticketsSub')}>
              <div className="space-y-2.5">
                {sentiment.analyzedTickets.map((tk) => (
                  <div key={tk.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-100">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5 ${tk.score < 0 ? 'bg-red-50 text-red-500' : 'bg-midnight-50 text-midnight-700'}`}>
                      <Icon name="chat" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-midnight-900 truncate">{tk.subject}</p>
                        <Badge tone={sentimentTone(tk.score)}>
                          {tk.score > 0 ? t('admin.ai.sent.positive') : tk.score < 0 ? t('admin.ai.sent.negative') : t('admin.ai.sent.neutral')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{tk.customer} · {tk.status}</p>
                    </div>
                  </div>
                ))}
                {sentiment.analyzedTickets.length === 0 && <Empty icon="chat" title={t('admin.ai.sent.empty')} />}
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === 'behavior' && (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <Stat icon="cart" label={t('admin.ai.beh.totalOrders')} value={behavior.count} />
            <Stat icon="chart" label={t('admin.ai.beh.avgOrder')} value={formatPrice(behavior.avgOrder)} color="bg-emerald-600" />
            <Stat icon="refresh" label={t('admin.ai.beh.repeatCustomers')} value={behavior.repeat} color="bg-midnight-700" hint={t('admin.ai.beh.repeatHint')} />
            <Stat icon="user" label={t('admin.ai.beh.customers')} value={Object.keys(behavior.byEmail).length} color="bg-brand-600" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card title={t('admin.ai.beh.insights')} subtitle={t('admin.ai.beh.insightsSub')}>
              <div className="space-y-2.5">
                {behavior.insights.map((ins) => (
                  <div key={ins.key} className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-100">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 shrink-0">
                      <Icon name={ins.icon} size={18} />
                    </span>
                    <p className="text-sm text-slate-700">{t(`admin.ai.beh.insight_${ins.key}`, { count: ins.value })}</p>
                  </div>
                ))}
                {behavior.insights.length === 0 && <Empty icon="sparkle" title={t('admin.ai.beh.noInsights')} />}
              </div>
            </Card>

            <Card title={t('admin.ai.beh.topCategories')} subtitle={t('admin.ai.beh.topCategoriesSub')}>
              <div className="space-y-4">
                {behavior.topCats.map(([cat, count]) => (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-midnight-900">{t(`categories.${cat}`, { defaultValue: cat })}</span>
                      <span className="text-xs text-slate-400">{count}</span>
                    </div>
                    <Bar value={count} max={behavior.maxCat} />
                  </div>
                ))}
                {behavior.topCats.length === 0 && <Empty icon="chart" title={t('admin.ai.beh.noData')} />}
              </div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mt-6">
            <Card title={t('admin.ai.beh.weekdays')} subtitle={t('admin.ai.beh.weekdaysSub')}>
              <div className="flex items-end gap-2 h-40 pt-2">
                {behavior.weekday.map((count, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <span className={`text-[11px] font-bold ${count ? 'text-midnight-900' : 'text-slate-300'}`}>{count || ''}</span>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(4, (count / behavior.maxDay) * 100)}%` }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      className={`w-full max-w-[2.5rem] rounded-t-lg ${i === behavior.bestDay && count ? 'bg-brand-600' : 'bg-midnight-900/80'}`}
                    />
                    <span className="text-[10px] font-semibold text-slate-400">{weekdayNames[i]}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card title={t('admin.ai.beh.topCustomers')} subtitle={t('admin.ai.beh.topCustomersSub')}>
              <div className="space-y-2.5">
                {behavior.topCustomers.map((u, i) => (
                  <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-midnight-900 text-white text-xs font-bold">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-midnight-900 truncate">{u.name}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </div>
                    <div className="text-end">
                      <p className="text-sm font-bold text-brand-600">{formatPrice(u.spent || 0)}</p>
                      <p className="text-[11px] text-slate-400">{u.orders} {t('admin.users.orders')}</p>
                    </div>
                  </div>
                ))}
                {behavior.topCustomers.length === 0 && <Empty icon="user" title={t('admin.ai.beh.noData')} />}
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === 'insights' && (
        <>
          <Card
            title={t('admin.ai.ins.title')}
            subtitle={t('admin.ai.ins.subtitle')}
            actions={<Badge tone={insights.length ? 'amber' : 'green'}>{insights.length ? t('admin.ai.ins.signals', { count: insights.length }) : t('admin.ai.ins.allClear')}</Badge>}
          >
            <div className="space-y-2.5">
              {insights.map((ins) => {
                const tones = {
                  red: 'bg-red-50 text-red-600 border-red-100',
                  amber: 'bg-amber-50 text-amber-600 border-amber-100',
                  green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
                  blue: 'bg-midnight-50 text-midnight-700 border-midnight-100',
                  gray: 'bg-slate-50 text-slate-500 border-slate-100'
                }
                const row = (
                  <div className={`flex items-center gap-3.5 p-4 rounded-2xl border transition-all ${ins.to ? 'hover:shadow-soft hover:-translate-y-px' : ''} ${tones[ins.tone].split(' ')[2] || 'border-slate-100'}`}>
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[ins.tone]}`}>
                      <Icon name={ins.icon} size={19} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-midnight-900">{t(`admin.ai.ins.${ins.key}`, { count: ins.value })}</p>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{t(`admin.ai.ins.${ins.key}Hint`, { count: ins.value, detail: ins.detail })}</p>
                    </div>
                    {ins.to && <Icon name="chevronLeft" size={16} className="text-slate-300 rtl:rotate-180 shrink-0" />}
                  </div>
                )
                return ins.to ? <Link key={ins.key} to={ins.to} className="block">{row}</Link> : <div key={ins.key}>{row}</div>
              })}
              {insights.length === 0 && <Empty icon="sparkle" title={t('admin.ai.ins.allClear')} subtitle={t('admin.ai.ins.allClearSub')} />}
            </div>
          </Card>
        </>
      )}

      {tab === 'forecast' && (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <Stat icon="box" label={t('admin.ai.fc.out')} value={forecast.counts.out} color="bg-red-600" hint={t('admin.ai.fc.outHint')} />
            <Stat icon="info" label={t('admin.ai.fc.critical')} value={forecast.counts.critical} color="bg-red-500" hint={t('admin.ai.fc.criticalHint')} />
            <Stat icon="clock" label={t('admin.ai.fc.warning')} value={forecast.counts.warning} color="bg-amber-500" hint={t('admin.ai.fc.warningHint')} />
            <Stat icon="check" label={t('admin.ai.fc.ok')} value={forecast.counts.ok} color="bg-emerald-600" hint={t('admin.ai.fc.okHint')} />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <Card
              title={t('admin.ai.fc.list')}
              subtitle={t('admin.ai.fc.listSub', { days: FORECAST_DAYS })}
              actions={<Link to="/admin/inventory" className="text-xs font-semibold text-brand-600 hover:underline">{t('admin.ai.fc.openInventory')}</Link>}
              className="lg:col-span-2"
            >
              <div className="space-y-2.5">
                {forecast.rows.filter((r) => r.urgency !== 'ok' || r.soldQty > 0).slice(0, 12).map((r) => {
                  const urg = {
                    out: { bar: 'bg-red-500', tone: 'red', label: t('admin.ai.fc.out') },
                    critical: { bar: 'bg-red-500', tone: 'red', label: t('admin.ai.fc.critical') },
                    warning: { bar: 'bg-amber-500', tone: 'amber', label: t('admin.ai.fc.warning') },
                    ok: { bar: 'bg-emerald-500', tone: 'green', label: t('admin.ai.fc.ok') }
                  }[r.urgency]
                  const daysLabel = r.daysLeft === Infinity ? '∞' : r.daysLeft
                  return (
                    <div key={r.p.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100">
                      <img src={r.p.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-midnight-900 truncate">{r.p.name}</p>
                          <span className="font-mono text-[10px] text-slate-400 shrink-0" dir="ltr">{skuFor(r.p)}</span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 w-24 rounded-full bg-slate-100 overflow-hidden">
                            <div className={`h-full rounded-full ${urg.bar}`} style={{ width: r.daysLeft === Infinity ? '100%' : `${Math.min(100, (r.daysLeft / FORECAST_DAYS) * 100)}%` }} />
                          </div>
                          <span className="text-[11px] text-slate-500">
                            {t('admin.ai.fc.daysLeft', { days: daysLabel })} · {t('admin.ai.fc.sold', { count: r.soldQty })}
                          </span>
                        </div>
                      </div>
                      <div className="text-end shrink-0">
                        <Badge tone={urg.tone}>{urg.label}</Badge>
                        {r.suggested > 0 && (
                          <p className="mt-1 text-[11px] font-bold text-brand-600">{t('admin.ai.fc.suggest', { qty: r.suggested })}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
                {forecast.rows.length === 0 && <Empty icon="box" title={t('admin.ai.beh.noData')} />}
              </div>
            </Card>

            <Card title={t('admin.ai.fc.dormant')} subtitle={t('admin.ai.fc.dormantSub')}>
              <div className="space-y-2.5">
                {forecast.dormant.slice(0, 8).map((r) => (
                  <div key={r.p.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100">
                    <img src={r.p.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-midnight-900 truncate">{r.p.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {t('admin.ai.fc.dormantLine', { stock: r.stock, value: formatPrice(r.stock * (r.p.price || 0)) })}
                      </p>
                    </div>
                    <Badge tone="gray">{t('admin.ai.fc.dormantBadge')}</Badge>
                  </div>
                ))}
                {forecast.dormant.length === 0 && <Empty icon="sparkle" title={t('admin.ai.fc.noDormant')} />}
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === 'fraud' && (
        <>
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <Stat icon="shield" label={t('admin.ai.fraud.flagged')} value={fraud.flags.length} color={fraud.flags.length ? 'bg-red-600' : 'bg-emerald-600'} />
            <Stat icon="info" label={t('admin.ai.fraud.highRisk')} value={fraud.high} color="bg-red-600" />
            <Card className="!shadow-soft">
              <Field label={t('admin.ai.fraud.threshold')} hint={t('admin.ai.fraud.thresholdHint')}>
                <TextInput
                  type="number"
                  dir="ltr"
                  value={ai.fraudThreshold ?? ''}
                  placeholder={String(Math.round(Math.max(2000, behavior.avgOrder * 3)))}
                  onChange={(e) => setAi({ fraudThreshold: e.target.value === '' ? null : Number(e.target.value) })}
                />
              </Field>
            </Card>
          </div>

          <Card
            title={t('admin.ai.fraud.list')}
            subtitle={t('admin.ai.fraud.listSub')}
            actions={
              <div className="flex gap-1.5">
                {['all', 'high', 'medium', 'low'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setFraudFilter(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${fraudFilter === s ? 'bg-midnight-900 text-white' : 'bg-slate-50 text-slate-500 hover:text-midnight-900'}`}
                  >
                    {t(`admin.ai.fraud.sev_${s}`)}
                  </button>
                ))}
              </div>
            }
          >
            <div className="space-y-2.5">
              {fraudFiltered.map((f) => (
                <div key={f.id} className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-100">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${f.severity === 'high' ? 'bg-red-50 text-red-600' : f.severity === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-500'}`}>
                    <Icon name="shield" size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-midnight-900">{t(`admin.ai.fraud.reason_${f.reason}`)}</p>
                      <Badge tone={severityTone[f.severity]}>{t(`admin.ai.fraud.sev_${f.severity}`)}</Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {t('admin.common.code')} {f.order.id} · {f.order.email || '—'} · {formatPrice(orderTotal(f.order))}
                    </p>
                  </div>
                </div>
              ))}
              {fraudFiltered.length === 0 && (
                <Empty icon="shield" title={t('admin.ai.fraud.clean')} subtitle={t('admin.ai.fraud.cleanSub')} />
              )}
            </div>
          </Card>
        </>
      )}

      </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex justify-end">
        <Button size="lg" onClick={() => toast(t('admin.common.saved'))}>{t('admin.common.save')}</Button>
      </div>
    </div>
  )
}
