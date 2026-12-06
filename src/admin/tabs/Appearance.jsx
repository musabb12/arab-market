import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../context/StoreContext.jsx'
import { SectionTitle, Card, Field, TextInput, Textarea, Button, Select } from '../ui.jsx'
import Icon from '../../components/Icons.jsx'
import ImageUploader from '../../components/ImageUploader.jsx'
import { HEADER_FONTS, TEXT_SIZES, headerFontFamily } from '../../data/siteDefaults.js'

const SWATCHES = [
  { name: 'Ciar Flame', brand: '#e04418', accent: '#0f2137' },
  { name: 'Coral Navy', brand: '#f25c2a', accent: '#1c3045' },
  { name: 'Ember', brand: '#bc3412', accent: '#0a1628' },
  { name: 'Emerald', brand: '#059669', accent: '#0f2137' },
  { name: 'Ocean', brand: '#0d9488', accent: '#0f2137' },
  { name: 'Amber', brand: '#ea580c', accent: '#1c3045' }
]

function ColorField({ label, value, onChange, clearTitle }) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || '#ffffff'}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 rounded-lg border border-slate-200 cursor-pointer shrink-0"
        />
        <TextInput dir="ltr" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="#ffffff" />
        {value ? (
          <button onClick={() => onChange('')} title={clearTitle} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 shrink-0">
            <Icon name="close" size={14} />
          </button>
        ) : null}
      </div>
    </Field>
  )
}

export default function Appearance() {
  const { t } = useTranslation()
  const { siteData, updateSite, toast } = useStore()
  const { settings, content } = siteData

  const [draft, setDraft] = useState(settings)
  const typo = siteData.typography || {}
  const texts = siteData.texts || {}
  const loginPage = siteData.loginPage || {}
  const adminTypo = siteData.adminTypography || {}

  const setTypo = (patch) => updateSite((prev) => ({ ...prev, typography: { ...(prev.typography || {}), ...patch } }))
  const setAdminTypo = (patch) => updateSite((prev) => ({ ...prev, adminTypography: { ...(prev.adminTypography || {}), ...patch } }))
  const setTexts = (patch) => updateSite((prev) => ({ ...prev, texts: { ...(prev.texts || {}), ...patch } }))
  const setLoginPage = (patch) => updateSite((prev) => ({ ...prev, loginPage: { ...(prev.loginPage || {}), ...patch } }))

  const apply = () => {
    updateSite((prev) => ({ ...prev, settings: { ...prev.settings, ...draft } }))
    toast(t('admin.common.saved'))
  }

  const loginFont = headerFontFamily(loginPage.font)

  return (
    <div>
      <SectionTitle title={t('admin.appearance.title')} subtitle={t('admin.appearance.subtitle')} />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card title={t('admin.appearance.siteName')} subtitle={t('admin.appearance.tagline')}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label={t('admin.appearance.siteName')}><TextInput value={draft.siteName} onChange={(e) => setDraft({ ...draft, siteName: e.target.value })} /></Field>
              <Field label={t('admin.appearance.siteSuffix')}><TextInput value={draft.siteSuffix} onChange={(e) => setDraft({ ...draft, siteSuffix: e.target.value })} /></Field>
            </div>
            <Field label={t('admin.appearance.tagline')}><TextInput value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} /></Field>
            <Field label={t('admin.appearance.logoText')}><TextInput value={draft.logoText} maxLength={2} onChange={(e) => setDraft({ ...draft, logoText: e.target.value })} /></Field>
          </div>
        </Card>

        <Card title={t('admin.appearance.brandColor')} subtitle={t('admin.appearance.accentColor')}>
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Field label={t('admin.appearance.brandColor')}>
                <div className="flex items-center gap-3">
                  <input type="color" value={draft.brandColor} onChange={(e) => setDraft({ ...draft, brandColor: e.target.value })} className="h-10 w-14 rounded-lg border border-slate-200 cursor-pointer" />
                  <TextInput value={draft.brandColor} onChange={(e) => setDraft({ ...draft, brandColor: e.target.value })} />
                </div>
              </Field>
              <Field label={t('admin.appearance.accentColor')}>
                <div className="flex items-center gap-3">
                  <input type="color" value={draft.accentColor} onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })} className="h-10 w-14 rounded-lg border border-slate-200 cursor-pointer" />
                  <TextInput value={draft.accentColor} onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })} />
                </div>
              </Field>
            </div>
            <div>
              <div className="flex flex-wrap gap-2">
                {SWATCHES.map((s) => (
                  <button
                    key={s.name}
                    onClick={() => setDraft({ ...draft, brandColor: s.brand, accentColor: s.accent })}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:border-brand-400 transition-colors"
                  >
                    <span className="h-5 w-5 rounded-full" style={{ background: s.brand }} />
                    <span className="text-xs font-semibold text-slate-600">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-3">
              <div className="flex-1 rounded-xl px-4 py-3 text-white text-sm font-semibold" style={{ background: draft.brandColor }}>{t('admin.appearance.brandColor')}</div>
              <div className="flex-1 rounded-xl px-4 py-3 text-white text-sm font-semibold" style={{ background: draft.accentColor }}>{t('admin.appearance.accentColor')}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Global typography */}
      <div className="mt-6">
        <Card title={t('admin.typography.title')} subtitle={t('admin.typography.subtitle')}>
          <div className="grid md:grid-cols-3 gap-4">
            <Field label={t('admin.typography.bodyFont')}>
              <Select value={typo.bodyFont || 'default'} onChange={(e) => setTypo({ bodyFont: e.target.value })}>
                {HEADER_FONTS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </Select>
            </Field>
            <Field label={t('admin.typography.bodySize')}>
              <Select value={typo.bodySize || 'default'} onChange={(e) => setTypo({ bodySize: e.target.value })}>
                {TEXT_SIZES.map((s) => (
                  <option key={s.id} value={s.id}>{t(`admin.pages.sizes.${s.id}`)}</option>
                ))}
              </Select>
            </Field>
            <ColorField label={t('admin.typography.bodyColor')} value={typo.bodyColor} onChange={(v) => setTypo({ bodyColor: v })} clearTitle={t('admin.header.clear')} />
            <Field label={t('admin.typography.headingFont')}>
              <Select value={typo.headingFont || 'default'} onChange={(e) => setTypo({ headingFont: e.target.value })}>
                {HEADER_FONTS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </Select>
            </Field>
            <Field label={t('admin.typography.headingSize')}>
              <Select value={typo.headingSize || 'default'} onChange={(e) => setTypo({ headingSize: e.target.value })}>
                {TEXT_SIZES.map((s) => (
                  <option key={s.id} value={s.id}>{t(`admin.pages.sizes.${s.id}`)}</option>
                ))}
              </Select>
            </Field>
            <ColorField label={t('admin.typography.headingColor')} value={typo.headingColor} onChange={(v) => setTypo({ headingColor: v })} clearTitle={t('admin.header.clear')} />
          </div>
          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 px-5 py-4">
            <p className="font-display text-xl font-bold text-midnight-900" style={{ fontFamily: headerFontFamily(typo.headingFont) || undefined, color: typo.headingColor || undefined }}>
              {t('admin.typography.previewHeading')}
            </p>
            <p className="text-sm text-slate-600 mt-1" style={{ fontFamily: headerFontFamily(typo.bodyFont) || undefined, color: typo.bodyColor || undefined }}>
              {t('admin.typography.previewBody')}
            </p>
          </div>
        </Card>
      </div>

      {/* Admin panel typography — applies to every /admin page */}
      <div className="mt-6">
        <Card title={t('admin.typography.panelTitle')} subtitle={t('admin.typography.panelSubtitle')}>
          <div className="grid md:grid-cols-4 gap-4">
            <Field label={t('admin.typography.panelFont')}>
              <Select value={adminTypo.font || 'default'} onChange={(e) => setAdminTypo({ font: e.target.value })}>
                {HEADER_FONTS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </Select>
            </Field>
            <Field label={`${t('admin.typography.panelSize')} — ${adminTypo.size || 15}px`}>
              <input
                type="range" min="13" max="19" step="0.5" dir="ltr"
                value={adminTypo.size || 15}
                onChange={(e) => setAdminTypo({ size: Number(e.target.value) })}
                className="w-full accent-brand-600 mt-3"
              />
            </Field>
            <ColorField label={t('admin.typography.panelTextColor')} value={adminTypo.color} onChange={(v) => setAdminTypo({ color: v })} clearTitle={t('admin.header.clear')} />
            <ColorField label={t('admin.typography.panelHeadingColor')} value={adminTypo.headingColor} onChange={(v) => setAdminTypo({ headingColor: v })} clearTitle={t('admin.header.clear')} />
          </div>
          <p className="mt-3 text-[11px] text-slate-400">{t('admin.typography.panelHint')}</p>
        </Card>
      </div>

      {/* Customer-facing texts */}
      <div className="mt-6">
        <Card title={t('admin.texts.title')} subtitle={t('admin.texts.subtitle')}>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label={t('admin.texts.loginTitle')} hint={t('admin.texts.fallbackHint')}>
              <TextInput value={texts.loginTitle || ''} onChange={(e) => setTexts({ loginTitle: e.target.value })} />
            </Field>
            <Field label={t('admin.texts.loginCta')} hint={t('admin.texts.fallbackHint')}>
              <TextInput value={texts.loginCta || ''} onChange={(e) => setTexts({ loginCta: e.target.value })} />
            </Field>
            <Field label={t('admin.texts.loginSubtitle')} hint={t('admin.texts.fallbackHint')} className="md:col-span-2">
              <Textarea rows={2} value={texts.loginSubtitle || ''} onChange={(e) => setTexts({ loginSubtitle: e.target.value })} />
            </Field>
            <Field label={t('admin.texts.registerCta')} hint={t('admin.texts.fallbackHint')}>
              <TextInput value={texts.registerCta || ''} onChange={(e) => setTexts({ registerCta: e.target.value })} />
            </Field>
            <Field label={t('admin.texts.gateMessage')} hint={t('admin.texts.gateHint')}>
              <TextInput value={texts.gateMessage || ''} onChange={(e) => setTexts({ gateMessage: e.target.value })} />
            </Field>
          </div>
        </Card>
      </div>

      {/* Login page style */}
      <div className="mt-6">
        <Card title={t('admin.loginPage.title')} subtitle={t('admin.loginPage.subtitle')}>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label={t('admin.loginPage.font')}>
              <Select value={loginPage.font || 'default'} onChange={(e) => setLoginPage({ font: e.target.value })}>
                {HEADER_FONTS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </Select>
            </Field>
            <ColorField label={t('admin.loginPage.bgColor')} value={loginPage.bgColor} onChange={(v) => setLoginPage({ bgColor: v })} clearTitle={t('admin.header.clear')} />
            <ImageUploader
              label={t('admin.loginPage.sideImage')}
              value={loginPage.sideImage || ''}
              onChange={(url) => setLoginPage({ sideImage: url })}
              hint={t('admin.loginPage.sideImageHint')}
            media="any"
          />
            <ImageUploader
              label={t('admin.loginPage.bgImage')}
              value={loginPage.bgImage || ''}
              onChange={(url) => setLoginPage({ bgImage: url })}
              hint={t('admin.loginPage.bgImageHint')}
            media="any"
          />
          </div>
          <div
            className="mt-4 rounded-xl overflow-hidden border border-slate-100 h-24 flex items-center justify-center relative"
            style={{
              background: loginPage.bgColor || '#f8fafc',
              ...(loginPage.bgImage ? { backgroundImage: `url(${loginPage.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {})
            }}
          >
            <p className="font-display text-lg font-bold text-midnight-900 bg-white/85 rounded-lg px-4 py-1" style={{ fontFamily: loginFont || undefined }}>
              {texts.loginTitle || t('auth.welcomeTitle')}
            </p>
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card title={t('admin.appearance.preview')} subtitle={t('admin.appearance.subtitle')}>
          <div className="rounded-2xl overflow-hidden border border-slate-100">
            <div className="px-5 py-2.5 text-xs text-white font-medium" style={{ background: draft.brandColor }}>
              {content.announcement}
            </div>
            <div className="px-5 py-5 flex items-center bg-white">
              <span className="font-display text-3xl font-bold tracking-tight text-midnight-900 leading-none">
                {draft.siteName} <span style={{ color: draft.brandColor }}>{draft.siteSuffix}</span>
              </span>
            </div>
            <div className="px-5 py-6 bg-slate-50 flex items-center justify-center">
              <span className="px-6 py-3 rounded-full text-white text-sm font-semibold shadow-lg" style={{ background: draft.brandColor }}>
                {t('admin.common.manage')}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 flex justify-end"><Button size="lg" onClick={apply}>{t('admin.common.save')}</Button></div>
    </div>
  )
}
