import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHero, Breadcrumb } from '../components/Layout.jsx'
import Icon from '../components/Icons.jsx'
import { useStore } from '../context/StoreContext.jsx'

const SECTION_ICONS = { women: 'user', men: 'user', kids: 'star', baby: 'heart', watches: 'zap' }

export default function SizeGuide() {
  const { t } = useTranslation()
  const { siteData } = useStore()
  const guide = siteData?.sizeGuide || {}
  const sections = (guide.sections || []).filter((s) => s.enabled !== false)
  const [activeId, setActiveId] = useState(sections[0]?.id || null)
  const active = sections.find((s) => s.id === activeId) || sections[0]

  const sectionLabel = (s) => t(`sizeGuide.sections.${s.id}`, { defaultValue: s.title || s.id })
  const colLabel = (k) => t(`sizeGuide.cols.${k}`, { defaultValue: k })

  return (
    <div>
      <PageHero title={t('sizeGuide.title')} subtitle={guide.intro?.trim() || t('sizeGuide.subtitle')} crumb={t('sizeGuide.title')} theme="info" />
      <Breadcrumb items={[{ label: t('sizeGuide.title') }]} />

      <div className="max-w-5xl mx-auto px-4 py-10 md:py-14">
        {/* Section tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-8">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold border transition-all ${
                active?.id === s.id
                  ? 'bg-midnight-900 border-midnight-900 text-white dark:bg-white dark:text-midnight-950 dark:border-white'
                  : 'bg-white dark:bg-midnight-900 border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:border-brand-400'
              }`}
            >
              <Icon name={SECTION_ICONS[s.id] || 'tag'} size={15} />
              {sectionLabel(s)}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {active && (
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {active.note?.trim() ? (
                <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800/40 px-5 py-4 flex gap-3">
                  <Icon name="info" size={18} className="text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-900 dark:text-amber-200 leading-relaxed">{active.note}</p>
                </div>
              ) : null}

              {active.columns?.length > 0 && active.rows?.length > 0 ? (
                <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-midnight-900 shadow-soft overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-midnight-950/60 flex items-center justify-between">
                    <p className="font-semibold text-midnight-900 dark:text-white">{sectionLabel(active)}</p>
                    <span className="text-xs text-slate-400">{t('sizeGuide.unit')}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[540px]">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-white/10">
                          <th className="px-5 py-3.5 text-start text-[11px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50/60 dark:bg-brand-950/30">
                            {t('sizeGuide.code')}
                          </th>
                          {active.columns.map((c) => (
                            <th key={c} className="px-5 py-3.5 text-start text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              {colLabel(c)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                        {active.rows.map((row, i) => (
                          <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors">
                            <td className="px-5 py-3.5 font-bold text-midnight-900 dark:text-white bg-slate-50/60 dark:bg-white/5">{row.code}</td>
                            {active.columns.map((c) => (
                              <td key={c} className="px-5 py-3.5 text-slate-600 dark:text-slate-300" dir="ltr">
                                {row.values?.[c] || '—'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                !active.note?.trim() && (
                  <div className="rounded-2xl border border-slate-100 dark:border-white/10 bg-white dark:bg-midnight-900 p-10 text-center text-sm text-slate-400">
                    {t('sizeGuide.empty')}
                  </div>
                )
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/fitting-room"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:brightness-110 transition-all"
                >
                  <Icon name="sparkle" size={16} />
                  {t('sizeGuide.tryFitting')}
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/15 px-6 py-3 text-sm font-semibold text-midnight-900 dark:text-white hover:border-brand-400 transition-colors"
                >
                  <Icon name="headset" size={16} />
                  {t('sizeGuide.askHelp')}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
