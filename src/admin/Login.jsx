import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { useTranslation } from 'react-i18next'
import Icon from '../components/Icons.jsx'
import { motion } from 'framer-motion'

export default function AdminLogin() {
  const { adminLogin } = useStore()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    const ok = await adminLogin(username.trim(), password)
    setLoading(false)
    if (ok) {
      navigate('/admin/dashboard', { replace: true })
    } else {
      setError(t('admin.login.error'))
    }
  }

  const input =
    'w-full border border-slate-300 rounded-lg py-3 text-sm text-midnight-900 bg-white ps-11 pe-11 ' +
    'outline-none transition-all focus:border-midnight-600 focus:ring-4 focus:ring-midnight-900/10 placeholder:text-slate-400'

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f5f8]">
      {/* ===== official header ===== */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-midnight-900">
              <Icon name="gem" size={19} className="text-brand-400" />
            </span>
            <div className="flex items-center gap-3.5">
              <div>
                <p className="font-display text-base font-bold leading-none text-midnight-900">Ciar VIP</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-midnight-500">
                  {t('admin.controlCenter')}
                </p>
              </div>
              <span className="hidden h-8 w-px bg-slate-200 sm:block" />
              <span className="hidden text-xs font-semibold text-midnight-600 sm:block">{t('admin.login.portalName')}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-midnight-600">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {t('admin.login.allSystems')}
          </div>
        </div>
      </header>

      {/* ===== body ===== */}
      <main className="relative flex flex-1 items-center justify-center px-4 py-14">
        <div
          aria-hidden
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to left, rgba(15,33,55,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,33,55,0.045) 1px, transparent 1px)',
            backgroundSize: '44px 44px'
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative w-full max-w-[420px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lift"
        >
          <div className="h-1 w-full bg-gradient-to-l from-brand-600 via-brand-500 to-midnight-900" />

          <div className="px-8 pb-8 pt-9">
            <div className="mb-7 text-center">
              <span className="mx-auto mb-4 flex h-[52px] w-[52px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                <Icon name="shield" size={24} className="text-midnight-800" />
              </span>
              <h1 className="font-display text-xl font-bold text-midnight-900">{t('admin.login.title')}</h1>
              <p className="mt-1.5 text-[13px] font-medium text-midnight-500">{t('admin.login.subtitle')}</p>
            </div>

            {error && (
              <motion.div
                key={error}
                initial={{ opacity: 0 }}
                animate={{ x: [0, -7, 7, -4, 4, 0], opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-700"
              >
                <Icon name="info" size={15} className="shrink-0" />
                {error}
              </motion.div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-midnight-800">{t('admin.login.username')}</label>
                <div className="relative">
                  <Icon name="user" size={17} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={input}
                    autoComplete="username"
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-midnight-800">{t('admin.login.password')}</label>
                <div className="relative">
                  <Icon name="lock" size={17} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={input}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-midnight-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={17} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !username.trim() || !password}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-midnight-900 py-3.5 text-sm font-bold tracking-wide text-white transition-all hover:bg-midnight-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    {t('admin.login.signingIn')}
                  </>
                ) : (
                  <>
                    <Icon name="lock" size={15} />
                    {t('admin.login.submit')}
                  </>
                )}
              </button>
            </form>

            <div className="mt-7 border-t border-slate-100 pt-5">
              <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 px-4 py-3">
                <Icon name="info" size={15} className="mt-0.5 shrink-0 text-midnight-500" />
                <p className="text-[11px] leading-relaxed text-midnight-500">{t('admin.login.restrictedNotice')}</p>
              </div>
              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-midnight-500">
                <Icon name="lock" size={12} />
                {t('admin.login.secureBadge')}
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* ===== official footer ===== */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl flex-wrap items-center justify-between gap-2 px-6">
          <p className="text-[11px] font-medium text-midnight-500">
            {t('admin.login.copyright', { year: new Date().getFullYear() })}
          </p>
          <div className="flex items-center gap-5">
            <Link to="/" className="text-[11px] font-semibold text-midnight-600 transition-colors hover:text-brand-600">
              {t('common.backHome')}
            </Link>
            <span className="h-3 w-px bg-slate-300" />
            <span className="text-[11px] font-semibold text-slate-400" dir="ltr">
              Ciar VIP Admin · v2.4
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
