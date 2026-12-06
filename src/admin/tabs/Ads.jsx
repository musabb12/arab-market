import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Button, Modal, Field, TextInput, Textarea, Toggle, Select, Badge, Stat, SearchInput, AdminCardGrid, AdminEntityCard, AdminIconButton } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import ImageUploader from '../../components/ImageUploader.jsx'
import { AD_POSITIONS } from '../../data/siteDefaults.js'
import { adActive } from '../../components/AdBanner.jsx'

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  image: '',
  cta: '',
  link: '/products',
  position: 'homeTop',
  bgColor: '',
  enabled: true,
  startsAt: '',
  endsAt: '',
  newTab: false,
  showOnce: true
}

function adStatus(ad) {
  if (ad.enabled === false) return { key: 'inactive', tone: 'gray' }
  const now = Date.now()
  if (ad.startsAt && new Date(ad.startsAt).getTime() > now) return { key: 'scheduled', tone: 'blue' }
  if (ad.endsAt && new Date(ad.endsAt).getTime() < now) return { key: 'expired', tone: 'red' }
  return { key: 'live', tone: 'green' }
}

// Miniature replica of the storefront banner, shown live inside the form.
function AdPreview({ form, t }) {
  if (form.position === 'popup') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl bg-white shadow-soft">
          {form.image ? <img src={form.image} alt="" className="h-24 w-full object-cover" /> : <div className="h-16 bg-slate-100" />}
          <div className="p-4 text-center">
            <p className="font-display text-sm font-bold text-midnight-900">{form.title || t('admin.ads.untitled')}</p>
            {form.subtitle && <p className="mt-1 text-[10px] text-slate-500 line-clamp-2">{form.subtitle}</p>}
            <span className="mt-2.5 inline-flex rounded-full bg-brand-600 px-4 py-1.5 text-[10px] font-bold text-white">
              {form.cta || '—'}
            </span>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="relative h-36 overflow-hidden rounded-2xl" style={form.bgColor && !form.image ? { background: form.bgColor } : { background: '#0f2137' }}>
      {form.image && <img src={form.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="font-display text-lg font-bold leading-tight text-white">{form.title || t('admin.ads.untitled')}</p>
        {form.subtitle && <p className="mt-0.5 text-[11px] text-white/75 line-clamp-1">{form.subtitle}</p>}
        {form.cta && (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[10px] font-bold text-midnight-900">
            {form.cta}
          </span>
        )}
      </div>
    </div>
  )
}

export default function Ads() {
  const { t } = useTranslation()
  const { siteData, updateSite, toast } = useStore()
  const ads = siteData.ads || []
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')

  const setAds = (next) => updateSite((prev) => ({ ...prev, ads: next }))

  const stats = useMemo(() => {
    let live = 0, scheduled = 0, clicks = 0
    for (const a of ads) {
      const s = adStatus(a).key
      if (s === 'live') live++
      if (s === 'scheduled') scheduled++
      clicks += a.clicks || 0
    }
    return { total: ads.length, live, scheduled, clicks }
  }, [ads])

  const filtered = useMemo(() => {
    let list = ads
    if (filter !== 'all') list = list.filter((a) => a.position === filter)
    if (q) list = list.filter((a) => `${a.title} ${a.subtitle}`.toLowerCase().includes(q.toLowerCase()))
    return list
  }, [ads, filter, q])

  const openNew = () => { setEditing(null); setForm(EMPTY_FORM); setOpen(true) }
  const openEdit = (ad) => { setEditing(ad); setForm({ ...EMPTY_FORM, ...ad }); setOpen(true) }

  const save = (e) => {
    e.preventDefault()
    if (editing) {
      setAds(ads.map((a) => (a.id === editing.id ? { ...a, ...form } : a)))
    } else {
      setAds([...ads, { id: `ad${Date.now()}`, ...form, clicks: 0 }])
    }
    toast(t('admin.common.saved'))
    setOpen(false)
  }

  const remove = (id) => {
    setAds(ads.filter((a) => a.id !== id))
    toast(t('admin.common.delete'), 'info')
  }

  const duplicate = (ad) => {
    const copy = { ...ad, id: `ad${Date.now()}`, title: `${ad.title || ''} ${t('admin.ads.copySuffix')}`.trim(), clicks: 0 }
    const idx = ads.findIndex((a) => a.id === ad.id)
    const next = [...ads]
    next.splice(idx + 1, 0, copy)
    setAds(next)
    toast(t('admin.ads.duplicated'))
  }

  const move = (id, dir) => {
    const i = ads.findIndex((a) => a.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= ads.length) return
    const next = [...ads]
    ;[next[i], next[j]] = [next[j], next[i]]
    setAds(next)
  }

  const toggle = (id) => setAds(ads.map((a) => (a.id === id ? { ...a, enabled: a.enabled === false } : a)))

  const positionTone = { homeTop: 'purple', homeMiddle: 'blue', homeBottom: 'amber', popup: 'red' }

  const fmtDate = (v) => {
    if (!v) return null
    const d = new Date(v)
    return isNaN(d) ? null : `${d.getDate()}/${d.getMonth() + 1}`
  }
  const scheduleLabel = (ad) => {
    const s = fmtDate(ad.startsAt), e = fmtDate(ad.endsAt)
    if (!s && !e) return '—'
    return `${s || '…'} – ${e || '…'}`
  }

  return (
    <div>
      <SectionTitle
        title={t('admin.ads.title')}
        subtitle={t('admin.ads.subtitle', { count: ads.length })}
        actions={<Button onClick={openNew}><Icon name="plus" size={15} /> {t('admin.ads.add')}</Button>}
      />

      {/* stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        <Stat icon="megaphone" label={t('admin.ads.statTotal')} value={stats.total} />
        <Stat icon="check" label={t('admin.ads.statLive')} value={stats.live} color="bg-emerald-600" />
        <Stat icon="clock" label={t('admin.ads.statScheduled')} value={stats.scheduled} color="bg-amber-500" />
        <Stat icon="eye" label={t('admin.ads.statClicks')} value={stats.clicks} color="bg-midnight-700" hint={t('admin.ads.statClicksHint')} />
      </div>

      {/* filters */}
      <Card className="mb-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex-1">
            <SearchInput value={q} onChange={setQ} placeholder={t('admin.ads.search')} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['all', ...AD_POSITIONS].map((p) => (
              <button
                key={p}
                onClick={() => setFilter(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filter === p ? 'bg-midnight-900 text-white' : 'bg-slate-50 text-slate-500 hover:text-midnight-900'
                }`}
              >
                {p === 'all' ? t('admin.common.all') : t(`admin.ads.pos_${p}`)}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <div className="py-14 text-center">
            <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
              <Icon name="megaphone" size={28} />
            </span>
            <p className="font-semibold text-midnight-900">{ads.length === 0 ? t('admin.ads.empty') : t('admin.ads.noResults')}</p>
            <p className="mt-1 text-sm text-slate-400">{ads.length === 0 ? t('admin.ads.emptySub') : t('admin.ads.noResultsSub')}</p>
            {ads.length === 0 && (
              <Button className="mt-5" onClick={openNew}><Icon name="plus" size={15} /> {t('admin.ads.add')}</Button>
            )}
          </div>
        </Card>
      ) : (
        <AdminCardGrid className="sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((ad) => {
            const st = adStatus(ad)
            return (
              <AdminEntityCard
                key={ad.id}
                image={ad.image}
                imageAlt={ad.title}
                gradient={ad.bgColor ? undefined : 'bg-midnight-800'}
                style={ad.bgColor && !ad.image ? { background: ad.bgColor } : undefined}
                title={ad.title || t('admin.ads.untitled')}
                subtitle={ad.subtitle}
                topBadges={[
                  { label: t(`admin.ads.pos_${ad.position}`), tone: positionTone[ad.position] || 'gray' },
                  { label: t(`admin.ads.status_${st.key}`), tone: st.tone }
                ]}
                meta={[
                  { label: t('admin.ads.cta'), value: ad.cta || '—' },
                  { label: t('admin.ads.schedule'), value: scheduleLabel(ad) },
                  { label: t('admin.ads.clicks'), value: ad.clicks || 0 },
                  { label: t('admin.ads.link'), value: ad.link || '—' }
                ]}
                footer={
                  <>
                    <div className="flex items-center gap-0.5">
                      <AdminIconButton icon="chevronDown" title={t('admin.common.down')} onClick={() => move(ad.id, 1)} />
                      <AdminIconButton icon="chevronDown" title={t('admin.common.up')} className="rotate-180" onClick={() => move(ad.id, -1)} />
                    </div>
                    <div className="flex items-center gap-1">
                      <Toggle checked={ad.enabled !== false} onChange={() => toggle(ad.id)} />
                      <AdminIconButton icon="copy" title={t('admin.ads.duplicate')} onClick={() => duplicate(ad)} />
                      <AdminIconButton icon="edit" title={t('admin.common.edit')} onClick={() => openEdit(ad)} />
                      <AdminIconButton icon="trash" title={t('admin.common.delete')} variant="danger" onClick={() => remove(ad.id)} />
                    </div>
                  </>
                }
              />
            )
          })}
        </AdminCardGrid>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? t('admin.ads.edit') : t('admin.ads.add')} width="max-w-3xl">
        <form onSubmit={save} className="space-y-5">
          {/* live preview */}
          <div>
            <p className="mb-2 text-[11px] font-bold text-midnight-500 uppercase tracking-wider">{t('admin.ads.preview')}</p>
            <AdPreview form={form} t={t} />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t('admin.ads.adTitle')}><TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></Field>
            <Field label={t('admin.ads.position')} hint={t(`admin.ads.pos_${form.position}Hint`)}>
              <Select
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                options={AD_POSITIONS.map((p) => ({ value: p, label: t(`admin.ads.pos_${p}`) }))}
              />
            </Field>
          </div>
          <Field label={t('admin.ads.adSubtitle')}><Textarea rows={2} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Field>
          <ImageUploader label={t('admin.common.image')} value={form.image} onChange={(url) => setForm({ ...form, image: url })}
            media="any"
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t('admin.ads.cta')}><TextInput value={form.cta} onChange={(e) => setForm({ ...form, cta: e.target.value })} placeholder={t('admin.ads.ctaPlaceholder')} /></Field>
            <Field label={t('admin.ads.link')} hint={t('admin.ads.linkHint')}><TextInput dir="ltr" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="/products" /></Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t('admin.ads.startsAt')} hint={t('admin.ads.scheduleHint')}>
              <TextInput type="datetime-local" dir="ltr" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
            </Field>
            <Field label={t('admin.ads.endsAt')}>
              <TextInput type="datetime-local" dir="ltr" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
            </Field>
          </div>

          <Field label={t('admin.ads.bgColor')}>
            <div className="flex items-center gap-2">
              <input type="color" value={form.bgColor || '#0f172a'} onChange={(e) => setForm({ ...form, bgColor: e.target.value })} className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer shrink-0" />
              <TextInput dir="ltr" value={form.bgColor} onChange={(e) => setForm({ ...form, bgColor: e.target.value })} placeholder="#0f172a" />
              {form.bgColor && (
                <button type="button" onClick={() => setForm({ ...form, bgColor: '' })} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 shrink-0">
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>
          </Field>

          <div className="space-y-3 rounded-2xl border border-slate-100 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Icon name="check" size={16} /></span>
                <span className="text-sm font-medium text-midnight-900">{t('admin.ads.enabledHint')}</span>
              </div>
              <Toggle checked={form.enabled !== false} onChange={(v) => setForm({ ...form, enabled: v })} />
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-midnight-50 text-midnight-600"><Icon name="link" size={16} /></span>
                <span className="text-sm font-medium text-midnight-900">{t('admin.ads.newTab')}</span>
              </div>
              <Toggle checked={!!form.newTab} onChange={(v) => setForm({ ...form, newTab: v })} />
            </div>
            {form.position === 'popup' && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon name="refresh" size={16} /></span>
                  <div>
                    <span className="text-sm font-medium text-midnight-900">{t('admin.ads.showOnce')}</span>
                    <p className="text-[11px] text-midnight-500">{t('admin.ads.showOnceHint')}</p>
                  </div>
                </div>
                <Toggle checked={form.showOnce !== false} onChange={(v) => setForm({ ...form, showOnce: v })} />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t('admin.common.cancel')}</Button>
            <Button type="submit">{editing ? t('admin.common.save') : t('admin.common.create')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
