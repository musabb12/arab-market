import React, { useState } from 'react'
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { useStore } from '../context/StoreContext.jsx'
import { api } from '../api/client.js'
import Icon from '../components/Icons.jsx'
import { headerFontFamily } from '../data/siteDefaults.js'

function AuthShell({ title, subtitle, cta, children, side, wide = false }) {
  const { siteData } = useStore()
  const lp = siteData?.loginPage || {}
  const lpFont = headerFontFamily(lp.font)
  return (
    <div
      className="relative overflow-hidden min-h-[80vh] bg-gradient-to-br from-slate-50 via-white to-brand-50/40"
      style={{
        ...(lp.bgColor ? { background: lp.bgColor } : {}),
        ...(lp.bgImage ? { backgroundImage: `url(${lp.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {})
      }}
    >
      <div
        className="pointer-events-none absolute -top-32 start-1/4 h-80 w-80 rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(224,68,24,0.2), transparent 70%)' }}
      />
      <div className="relative max-w-6xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="hidden lg:block"
        >
          <div className="relative">
            <img src={side.image} alt="" className="rounded-3xl shadow-lift aspect-[4/5] object-cover w-full max-w-md mx-auto" />
            {side.perks?.length > 0 && (
              <div className="absolute top-5 start-5 end-5 bg-midnight-900/80 backdrop-blur rounded-2xl p-4 shadow-lift border border-white/10">
                <div className="grid grid-cols-2 gap-2.5">
                  {side.perks.map((perk, i) => (
                    <span key={i} className="flex items-center gap-2 text-[11px] font-semibold text-white">
                      <Icon name={perk.icon} size={13} className="text-brand-400 shrink-0" />
                      {perk.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur rounded-2xl p-5 shadow-lift border border-white/80">
              <p className="font-display text-lg font-semibold text-midnight-900 mb-1">{side.quote}</p>
              <p className="text-xs text-slate-600">{side.author}</p>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className={`${wide ? 'max-w-xl' : 'max-w-md'} mx-auto w-full`}
        >
          <div className="bg-white rounded-3xl border border-slate-100 shadow-soft p-8">
            <p
              className="font-display text-2xl md:text-[1.65rem] font-bold text-midnight-900 leading-snug mb-3"
              style={lpFont ? { fontFamily: lpFont } : undefined}
            >
              {title}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed mb-3">{subtitle}</p>
            {cta && <p className="text-sm font-semibold text-brand-700 mb-7">{cta}</p>}
            {!cta && <div className="mb-4" />}
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

const sideImages = {
  login: {
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80'
  },
  register: {
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80'
  }
}

const input = 'w-full border border-slate-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-50 transition-all placeholder:text-slate-500'

export function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { login, siteData } = useStore()
  const texts = siteData?.texts || {}
  const lp = siteData?.loginPage || {}
  const [form, setForm] = useState({ email: '', password: '', remember: true })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const from = location.state?.from || '/'

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const u = await login({ email: form.email, password: form.password })
      if (u.role === 'seller') navigate('/seller')
      else navigate(from === '/login' || from === '/register' ? '/' : from)
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const side = {
    ...sideImages.login,
    image: lp.sideImage || sideImages.login.image,
    quote: t('auth.welcomeBody'),
    author: t('brand')
  }

  return (
    <AuthShell
      title={texts.loginTitle || t('auth.welcomeTitle')}
      subtitle={texts.loginSubtitle || t('auth.welcomeBody')}
      cta={texts.loginCta || t('auth.welcomeLoginCta')}
      side={side}
    >
      {from && from !== '/' && (
        <div className="mb-4 text-sm text-brand-700 bg-brand-50 border border-brand-100 rounded-xl px-4 py-3">
          {texts.gateMessage || t('auth.gateSubtitle')}
        </div>
      )}
      {error && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t('auth.email')}</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={input} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">{t('auth.password')}</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-600 hover:underline">{t('auth.forgotPassword')}</Link>
          </div>
          <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" className={input} />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} className="h-4 w-4 rounded border-slate-300 accent-brand-600" />
          {t('auth.rememberMe')}
        </label>
        <button type="submit" disabled={loading} className="w-full py-4 rounded-full bg-brand-600 text-white font-semibold transition-all disabled:opacity-60">
          {loading ? '...' : t('auth.signIn')}
        </button>
      </form>
      {siteData?.settings?.allowSignup !== false && (
      <p className="text-center text-sm text-slate-600 mt-6">
        {t('auth.noAccount')} <Link to="/register" className="font-semibold text-brand-600 hover:underline">{t('auth.createOne')}</Link>
      </p>
      )}
      <p className="text-center text-xs text-slate-500 mt-3">
        {t('auth.wantToSell')} <Link to="/sell" className="text-brand-600 font-semibold hover:underline">{t('auth.applyMerchant')}</Link>
      </p>
    </AuthShell>
  )
}

const COUNTRY_CODES = ['SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'JO', 'LB', 'EG', 'IQ', 'SY', 'PS', 'YE', 'LY', 'TN', 'DZ', 'MA', 'SD', 'TR', 'GB', 'US', 'FR', 'DE', 'ES', 'IT']
const DIAL_CODES = {
  SA: '+966', AE: '+971', KW: '+965', QA: '+974', BH: '+973', OM: '+968', JO: '+962', LB: '+961',
  EG: '+20', IQ: '+964', SY: '+963', PS: '+970', YE: '+967', LY: '+218', TN: '+216', DZ: '+213',
  MA: '+212', SD: '+249', TR: '+90', GB: '+44', US: '+1', FR: '+33', DE: '+49', ES: '+34', IT: '+39'
}

function passwordScore(pw) {
  let s = 0
  if (pw.length >= 6) s++
  if (pw.length >= 10) s++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return Math.min(s, 4)
}

const PW_COLORS = ['bg-red-500', 'bg-red-500', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-600']
const PW_KEYS = ['pwWeak', 'pwWeak', 'pwFair', 'pwGood', 'pwStrong']

function FieldLabel({ children, optional }) {
  return (
    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
      {children}
      {optional && <span className="text-slate-400 font-normal"> ({optional})</span>}
    </label>
  )
}

function SectionLabel({ icon, children }) {
  return (
    <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 pt-2">
      <Icon name={icon} size={13} />
      {children}
    </p>
  )
}

export function Register() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { register, siteData } = useStore()
  const texts = siteData?.texts || {}
  const lp = siteData?.loginPage || {}
  const [form, setForm] = useState({
    name: '', email: '', phone: '', dial: 'SA', country: '', birthdate: '',
    password: '', confirm: '', type: 'shopper', newsletter: true, agree: false
  })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const from = location.state?.from || '/'

  const countries = React.useMemo(() => {
    try {
      const names = new Intl.DisplayNames([i18n.language], { type: 'region' })
      return COUNTRY_CODES.map((c) => ({ code: c, name: names.of(c) })).sort((a, b) => a.name.localeCompare(b.name, i18n.language))
    } catch {
      return COUNTRY_CODES.map((c) => ({ code: c, name: c }))
    }
  }, [i18n.language])

  const score = passwordScore(form.password)
  const match = form.confirm.length > 0 && form.password === form.confirm

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError(t('auth.passwordMismatch'))
      return
    }
    setLoading(true)
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone ? `${DIAL_CODES[form.dial]} ${form.phone}` : '',
        country: form.country,
        birthdate: form.birthdate,
        newsletter: form.newsletter
      })
      if (form.type === 'seller') navigate('/sell')
      else navigate(from === '/login' || from === '/register' ? '/' : from)
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const side = {
    ...sideImages.register,
    image: lp.sideImage || sideImages.register.image,
    quote: t('auth.welcomeBody'),
    author: t('brand'),
    perks: [
      { icon: 'truck', label: t('auth.perkShipping') },
      { icon: 'refresh', label: t('auth.perkReturns') },
      { icon: 'tag', label: t('auth.perkOffers') },
      { icon: 'sparkle', label: t('auth.perkAssistant') }
    ]
  }

  if (siteData?.settings?.allowSignup === false) {
    return <Navigate to="/login" replace />
  }

  return (
    <AuthShell
      title={texts.registerTitle || t('auth.welcomeTitle')}
      subtitle={texts.registerSubtitle || t('auth.welcomeBody')}
      cta={texts.registerCta || t('auth.welcomeRegisterCta')}
      side={side}
      wide
    >
      {error && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <SectionLabel icon="user">{t('auth.personalInfo')}</SectionLabel>
        <div>
          <FieldLabel>{t('auth.name')}</FieldLabel>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('auth.name')} className={input} />
        </div>
        <div>
          <FieldLabel>{t('auth.email')}</FieldLabel>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={input} />
        </div>
        <div>
          <FieldLabel optional={t('common.optional')}>{t('auth.phone')}</FieldLabel>
          <div className="flex gap-2">
            <select
              value={form.dial}
              onChange={(e) => setForm({ ...form, dial: e.target.value })}
              className={`${input} w-28 shrink-0`}
              dir="ltr"
            >
              {COUNTRY_CODES.map((c) => (
                <option key={c} value={c}>{DIAL_CODES[c]}</option>
              ))}
            </select>
            <input
              type="tel"
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^\d\s-]/g, '') })}
              placeholder="5x xxx xxxx"
              className={input}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel optional={t('common.optional')}>{t('auth.country')}</FieldLabel>
            <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={input}>
              <option value="">{t('auth.selectCountry')}</option>
              {countries.map((c) => (
                <option key={c.code} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel optional={t('common.optional')}>{t('auth.birthdate')}</FieldLabel>
            <input type="date" value={form.birthdate} onChange={(e) => setForm({ ...form, birthdate: e.target.value })} className={input} max={new Date().toISOString().slice(0, 10)} />
          </div>
        </div>

        <SectionLabel icon="lock">{t('auth.security')}</SectionLabel>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>{t('auth.password')}</FieldLabel>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className={`${input} pe-11`}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-midnight-900 transition-colors"
                aria-label={t('auth.showPassword')}
              >
                <Icon name="eye" size={17} />
              </button>
            </div>
          </div>
          <div>
            <FieldLabel>{t('auth.confirmPassword')}</FieldLabel>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                minLength={6}
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                placeholder="••••••••"
                className={`${input} pe-11 ${form.confirm && !match ? 'border-red-300 focus:border-red-400 focus:ring-red-50' : ''}`}
              />
              {match && (
                <span className="absolute end-3 top-1/2 -translate-y-1/2 text-emerald-500">
                  <Icon name="check" size={16} />
                </span>
              )}
            </div>
          </div>
        </div>
        {form.password && (
          <div className="flex items-center gap-3">
            <div className="flex-1 flex gap-1">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < score ? PW_COLORS[score] : 'bg-slate-100'}`} />
              ))}
            </div>
            <span className="text-[11px] font-semibold text-slate-500 w-14 text-end">{t(`auth.${PW_KEYS[score]}`)}</span>
          </div>
        )}

        <SectionLabel icon="settings">{t('auth.preferences')}</SectionLabel>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: 'shopper', icon: 'bag', title: t('auth.typeShopper'), hint: t('auth.typeShopperHint') },
            { key: 'seller', icon: 'store', title: t('auth.typeSeller'), hint: t('auth.typeSellerHint') }
          ].map((opt) => (
            <button
              type="button"
              key={opt.key}
              onClick={() => setForm({ ...form, type: opt.key })}
              className={`flex items-start gap-3 p-3.5 rounded-2xl border text-start transition-all ${form.type === opt.key ? 'border-brand-400 bg-brand-50/60 shadow-soft' : 'border-slate-200 hover:border-slate-300'}`}
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${form.type === opt.key ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                <Icon name={opt.icon} size={16} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-midnight-900">{opt.title}</span>
                <span className="block text-[11px] text-slate-500 mt-0.5 leading-relaxed">{opt.hint}</span>
              </span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={form.newsletter} onChange={(e) => setForm({ ...form, newsletter: e.target.checked })} className="h-4 w-4 rounded border-slate-300 accent-brand-600" />
          {t('auth.newsletterOptIn')}
        </label>
        <label className="flex items-start gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand-600" />
          <span>
            {t('auth.agreePrefix')}{' '}
            <Link to="/info/terms" className="font-semibold text-brand-600 hover:underline">{t('auth.termsLink')}</Link>
            {' '}{t('auth.andWord')}{' '}
            <Link to="/info/privacy" className="font-semibold text-brand-600 hover:underline">{t('auth.privacyLink')}</Link>
          </span>
        </label>
        <button type="submit" disabled={!form.agree || loading || (form.confirm.length > 0 && !match)} className="w-full py-4 rounded-full bg-brand-600 text-white font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-2">
          {loading ? '...' : t('auth.createAccount')}
          {!loading && <Icon name="arrowLeft" size={16} className="ltr:rotate-180" />}
        </button>
      </form>
      <p className="text-center text-sm text-slate-600 mt-6">
        {t('auth.haveAccount')} <Link to="/login" className="font-semibold text-brand-600 hover:underline">{t('auth.signIn')}</Link>
      </p>
    </AuthShell>
  )
}

export function ForgotPassword() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const side = {
    ...sideImages.login,
    quote: t('auth.welcomeBody'),
    author: t('brand')
  }

  return (
    <AuthShell title={t('auth.resetTitle')} subtitle={t('auth.resetSubtitle')} side={side}>
      {error && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</div>}
      {sent ? (
        <div className="text-center py-6">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mb-4">
            <Icon name="check" size={28} />
          </span>
          <p className="text-sm text-slate-600">{t('auth.resetSent')}</p>
        </div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            setError('')
            try {
              await api.forgotPassword({ email })
              setSent(true)
            } catch (err) {
              setError(err.message || 'Request failed')
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">{t('auth.email')}</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={input} />
          </div>
          <button type="submit" className="w-full py-4 rounded-full bg-brand-600 text-white font-semibold transition-all">
            {t('auth.sendReset')}
          </button>
        </form>
      )}
      <p className="text-center text-sm text-slate-600 mt-6">
        <Link to="/login" className="font-semibold text-brand-600 hover:underline flex items-center justify-center gap-1">
          <Icon name="arrowRight" size={14} className="rotate-180" />
          {t('auth.backToLogin')}
        </Link>
      </p>
    </AuthShell>
  )
}
