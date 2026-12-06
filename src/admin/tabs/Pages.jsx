import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Field, TextInput, Textarea, Button, Badge, Select } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import ImageUploader from '../../components/ImageUploader.jsx'
import { INFO_PAGES, HEADER_FONTS, TEXT_SIZES } from '../../data/siteDefaults.js'
import { contentMap } from '../../pages/InfoPage.jsx'

const PAGE_LIST = [...INFO_PAGES, 'about']
const PAGE_ICONS = { privacy: 'shield', terms: 'document', returns: 'refresh', shipping: 'truck', cookies: 'sparkle', about: 'store' }

export default function Pages() {
  const { t } = useTranslation()
  const { siteData, updateSite, toast } = useStore()
  const pages = siteData.pages || {}
  const [active, setActive] = useState('privacy')
  const [newSlug, setNewSlug] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const isAbout = active === 'about'
  const customSlugs = Object.keys(pages).filter((k) => !PAGE_LIST.includes(k))
  const allPages = [...PAGE_LIST, ...customSlugs]
  const isCustom = customSlugs.includes(active)
  const pageLabel = (id) => (id === 'about' ? t('footer.about') : PAGE_LIST.includes(id) ? t(`info.${id}Title`) : pages[id]?.title || id)
  const pageHref = (id) => (id === 'about' ? '/about' : `/info/${id}`)

  const createPage = () => {
    const slug = newSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '')
    if (!slug || PAGE_LIST.includes(slug) || pages[slug]) return
    updateSite((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        [slug]: { title: newTitle.trim() || slug, intro: '', icon: 'document', sections: [{ title: '', text: '' }] }
      }
    }))
    setActive(slug)
    setNewSlug('')
    setNewTitle('')
    toast(t('admin.pages.created'))
  }

  const current = pages[active] || null

  const defaultsFor = (id) => {
    if (id === 'about') {
      return {
        title: t('about.title'), intro: t('about.subtitle'), storyTitle: t('about.storyTitle'),
        story1: t('about.story1'), story2: t('about.story2'), story3: t('about.story3'),
        missionText: t('about.missionText')
      }
    }
    const cfg = contentMap[id]
    if (!cfg) return null
    return {
      title: t(`info.${cfg.key}`),
      intro: t(`info.${cfg.introKey}`),
      sections: Array.from({ length: cfg.count }, (_, i) => {
        const n = i + 1
        return {
          title: cfg.prefix ? t(`info.${cfg.prefix}${n}Title`) : t(`info.section${n}Title`),
          text: cfg.prefix ? t(`info.${cfg.prefix}${n}Text`) : t(`info.section${n}Text`)
        }
      })
    }
  }

  const effective = current || defaultsFor(active) || { title: '', intro: '', sections: [] }

  const setPage = (patch) =>
    updateSite((prev) => ({ ...prev, pages: { ...prev.pages, [active]: { ...(prev.pages?.[active] || {}), ...patch } } }))

  const sections = effective.sections || []
  const setSection = (i, patch) => setPage({ sections: sections.map((s, si) => (si === i ? { ...s, ...patch } : s)) })
  const addSection = () => setPage({ sections: [...sections, { title: '', text: '' }] })
  const removeSection = (i) => setPage({ sections: sections.filter((_, si) => si !== i) })
  const moveSection = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= sections.length) return
    const next = [...sections]
    ;[next[i], next[j]] = [next[j], next[i]]
    setPage({ sections: next })
  }

  const resetPage = () => {
    updateSite((prev) => {
      const next = { ...(prev.pages || {}) }
      delete next[active]
      return { ...prev, pages: next }
    })
    if (isCustom) setActive('privacy')
    toast(t('admin.pages.resetDone'), 'info')
  }

  return (
    <div>
      <SectionTitle title={t('admin.pages.title')} subtitle={t('admin.pages.subtitle')} />

      <div className="grid md:grid-cols-3 xl:grid-cols-6 gap-3 mb-4">
        {allPages.map((id) => {
          const customized = Boolean(pages[id])
          const isCustomPage = !PAGE_LIST.includes(id)
          return (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-start transition-colors ${
                active === id ? 'border-brand-600 bg-brand-50' : 'border-slate-100 bg-white hover:border-slate-200'
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active === id ? 'bg-brand-600 text-white' : 'bg-midnight-50 text-midnight-700'}`}>
                <Icon name={pages[id]?.icon || PAGE_ICONS[id] || 'document'} size={17} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-midnight-900 truncate">{pageLabel(id)}</p>
                <Badge tone={isCustomPage ? 'purple' : customized ? 'green' : 'gray'} className="mt-1">
                  {isCustomPage ? t('admin.pages.customPage') : customized ? t('admin.pages.customized') : t('admin.pages.default')}
                </Badge>
              </div>
            </button>
          )
        })}
      </div>

      <Card className="mb-6" title={t('admin.pages.newPage')} subtitle={t('admin.pages.newPageHint')}>
        <div className="flex flex-wrap items-end gap-3">
          <Field label={t('admin.pages.slug')} className="w-40">
            <TextInput dir="ltr" value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="size-policy" />
          </Field>
          <Field label={t('admin.pages.pageTitle')} className="flex-1 min-w-40">
            <TextInput value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={t('admin.pages.newPagePlaceholder')} />
          </Field>
          <Button onClick={createPage} disabled={!newSlug.trim()}><Icon name="plus" size={14} /> {t('admin.pages.create')}</Button>
        </div>
      </Card>

      <div className="grid xl:grid-cols-[1fr_340px] gap-5 items-start">
      <Card
          title={pageLabel(active)}
          subtitle={isCustom ? t('admin.pages.editingCustomPage') : current ? t('admin.pages.editingCustom') : t('admin.pages.usingDefault')}
          actions={
            <div className="flex items-center gap-2">
              <Link to={pageHref(active)} target="_blank" className="text-xs font-semibold text-brand-600 hover:underline flex items-center gap-1">
                <Icon name="eye" size={14} /> {t('admin.pages.view')}
              </Link>
              {current && (
                <Button variant={isCustom ? 'danger' : 'outline'} size="sm" onClick={resetPage}>{isCustom ? t('admin.common.delete') : t('admin.pages.reset')}</Button>
              )}
            </div>
          }
        >
          <div className="space-y-5">
            <div className={`grid ${isAbout ? '' : 'md:grid-cols-2'} gap-4`}>
              <Field label={t('admin.pages.pageTitle')} hint={t('admin.pages.emptyFallback')}>
                <TextInput value={effective.title || ''} onChange={(e) => setPage({ title: e.target.value })} />
              </Field>
              {!isAbout && (
              <Field label={t('admin.pages.pageIcon')}>
                <div className="flex gap-2">
                  {Object.values(PAGE_ICONS).map((ic) => (
                    <button
                      key={ic}
                      onClick={() => setPage({ icon: ic })}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                        (effective.icon || PAGE_ICONS[active] || 'document') === ic ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <Icon name={ic} size={16} />
                    </button>
                  ))}
                </div>
              </Field>
              )}
            </div>
            <Field label={t('admin.pages.pageIntro')} hint={t('admin.pages.emptyFallback')}>
              <Textarea rows={3} value={effective.intro || ''} onChange={(e) => setPage({ intro: e.target.value })} />
            </Field>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 space-y-4">
              <p className="text-sm font-bold text-midnight-900">{t('admin.pages.typography')}</p>
              <div className="grid md:grid-cols-4 gap-4">
                <Field label={t('admin.pages.font')}>
                  <Select value={effective.font || 'default'} onChange={(e) => setPage({ font: e.target.value })}>
                    {HEADER_FONTS.map((f) => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </Select>
                </Field>
                <Field label={t('admin.pages.titleSize')}>
                  <Select value={effective.titleSize || 'default'} onChange={(e) => setPage({ titleSize: e.target.value })}>
                    {TEXT_SIZES.map((s) => (
                      <option key={s.id} value={s.id}>{t(`admin.pages.sizes.${s.id}`)}</option>
                    ))}
                  </Select>
                </Field>
                <Field label={t('admin.pages.bodySize')}>
                  <Select value={effective.bodySize || 'default'} onChange={(e) => setPage({ bodySize: e.target.value })}>
                    {TEXT_SIZES.map((s) => (
                      <option key={s.id} value={s.id}>{t(`admin.pages.sizes.${s.id}`)}</option>
                    ))}
                  </Select>
                </Field>
                <Field label={t('admin.pages.textColor')}>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={effective.textColor || '#334155'}
                      onChange={(e) => setPage({ textColor: e.target.value })}
                      className="h-9 w-12 rounded-lg border border-slate-200 cursor-pointer shrink-0"
                    />
                    <TextInput dir="ltr" value={effective.textColor || ''} onChange={(e) => setPage({ textColor: e.target.value })} placeholder="#334155" />
                    {effective.textColor ? (
                      <button onClick={() => setPage({ textColor: '' })} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 shrink-0">
                        <Icon name="close" size={14} />
                      </button>
                    ) : null}
                  </div>
                </Field>
              </div>
            </div>

            {isAbout && (
            <div className="rounded-2xl border border-slate-100 p-4 space-y-4">
              <p className="text-sm font-bold text-midnight-900">{t('admin.pages.aboutContent')}</p>
              <Field label={t('admin.pages.storyTitle')} hint={t('admin.pages.emptyFallback')}>
                <TextInput value={effective.storyTitle || ''} onChange={(e) => setPage({ storyTitle: e.target.value })} />
              </Field>
              {['story1', 'story2', 'story3'].map((k, i) => (
                <Field key={k} label={`${t('admin.pages.storyText')} ${i + 1}`} hint={t('admin.pages.emptyFallback')}>
                  <Textarea rows={2} value={effective[k] || ''} onChange={(e) => setPage({ [k]: e.target.value })} />
                </Field>
              ))}
              <Field label={t('admin.pages.missionText')} hint={t('admin.pages.emptyFallback')}>
                <Textarea rows={2} value={effective.missionText || ''} onChange={(e) => setPage({ missionText: e.target.value })} />
              </Field>
              <ImageUploader
                label={t('admin.pages.storyImage')}
                value={effective.storyImage || ''}
                onChange={(url) => setPage({ storyImage: url })}
            media="any"
          />
            </div>
            )}

            {!isAbout && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-bold text-midnight-900">{t('admin.pages.sections')}</p>
                <Button variant="outline" size="sm" onClick={addSection}><Icon name="plus" size={14} /> {t('admin.pages.addSection')}</Button>
              </div>
              <div className="space-y-4">
                {sections.map((s, i) => (
                  <div key={i} className="border border-slate-100 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-400">{t('admin.pages.section')} {i + 1}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => moveSection(i, -1)} disabled={i === 0} className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-30">
                          <Icon name="chevronDown" size={14} className="rotate-180" />
                        </button>
                        <button onClick={() => moveSection(i, 1)} disabled={i === sections.length - 1} className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-30">
                          <Icon name="chevronDown" size={14} />
                        </button>
                        <button onClick={() => removeSection(i)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600">
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </div>
                    <Field label={t('admin.content.titleLabel')}>
                      <TextInput value={s.title} onChange={(e) => setSection(i, { title: e.target.value })} />
                    </Field>
                    <Field label={t('admin.pages.sectionText')}>
                      <Textarea rows={3} value={s.text} onChange={(e) => setSection(i, { text: e.target.value })} />
                    </Field>
                  </div>
                ))}
                {sections.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-4">{t('admin.pages.noSections')}</p>
                )}
              </div>
            </div>
            )}
          </div>
        </Card>

      {/* Live preview — as visitors see it */}
      <div className="xl:sticky xl:top-4">
        <Card title={t('admin.pages.livePreview')} subtitle={pageHref(active)}>
          <div className="rounded-2xl border border-slate-100 bg-gradient-to-b from-slate-50 to-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-midnight-900 text-white">
                <Icon name={effective.icon || PAGE_ICONS[active] || 'document'} size={15} />
              </span>
              <p className="font-display text-base font-bold text-midnight-900 leading-tight">{effective.title || '—'}</p>
            </div>
            {effective.intro && <p className="text-xs text-slate-500 leading-relaxed mb-4">{effective.intro}</p>}
            {isAbout ? (
              <div className="space-y-3">
                {effective.storyTitle && <p className="text-xs font-bold text-midnight-900">{effective.storyTitle}</p>}
                {[effective.story1, effective.story2, effective.story3, effective.missionText].filter(Boolean).map((txt, i) => (
                  <p key={i} className="text-[11px] text-slate-500 leading-relaxed line-clamp-3">{txt}</p>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {sections.map((s, i) => (
                  <div key={i} className="border-t border-slate-100 pt-3 first:border-0 first:pt-0">
                    {s.title && <p className="text-xs font-bold text-midnight-900 mb-0.5">{s.title}</p>}
                    {s.text && <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-4">{s.text}</p>}
                  </div>
                ))}
                {sections.length === 0 && <p className="text-[11px] text-slate-300 italic">{t('admin.pages.noSections')}</p>}
              </div>
            )}
          </div>
        </Card>
      </div>
      </div>

      <div className="mt-6 flex justify-end">
        <Button size="lg" onClick={() => toast(t('admin.common.saved'))}>{t('admin.common.save')}</Button>
      </div>
    </div>
  )
}
