import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Button, Field, TextInput, Textarea, Toggle, Select } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import ImageUploader from '../../components/ImageUploader.jsx'
import { HEADER_FONTS, TEXT_SIZES, HERO_TITLE_SIZES } from '../../data/siteDefaults.js'

const ICONS = ['truck', 'refresh', 'lock', 'headset', 'sparkle', 'zap', 'gift', 'tag']
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogv|ogg)(\?.*)?$/i
const isVideoUrl = (u) => String(u || '').startsWith('data:video/') || VIDEO_EXT.test(u) || /youtube\.com|youtu\.be|vimeo\.com/.test(u || '')

/** Live mini-preview of a hero slide as visitors see it. */
function SlidePreview({ s }) {
  const st = s.style || {}
  const vid = isVideoUrl(s.image)
  return (
    <div className="relative h-44 w-full overflow-hidden rounded-xl bg-midnight-950" dir="ltr">
      {vid ? (
        /youtube\.com|youtu\.be|vimeo\.com/.test(s.image || '') ? (
          <div className="absolute inset-0 flex items-center justify-center bg-midnight-900">
            <Icon name="play" size={30} className="text-white/70" />
          </div>
        ) : (
          <video src={s.image} muted playsInline className="absolute inset-0 h-full w-full object-cover" />
        )
      ) : (
        <img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
      <div className={`absolute inset-x-0 bottom-0 p-4 ${st.align === 'center' ? 'text-center' : ''}`}>
        <p className="truncate text-base font-bold leading-tight" style={{ color: st.titleColor || '#ffffff' }}>{s.title || '—'}</p>
        <p className="mt-0.5 truncate text-xs" style={{ color: st.subColor || 'rgba(255,255,255,0.75)' }}>{s.subtitle || ''}</p>
      </div>
      {vid && (
        <span className="absolute top-2 end-2 flex items-center gap-1 rounded-md bg-red-600 px-1.5 py-0.5 text-[9px] font-black uppercase text-white">
          <Icon name="video" size={9} /> video
        </span>
      )}
    </div>
  )
}

/** Live preview of the promo banner strip. */
function PromoPreview({ promo }) {
  return (
    <div className="relative h-36 w-full overflow-hidden rounded-xl bg-gradient-to-l from-brand-600 to-brand-700" dir="ltr">
      {promo.image && !isVideoUrl(promo.image) && (
        <img src={promo.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
        {promo.badge && <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-white">{promo.badge}</span>}
        <p className="truncate text-sm font-bold text-white">{promo.title || '—'}</p>
        {promo.subtitle && <p className="line-clamp-1 text-[10px] text-white/80">{promo.subtitle}</p>}
        {promo.cta && <span className="mt-1 rounded-full bg-white px-3 py-1 text-[9px] font-bold text-brand-700">{promo.cta}</span>}
      </div>
    </div>
  )
}

function SlideColor({ label, value, onChange }) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={value || '#ffffff'}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-11 rounded-lg border border-slate-200 cursor-pointer shrink-0"
        />
        <TextInput dir="ltr" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="#ffffff" />
        {value ? (
          <button onClick={() => onChange('')} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 shrink-0">
            <Icon name="close" size={13} />
          </button>
        ) : null}
      </div>
    </Field>
  )
}

export default function Content() {
  const { t } = useTranslation()
  const { siteData, updateSite, toast } = useStore()
  const { content, header = {} } = siteData
  const [tab, setTab] = useState('hero')

  const setContent = (patch) => updateSite((prev) => ({ ...prev, content: { ...prev.content, ...patch } }))
  const setHeader = (patch) => updateSite((prev) => ({ ...prev, header: { ...prev.header, ...patch } }))

  // Announcement bar (topBar) — same data the storefront navbar reads
  const topMsgs = header.topBarMessages || []
  const topLinks = header.topBarMessageLinks || []
  const [newAnn, setNewAnn] = useState({ text: '', link: '' })
  const syncTop = (msgs, links) =>
    setHeader({
      topBarMessages: msgs,
      topBarMessageLinks: msgs.map((_, i) => links[i] || '')
    })
  const addAnnouncement = () => {
    const text = newAnn.text.trim()
    if (!text) return
    syncTop([...topMsgs, text], [...topLinks, newAnn.link.trim()])
    setNewAnn({ text: '', link: '' })
  }
  const moveAnnouncement = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= topMsgs.length) return
    const msgs = [...topMsgs]
    const links = [...topLinks]
    ;[msgs[i], msgs[j]] = [msgs[j], msgs[i]]
    ;[links[i], links[j]] = [links[j], links[i]]
    syncTop(msgs, links)
  }

  const setSlide = (id, patch) => setContent({ heroSlides: content.heroSlides.map((s) => (s.id === id ? { ...s, ...patch } : s)) })

  const addSlide = () => {
    const id = `h${Date.now().toString().slice(-4)}`
    setContent({ heroSlides: [...content.heroSlides, { id, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=80', title: 'New slide', subtitle: 'Slide subtitle', enabled: true }] })
    toast(t('admin.common.saved'))
  }

  const removeSlide = (id) => {
    setContent({ heroSlides: content.heroSlides.filter((s) => s.id !== id) })
    toast(t('admin.common.delete'), 'info')
  }

  const tabs = [
    { key: 'hero', label: t('admin.content.heroSlides') },
    { key: 'announcement', label: t('admin.content.announcement') },
    { key: 'promo', label: t('admin.promotions.banner') },
    { key: 'features', label: t('admin.content.features') },
    { key: 'testimonials', label: t('admin.common.customer') }
  ]

  return (
    <div>
      <SectionTitle title={t('admin.content.title')} subtitle={t('admin.content.subtitle')} />

      <div className="flex flex-wrap gap-2 mb-5">
        {tabs.map((tb) => (
          <button key={tb.key} onClick={() => setTab(tb.key)} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === tb.key ? 'bg-midnight-900 text-white' : 'bg-white border border-slate-100 text-slate-600 hover:border-slate-300'}`}>
            {tb.label}
          </button>
        ))}
      </div>

      {tab === 'hero' && (
        <div className="space-y-4">
          {content.heroSlides.map((s, i) => (
            <Card key={s.id} title={`${t('admin.content.heroSlides')} ${i + 1}`} actions={<div className="flex items-center gap-2"><Toggle checked={s.enabled !== false} onChange={(v) => setSlide(s.id, { enabled: v })} /><button onClick={() => removeSlide(s.id)} className="p-2 rounded-lg hover:bg-red-50 text-slate-500 hover:text-red-600"><Icon name="trash" size={16} /></button></div>}>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <SlidePreview s={s} />
                </div>
                <div className="md:col-span-2">
                  <ImageUploader label={t('admin.common.image')} value={s.image} onChange={(url) => setSlide(s.id, { image: url })}
            media="any"
          />
                </div>
                <Field label={t('admin.content.titleLabel')}><TextInput value={s.title} onChange={(e) => setSlide(s.id, { title: e.target.value })} /></Field>
                <Field label={t('admin.content.titleAr')}><TextInput value={s.titleAr || ''} onChange={(e) => setSlide(s.id, { titleAr: e.target.value })} /></Field>
                <Field label={t('admin.content.subtitleLabel')}><TextInput value={s.subtitle} onChange={(e) => setSlide(s.id, { subtitle: e.target.value })} /></Field>
                <Field label={t('admin.content.subtitleAr')}><TextInput value={s.subtitleAr || ''} onChange={(e) => setSlide(s.id, { subtitleAr: e.target.value })} /></Field>
                <div className="md:col-span-2 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <p className="text-[11px] font-bold text-slate-500 mb-3">{t('admin.content.slideTextStyle')}</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <Field label={t('admin.header.heroFont')}>
                      <Select value={s.style?.font || 'default'} onChange={(e) => setSlide(s.id, { style: { ...(s.style || {}), font: e.target.value } })}>
                        {HEADER_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                      </Select>
                    </Field>
                    <Field label={t('admin.header.heroTitleSize')}>
                      <Select value={s.style?.titleSize || 'default'} onChange={(e) => setSlide(s.id, { style: { ...(s.style || {}), titleSize: e.target.value } })}>
                        {HERO_TITLE_SIZES.map((z) => <option key={z.id} value={z.id}>{t(`admin.pages.sizes.${z.id}`)}</option>)}
                      </Select>
                    </Field>
                    <Field label={t('admin.header.heroSubSize')}>
                      <Select value={s.style?.subSize || 'default'} onChange={(e) => setSlide(s.id, { style: { ...(s.style || {}), subSize: e.target.value } })}>
                        {TEXT_SIZES.map((z) => <option key={z.id} value={z.id}>{t(`admin.pages.sizes.${z.id}`)}</option>)}
                      </Select>
                    </Field>
                    <SlideColor label={t('admin.header.heroTitleColor')} value={s.style?.titleColor} onChange={(v) => setSlide(s.id, { style: { ...(s.style || {}), titleColor: v } })} />
                    <SlideColor label={t('admin.header.heroSubColor')} value={s.style?.subColor} onChange={(v) => setSlide(s.id, { style: { ...(s.style || {}), subColor: v } })} />
                    <Field label={t('admin.header.heroAlign')}>
                      <Select value={s.style?.align || ''} onChange={(e) => setSlide(s.id, { style: { ...(s.style || {}), align: e.target.value } })}>
                        <option value="">{t('admin.content.inheritStyle')}</option>
                        <option value="start">{t('admin.header.align_start')}</option>
                        <option value="center">{t('admin.header.align_center')}</option>
                      </Select>
                    </Field>
                  </div>
                </div>
              </div>
            </Card>
          ))}
          <Button variant="outline" onClick={addSlide}><Icon name="plus" size={15} /> {t('admin.content.addSlide')}</Button>
        </div>
      )}

      {tab === 'announcement' && (
        <div className="grid xl:grid-cols-[1fr_320px] gap-5 items-start">
          <div className="space-y-5">
            {/* Master controls */}
            <Card title={t('admin.header.topBar')} subtitle={t('admin.header.topBarHint')}>
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                  <span className="text-sm font-semibold text-midnight-900">{t('admin.header.topBarEnabled')}</span>
                  <Toggle checked={header.topBarEnabled !== false} onChange={(v) => setHeader({ topBarEnabled: v })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <SlideColor label={t('admin.header.topBarBg')} value={header.topBarBg} onChange={(v) => setHeader({ topBarBg: v })} />
                  <SlideColor label={t('admin.header.topBarColor')} value={header.topBarColor} onChange={(v) => setHeader({ topBarColor: v })} />
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  <Field label={t('admin.header.topBarFont')}>
                    <Select value={header.topBarFont || 'default'} onChange={(e) => setHeader({ topBarFont: e.target.value })}>
                      {HEADER_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                    </Select>
                  </Field>
                  <Field label={t('admin.content.rotationSpeed')}>
                    <Select value={String(header.topBarSpeed || 4500)} onChange={(e) => setHeader({ topBarSpeed: Number(e.target.value) })}>
                      <option value="3000">{t('admin.content.speedFast')}</option>
                      <option value="4500">{t('admin.content.speedNormal')}</option>
                      <option value="7000">{t('admin.content.speedSlow')}</option>
                      <option value="12000">{t('admin.content.speedVerySlow')}</option>
                    </Select>
                  </Field>
                </div>
                <Field label={t('admin.header.topBarBgImage')} hint={t('admin.header.topBarImageHint')}>
                  <ImageUploader value={header.topBarBgImage || ''} onChange={(url) => setHeader({ topBarBgImage: url })} media="any" />
                </Field>
              </div>
            </Card>

            {/* Messages */}
            <Card title={t('admin.content.announcements')} subtitle={t('admin.content.announcementsHint')}>
              <div className="space-y-2 mb-4">
                {topMsgs.length === 0 && (
                  <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-400">
                    {t('admin.header.defaultMessages')}
                  </p>
                )}
                {topMsgs.map((m, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-xl border border-slate-100 p-2">
                    <div className="flex flex-col">
                      <button onClick={() => moveAnnouncement(i, -1)} disabled={i === 0} className="p-1 text-slate-300 hover:text-midnight-900 disabled:opacity-20">
                        <Icon name="chevronDown" size={12} className="rotate-180" />
                      </button>
                      <button onClick={() => moveAnnouncement(i, 1)} disabled={i === topMsgs.length - 1} className="p-1 text-slate-300 hover:text-midnight-900 disabled:opacity-20">
                        <Icon name="chevronDown" size={12} />
                      </button>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <TextInput
                        value={m}
                        onChange={(e) => syncTop(topMsgs.map((x, xi) => (xi === i ? e.target.value : x)), topLinks)}
                        placeholder={t('admin.content.announcementText')}
                      />
                      <div className="flex items-center gap-1.5">
                        <Icon name="link" size={12} className="text-slate-300 shrink-0" />
                        <TextInput
                          dir="ltr"
                          value={topLinks[i] || ''}
                          onChange={(e) => syncTop(topMsgs, topLinks.map((x, xi) => (xi === i ? e.target.value : x)))}
                          placeholder={t('admin.content.announcementLink')}
                          className="!py-1.5 text-xs"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => syncTop(topMsgs.filter((_, xi) => xi !== i), topLinks.filter((_, xi) => xi !== i))}
                      className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 shrink-0"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-dashed border-slate-200 p-3 space-y-2">
                <div className="grid md:grid-cols-2 gap-2">
                  <TextInput value={newAnn.text} onChange={(e) => setNewAnn({ ...newAnn, text: e.target.value })} placeholder={t('admin.content.announcementText')} />
                  <TextInput dir="ltr" value={newAnn.link} onChange={(e) => setNewAnn({ ...newAnn, link: e.target.value })} placeholder={t('admin.content.announcementLink')} />
                </div>
                <Button size="sm" onClick={addAnnouncement} disabled={!newAnn.text.trim()}>
                  <Icon name="plus" size={14} /> {t('admin.content.addAnnouncement')}
                </Button>
              </div>
            </Card>
          </div>

          {/* Live preview */}
          <div className="xl:sticky xl:top-4">
            <Card title={t('admin.pages.livePreview')} subtitle={t('admin.content.rotationPreview')}>
              <div
                className="rounded-xl h-24 flex items-center justify-center overflow-hidden px-3"
                style={{
                  background: header.topBarBg || '#0a1628',
                  ...(header.topBarBgImage ? { backgroundImage: `url(${header.topBarBgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {})
                }}
              >
                <p className="truncate text-[11px] font-semibold" style={{ color: header.topBarColor || '#fff' }}>
                  <span className="text-amber-300 me-1">✦</span>
                  {topMsgs[0] || t('topBar.msg1')}
                  {(topLinks[0] || topMsgs[1]) && <span className="ms-1 text-[9px] opacity-70">↗</span>}
                </p>
              </div>
              <div className="mt-3 space-y-1.5">
                {(topMsgs.length ? topMsgs : ['…']).map((m, i) => (
                  <p key={i} className={`truncate text-[11px] ${i === 0 ? 'font-bold text-midnight-900' : 'text-slate-400'}`}>
                    {i + 1}. {m}{topLinks[i] ? ' ↗' : ''}
                  </p>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'promo' && (
        <Card title={t('admin.promotions.banner')} subtitle={t('admin.promotions.bannerSub')}>
          <div className="mb-4">
            <PromoPreview promo={content.promo} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label={t('admin.common.code')}><TextInput value={content.promo.badge} onChange={(e) => setContent({ promo: { ...content.promo, badge: e.target.value } })} /></Field>
            <Field label={t('admin.content.badgeAr')}><TextInput value={content.promo.badgeAr || ''} onChange={(e) => setContent({ promo: { ...content.promo, badgeAr: e.target.value } })} /></Field>
            <Field label={t('admin.common.add')}><TextInput value={content.promo.cta} onChange={(e) => setContent({ promo: { ...content.promo, cta: e.target.value } })} /></Field>
            <Field label={t('admin.content.ctaAr')}><TextInput value={content.promo.ctaAr || ''} onChange={(e) => setContent({ promo: { ...content.promo, ctaAr: e.target.value } })} /></Field>
            <Field label={t('admin.content.titleLabel')}><TextInput value={content.promo.title} onChange={(e) => setContent({ promo: { ...content.promo, title: e.target.value } })} /></Field>
            <Field label={t('admin.content.titleAr')}><TextInput value={content.promo.titleAr || ''} onChange={(e) => setContent({ promo: { ...content.promo, titleAr: e.target.value } })} /></Field>
            <Field label={t('admin.content.subtitleLabel')}><Textarea rows={2} value={content.promo.subtitle} onChange={(e) => setContent({ promo: { ...content.promo, subtitle: e.target.value } })} /></Field>
            <Field label={t('admin.content.subtitleAr')}><Textarea rows={2} value={content.promo.subtitleAr || ''} onChange={(e) => setContent({ promo: { ...content.promo, subtitleAr: e.target.value } })} /></Field>
            <div className="md:col-span-2">
              <ImageUploader label={t('admin.common.image')} value={content.promo.image} onChange={(url) => setContent({ promo: { ...content.promo, image: url } })}
            media="any"
          />
            </div>
          </div>
        </Card>
      )}

      {tab === 'features' && (
        <Card title={t('admin.content.features')} subtitle={t('admin.content.subtitle')}>
          <div className="space-y-4">
            {content.features.map((f, i) => (
              <div key={i} className="border border-slate-100 rounded-xl p-4">
                <div className="grid md:grid-cols-[1fr_1fr] gap-3">
                  <Field label={t('admin.common.image')}>
                    <div className="flex flex-wrap gap-1.5">
                      {ICONS.map((ic) => (
                        <button
                          key={ic}
                          type="button"
                          onClick={() => setContent({ features: content.features.map((x, xi) => (xi === i ? { ...x, icon: ic } : x)) })}
                          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                            f.icon === ic ? 'border-brand-600 bg-brand-50 text-brand-600' : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:text-midnight-900'
                          }`}
                          title={ic}
                        >
                          <Icon name={ic} size={15} />
                        </button>
                      ))}
                    </div>
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label={t('admin.content.titleLabel')}><TextInput value={f.title} onChange={(e) => setContent({ features: content.features.map((x, xi) => (xi === i ? { ...x, title: e.target.value } : x)) })} /></Field>
                    <Field label={t('admin.content.subtitleLabel')}><TextInput value={f.subtitle} onChange={(e) => setContent({ features: content.features.map((x, xi) => (xi === i ? { ...x, subtitle: e.target.value } : x)) })} /></Field>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-3 items-end mt-3">
                  <Field label={t('admin.content.titleAr')}><TextInput value={f.titleAr || ''} onChange={(e) => setContent({ features: content.features.map((x, xi) => (xi === i ? { ...x, titleAr: e.target.value } : x)) })} /></Field>
                  <Field label={t('admin.content.subtitleAr')}><TextInput value={f.subtitleAr || ''} onChange={(e) => setContent({ features: content.features.map((x, xi) => (xi === i ? { ...x, subtitleAr: e.target.value } : x)) })} /></Field>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'testimonials' && (
        <Card title={t('admin.common.customer')} subtitle={t('admin.content.subtitle')}>
          <div className="space-y-4">
            {content.testimonials.map((tm, i) => (
              <div key={i} className="border border-slate-100 rounded-xl p-4">
                <div className="grid md:grid-cols-[150px_1fr] gap-3">
                  <Field label={t('admin.common.name')}><TextInput value={tm.name} onChange={(e) => setContent({ testimonials: content.testimonials.map((x, xi) => (xi === i ? { ...x, name: e.target.value } : x)) })} /></Field>
                  <Field label={t('admin.reviews.comment')}><TextInput value={tm.text} onChange={(e) => setContent({ testimonials: content.testimonials.map((x, xi) => (xi === i ? { ...x, text: e.target.value } : x)) })} /></Field>
                </div>
                <Field label={t('admin.content.textAr')} className="mt-3"><TextInput value={tm.textAr || ''} onChange={(e) => setContent({ testimonials: content.testimonials.map((x, xi) => (xi === i ? { ...x, textAr: e.target.value } : x)) })} /></Field>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
