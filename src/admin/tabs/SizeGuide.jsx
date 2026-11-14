import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Field, TextInput, Textarea, Button, Toggle, Badge } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import { SIZE_MEASURE_KEYS, defaultSizeGuide } from '../../data/siteDefaults.js'

export default function SizeGuide() {
  const { t } = useTranslation()
  const { siteData, updateSite, toast } = useStore()
  const guide = siteData.sizeGuide || { intro: '', sections: [] }
  const sections = guide.sections || []
  const [activeId, setActiveId] = useState(sections[0]?.id || null)
  const [newId, setNewId] = useState('')

  const setGuide = (patch) => updateSite((prev) => ({ ...prev, sizeGuide: { ...prev.sizeGuide, ...patch } }))
  const setSections = (arr) => setGuide({ sections: arr })
  const active = sections.find((s) => s.id === activeId) || null
  const setActive = (patch) => setSections(sections.map((s) => (s.id === activeId ? { ...s, ...patch } : s)))

  const setRow = (i, patch) => setActive({ rows: active.rows.map((r, ri) => (ri === i ? { ...r, ...patch } : r)) })
  const addRow = () => setActive({ rows: [...(active.rows || []), { code: '', values: {} }] })
  const removeRow = (i) => setActive({ rows: active.rows.filter((_, ri) => ri !== i) })
  const moveRow = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= active.rows.length) return
    const a = [...active.rows]
    ;[a[i], a[j]] = [a[j], a[i]]
    setActive({ rows: a })
  }

  const toggleCol = (key) => {
    const cols = active.columns || []
    setActive({ columns: cols.includes(key) ? cols.filter((c) => c !== key) : [...cols, key] })
  }

  const addSection = () => {
    const id = newId.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '')
    if (!id || sections.some((s) => s.id === id)) return
    setSections([...sections, { id, enabled: true, note: '', columns: ['chest', 'waist', 'length'], rows: [{ code: 'M', values: {} }] }])
    setActiveId(id)
    setNewId('')
    toast(t('admin.common.saved'))
  }

  const removeSection = (id) => {
    setSections(sections.filter((s) => s.id !== id))
    if (activeId === id) setActiveId(sections.find((s) => s.id !== id)?.id || null)
    toast(t('admin.common.delete'), 'info')
  }

  const moveSection = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= sections.length) return
    const a = [...sections]
    ;[a[i], a[j]] = [a[j], a[i]]
    setSections(a)
  }

  const resetAll = () => {
    setGuide({ intro: defaultSizeGuide.intro, sections: defaultSizeGuide.sections })
    setActiveId(defaultSizeGuide.sections[0]?.id)
    toast(t('admin.pages.resetDone'), 'info')
  }

  const sectionLabel = (s) => t(`sizeGuide.sections.${s.id}`, { defaultValue: s.title || s.id })

  return (
    <div>
      <SectionTitle
        title={t('admin.sizeGuide.title')}
        subtitle={t('admin.sizeGuide.subtitle')}
        actions={
          <div className="flex items-center gap-2">
            <Link to="/size-guide" target="_blank" className="text-xs font-semibold text-brand-600 hover:underline flex items-center gap-1">
              <Icon name="eye" size={14} /> {t('admin.pages.view')}
            </Link>
            <Button variant="outline" size="sm" onClick={resetAll}>{t('admin.pages.reset')}</Button>
          </div>
        }
      />

      <Card title={t('admin.sizeGuide.intro')} className="mb-6">
        <Textarea rows={2} value={guide.intro || ''} onChange={(e) => setGuide({ intro: e.target.value })} placeholder={t('admin.sizeGuide.introHint')} />
      </Card>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sections list */}
        <Card title={t('admin.sizeGuide.sections')} className="lg:col-span-1">
          <div className="space-y-2">
            {sections.map((s, i) => (
              <div
                key={s.id}
                className={`flex items-center gap-2 rounded-xl border p-2.5 cursor-pointer transition-colors ${
                  activeId === s.id ? 'border-brand-600 bg-brand-50' : 'border-slate-100 hover:border-slate-200'
                }`}
                onClick={() => setActiveId(s.id)}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-midnight-900 truncate">{sectionLabel(s)}</p>
                  <Badge tone={s.enabled !== false ? 'green' : 'gray'} className="mt-0.5">
                    {s.enabled !== false ? t('admin.common.enabled') : t('admin.common.disabled')}
                  </Badge>
                </div>
                <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => moveSection(i, -1)} disabled={i === 0} className="p-1 rounded hover:bg-slate-100 text-slate-400 disabled:opacity-30">
                    <Icon name="chevronDown" size={13} className="rotate-180" />
                  </button>
                  <button onClick={() => moveSection(i, 1)} disabled={i === sections.length - 1} className="p-1 rounded hover:bg-slate-100 text-slate-400 disabled:opacity-30">
                    <Icon name="chevronDown" size={13} />
                  </button>
                  <button onClick={() => removeSection(s.id)} className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-600">
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            ))}
            <div className="flex items-center gap-2 pt-2">
              <TextInput dir="ltr" value={newId} onChange={(e) => setNewId(e.target.value)} placeholder="shoes" className="!py-2 text-xs" />
              <Button variant="outline" size="sm" onClick={addSection} disabled={!newId.trim()} className="shrink-0">
                <Icon name="plus" size={13} />
              </Button>
            </div>
          </div>
        </Card>

        {/* Section editor */}
        <div className="lg:col-span-3 space-y-6">
          {active ? (
            <>
              <Card title={sectionLabel(active)} subtitle={t('admin.sizeGuide.sectionHint')}>
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                    <span className="text-sm font-semibold text-midnight-900">{t('admin.sizeGuide.sectionEnabled')}</span>
                    <Toggle checked={active.enabled !== false} onChange={(v) => setActive({ enabled: v })} />
                  </div>
                  <Field label={t('admin.sizeGuide.customTitle')} hint={t('admin.sizeGuide.customTitleHint')}>
                    <TextInput value={active.title || ''} onChange={(e) => setActive({ title: e.target.value })} placeholder={sectionLabel(active)} />
                  </Field>
                  <Field label={t('admin.sizeGuide.note')} hint={t('admin.sizeGuide.noteHint')}>
                    <Textarea rows={2} value={active.note || ''} onChange={(e) => setActive({ note: e.target.value })} />
                  </Field>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 mb-2">{t('admin.sizeGuide.columns')}</p>
                    <div className="flex flex-wrap gap-2">
                      {SIZE_MEASURE_KEYS.map((k) => (
                        <button
                          key={k}
                          onClick={() => toggleCol(k)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                            (active.columns || []).includes(k)
                              ? 'bg-midnight-900 border-midnight-900 text-white'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-midnight-900/40'
                          }`}
                        >
                          {t(`sizeGuide.cols.${k}`)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              <Card
                title={t('admin.sizeGuide.rows')}
                subtitle={t('admin.sizeGuide.rowsHint')}
                actions={<Button variant="outline" size="sm" onClick={addRow}><Icon name="plus" size={14} /> {t('admin.sizeGuide.addRow')}</Button>}
              >
                {(active.columns || []).length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-4">{t('admin.sizeGuide.noColumns')}</p>
                ) : (
                  <div className="space-y-2">
                    <div className="grid gap-2 items-center" style={{ gridTemplateColumns: `5rem repeat(${active.columns.length}, minmax(4rem,1fr)) 7rem` }}>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">{t('sizeGuide.code')}</span>
                      {active.columns.map((c) => (
                        <span key={c} className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t(`sizeGuide.cols.${c}`)}</span>
                      ))}
                      <span />
                    </div>
                    {(active.rows || []).map((row, i) => (
                      <div key={i} className="grid gap-2 items-center" style={{ gridTemplateColumns: `5rem repeat(${active.columns.length}, minmax(4rem,1fr)) 7rem` }}>
                        <TextInput value={row.code} onChange={(e) => setRow(i, { code: e.target.value })} dir="ltr" className="!py-2 text-xs font-bold" placeholder="M" />
                        {active.columns.map((c) => (
                          <TextInput
                            key={c}
                            dir="ltr"
                            value={row.values?.[c] || ''}
                            onChange={(e) => setRow(i, { values: { ...(row.values || {}), [c]: e.target.value } })}
                            className="!py-2 text-xs"
                            placeholder="—"
                          />
                        ))}
                        <div className="flex items-center gap-0.5">
                          <button onClick={() => moveRow(i, -1)} disabled={i === 0} className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-30">
                            <Icon name="chevronDown" size={13} className="rotate-180" />
                          </button>
                          <button onClick={() => moveRow(i, 1)} disabled={i === active.rows.length - 1} className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-30">
                            <Icon name="chevronDown" size={13} />
                          </button>
                          <button onClick={() => removeRow(i)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600">
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {(active.rows || []).length === 0 && (
                      <p className="text-sm text-slate-400 text-center py-4">{t('admin.sizeGuide.noRows')}</p>
                    )}
                  </div>
                )}
              </Card>
            </>
          ) : (
            <Card>
              <p className="text-sm text-slate-400 text-center py-8">{t('admin.sizeGuide.noSections')}</p>
            </Card>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <Button size="lg" onClick={() => toast(t('admin.common.saved'))}>{t('admin.common.save')}</Button>
      </div>
    </div>
  )
}
