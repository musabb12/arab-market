import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Toggle, Button, Field, Textarea, inputClass } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'

function SettingRow({ icon, title, hint, checked, onChange, warn = false }) {
  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-100 bg-white hover:border-brand-200 hover:shadow-soft transition-all">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
            checked ? (warn ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600') : 'bg-slate-50 text-slate-400'
          }`}
        >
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

function GroupCard({ icon, title, hint, children }) {
  return (
    <Card bodyClass="p-4">
      <div className="flex items-center gap-3 mb-4 px-1">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-midnight-900 text-white">
          <Icon name={icon} size={16} />
        </span>
        <div>
          <h3 className="font-semibold text-midnight-900 text-sm">{title}</h3>
          {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </Card>
  )
}

function NumberSetting({ icon, title, hint, value, onChange, min = 0, max = 999, badge }) {
  return (
    <div className="p-4 rounded-2xl border border-slate-100 bg-white hover:border-brand-200 hover:shadow-soft transition-all">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Icon name={icon} size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-midnight-900">{title}</p>
            {hint && <p className="text-xs text-slate-400 mt-0.5">{hint}</p>}
          </div>
        </div>
        <input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`${inputClass} w-24 text-center font-bold`}
        />
      </div>
      {badge}
    </div>
  )
}

export default function SystemSettings() {
  const { t } = useTranslation()
  const { siteData, updateSite, resetSiteData, toast, products, orders, users } = useStore()
  const { settings } = siteData

  const set = (k, v, silent = false) => {
    updateSite((prev) => ({ ...prev, settings: { ...prev.settings, [k]: v } }))
    if (!silent) toast(t('admin.common.saved'))
  }

  const [confirmReset, setConfirmReset] = useState(false)

  const reset = () => {
    resetSiteData()
    toast(t('admin.common.saved'))
    setConfirmReset(false)
  }

  const maintenance = !!settings.maintenanceMode
  const lowStockCount = products.filter((p) => p.stock <= (settings.lowStockThreshold || 0)).length

  const stats = [
    { icon: 'box', value: products.length, label: t('admin.system.statProducts') },
    { icon: 'bag', value: orders.length, label: t('admin.system.statOrders') },
    { icon: 'user', value: users.length, label: t('admin.system.statUsers') },
    { icon: 'bell', value: lowStockCount, label: t('admin.system.statLowStock') }
  ]

  return (
    <div>
      <SectionTitle title={t('admin.system.title')} subtitle={t('admin.system.subtitle')} />

      {/* Status hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-midnight-950 text-white p-6 md:p-8 mb-6"
      >
        <div className="absolute -top-24 -end-16 h-64 w-64 rounded-full bg-brand-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-28 -start-10 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-400 mb-2">Ciar VIP</p>
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className={`absolute inline-flex h-full w-full rounded-full animate-ping opacity-60 ${maintenance ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                <span className={`relative inline-flex h-3 w-3 rounded-full ${maintenance ? 'bg-amber-400' : 'bg-emerald-400'}`} />
              </span>
              <h2 className="font-display text-2xl font-semibold">
                {maintenance ? t('admin.system.storeMaintenance') : t('admin.system.storeLive')}
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-2">{t('admin.system.overview')}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stats.map((s, i) => (
              <div key={i} className="rounded-2xl bg-white/5 border border-white/10 px-5 py-3 text-center backdrop-blur-sm min-w-[92px]">
                <Icon name={s.icon} size={15} className="mx-auto mb-1.5 text-brand-400" />
                <p className="text-xl font-bold leading-none">{s.value}</p>
                <p className="text-[10px] text-slate-400 mt-1.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        <GroupCard icon="lock" title={t('admin.system.access')} hint={t('admin.system.accessHint')}>
          <SettingRow
            icon="refresh"
            warn
            title={t('admin.system.maintenance')}
            hint={t('admin.system.maintenanceHint')}
            checked={maintenance}
            onChange={(v) => set('maintenanceMode', v)}
          />
          <SettingRow
            icon="user"
            title={t('admin.system.requireLogin')}
            hint={t('admin.system.requireLoginHint')}
            checked={settings.requireLogin !== false}
            onChange={(v) => set('requireLogin', v)}
          />
          {maintenance && (
            <Field label={t('admin.system.maintenanceMessage')} hint={t('admin.system.maintenanceMessageHint')}>
              <Textarea
                rows={2}
                value={settings.maintenanceMessage || ''}
                onChange={(e) => set('maintenanceMessage', e.target.value, true)}
                placeholder={t('admin.system.maintenanceMessagePlaceholder')}
              />
            </Field>
          )}
          <SettingRow
            icon="sparkle"
            title={t('admin.system.allowSignup')}
            hint={t('admin.system.allowSignupHint')}
            checked={settings.allowSignup !== false}
            onChange={(v) => set('allowSignup', v)}
          />
        </GroupCard>

        <GroupCard icon="bag" title={t('admin.system.shopping')} hint={t('admin.system.shoppingHint')}>
          <SettingRow
            icon="creditCard"
            title={t('admin.system.checkoutEnabled')}
            hint={t('admin.system.checkoutEnabledHint')}
            checked={settings.checkoutEnabled !== false}
            onChange={(v) => set('checkoutEnabled', v)}
          />
          <SettingRow
            icon="heart"
            title={t('admin.system.allowWishlist')}
            hint={t('admin.system.allowWishlistHint')}
            checked={settings.allowWishlist !== false}
            onChange={(v) => set('allowWishlist', v)}
          />
          <SettingRow
            icon="compare"
            title={t('admin.system.allowCompare')}
            hint={t('admin.system.allowCompareHint')}
            checked={settings.allowCompare !== false}
            onChange={(v) => set('allowCompare', v)}
          />
          <NumberSetting
            icon="ruler"
            title={t('admin.system.maxCompare')}
            value={settings.maxCompare}
            min={2}
            max={6}
            onChange={(v) => set('maxCompare', v, true)}
          />
        </GroupCard>

        <GroupCard icon="layoutGrid" title={t('admin.system.storefront')} hint={t('admin.system.storefrontHint')}>
          <SettingRow
            icon="star"
            title={t('admin.system.showTestimonials')}
            hint={t('admin.system.showTestimonialsHint')}
            checked={settings.homeShowTestimonials !== false}
            onChange={(v) => set('homeShowTestimonials', v)}
          />
          <SettingRow
            icon="tag"
            title={t('admin.system.showRareBrands')}
            hint={t('admin.system.showRareBrandsHint')}
            checked={settings.homeShowRareBrands !== false}
            onChange={(v) => set('homeShowRareBrands', v)}
          />
          <SettingRow
            icon="creditCard"
            title={t('admin.system.showPayments')}
            hint={t('admin.system.showPaymentsHint')}
            checked={settings.homeShowPayments !== false}
            onChange={(v) => set('homeShowPayments', v)}
          />
          <SettingRow
            icon="sparkle"
            title={t('admin.system.showSpotlight')}
            hint={t('admin.system.showSpotlightHint')}
            checked={settings.homeShowSpotlight !== false}
            onChange={(v) => set('homeShowSpotlight', v)}
          />
          <SettingRow
            icon="star"
            title={t('admin.system.showRatings')}
            hint={t('admin.system.showRatingsHint')}
            checked={settings.productCardShowRating !== false}
            onChange={(v) => set('productCardShowRating', v)}
          />
        </GroupCard>

        <GroupCard icon="headset" title={t('admin.system.channels')} hint={t('admin.system.channelsHint')}>
          <SettingRow
            icon="chat"
            title={t('admin.system.chatEnabled')}
            hint={t('admin.system.chatEnabledHint')}
            checked={settings.chatEnabled !== false}
            onChange={(v) => set('chatEnabled', v)}
          />
          <SettingRow
            icon="whatsapp"
            title={t('admin.system.whatsappEnabled')}
            hint={t('admin.system.whatsappEnabledHint')}
            checked={settings.whatsappEnabled !== false}
            onChange={(v) => set('whatsappEnabled', v)}
          />
        </GroupCard>

        <GroupCard icon="box" title={t('admin.system.inventory')} hint={t('admin.system.inventoryHint')}>
          <NumberSetting
            icon="bell"
            title={t('admin.system.lowStock')}
            value={settings.lowStockThreshold}
            onChange={(v) => set('lowStockThreshold', v, true)}
            badge={
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2">
                <span className={`h-2 w-2 rounded-full ${lowStockCount ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                {lowStockCount} {t('admin.system.belowThreshold')}
              </div>
            }
          />
        </GroupCard>
      </div>

      {/* Danger zone */}
      <div className="mt-6">
        <div className="rounded-2xl border border-red-200 bg-white shadow-soft overflow-hidden">
          <div className="px-5 py-4 border-b border-red-100 bg-red-50/60 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white">
              <Icon name="info" size={16} />
            </span>
            <div>
              <h3 className="font-semibold text-red-700 text-sm">{t('admin.system.dangerZone')}</h3>
              <p className="text-[11px] text-red-400">{t('admin.system.dangerHint')}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-semibold text-midnight-900">{t('admin.system.resetData')}</p>
              <p className="text-xs text-slate-500 mt-0.5">{t('admin.system.resetHint')}</p>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setConfirmReset(false)}>{t('admin.common.cancel')}</Button>
                <Button variant="danger" onClick={reset}><Icon name="trash" size={15} /> {t('admin.common.reset')}</Button>
              </div>
            ) : (
              <Button variant="danger" onClick={() => setConfirmReset(true)}><Icon name="trash" size={15} /> {t('admin.system.resetData')}</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
