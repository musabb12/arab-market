import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icons.jsx'
import { subcategoryLabel, subcategoryImage, productDisplayName } from '../utils/catalog.js'
import { headerFontFamily } from '../data/siteDefaults.js'

function Dropdown({ trigger, children, align = 'right', iconButton = false }) {
  const [open, setOpen] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const ref = useRef(null)
  const panelRef = useRef(null)
  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  // Keep the panel inside the viewport: compute both candidate anchors from the
  // trigger rect (never measure the panel — it may be hidden or mid-animation)
  useLayoutEffect(() => {
    if (!open) { setFlipped(false); return }
    const check = () => {
      const host = ref.current
      const panel = panelRef.current
      if (!host || !panel) return
      const hr = host.getBoundingClientRect()
      if (!hr.width) return
      const w = panel.offsetWidth || 240
      const vw = window.innerWidth
      // left-0 puts left edge at trigger's left; right-0 puts right edge at trigger's right
      const leftOverflow = hr.left + w > vw - 8
      const rightOverflow = hr.right - w < 8
      if (align === 'right') setFlipped(rightOverflow && !leftOverflow)
      else setFlipped(leftOverflow && !rightOverflow)
    }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [open, align])
  const anchor = (align === 'right') !== flipped ? 'right-0' : 'left-0'
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={
          iconButton
            ? `inline-flex items-center gap-1 rounded-full p-2 sm:p-2.5 transition-colors text-midnight-900 dark:text-white ${
                open ? 'bg-slate-100 dark:bg-white/10' : 'hover:bg-slate-50 dark:hover:bg-white/10'
              }`
            : `inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-all ${
                open
                  ? 'border-brand-200 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-midnight-800 hover:border-slate-300 hover:bg-slate-50 dark:border-white/15 dark:bg-midnight-900 dark:text-white dark:hover:bg-midnight-800'
              }`
        }
      >
        {trigger}
        {!iconButton && (
          <Icon name="chevronDown" size={13} className={`opacity-60 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className={`absolute ${anchor} top-full mt-2 bg-white dark:bg-midnight-900 rounded-2xl shadow-lift border border-slate-100 dark:border-white/10 py-2 min-w-[200px] max-w-[calc(100vw-1.5rem)] max-h-[80vh] overflow-y-auto z-50`}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const {
    cartCount,
    wishlist,
    setCartOpen,
    currency,
    setCurrency,
    language,
    setLanguage,
    user,
    logout,
    categories,
    products,
    activeLanguages,
    activeCurrencies,
    settings,
    siteData,
    theme,
    setTheme
  } = useStore()
  const header = siteData?.header || {}
  const canBrowse = Boolean(user) || settings?.requireLogin === false
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const [activeCatKey, setActiveCatKey] = useState(null)
  const [drawerCat, setDrawerCat] = useState(null)
  const [msgIndex, setMsgIndex] = useState(0)
  const catRef = useRef(null)
  const headerRef = useRef(null)
  const stripViewportRef = useRef(null)
  const stripTrackRef = useRef(null)
  const [stripX, setStripX] = useState(0)

  const customTop = (header.topBarMessages || [])
    .map((m, i) => ({ text: m, link: (header.topBarMessageLinks || [])[i] || '' }))
    .filter((x) => x.text && x.text.trim())
  const messages = customTop.length
    ? customTop
    : [{ text: t('topBar.msg1') }, { text: t('topBar.ship') }, { text: t('topBar.msg2') }, { text: t('topBar.msg3') }]
  const topBarSpeed = Math.min(30000, Math.max(2000, Number(header.topBarSpeed) || 4500))
  const logoFont = headerFontFamily(header.logoFont)
  const topBarFont = headerFontFamily(header.topBarFont)
  const navFont = headerFontFamily(header.navFont)
  const barImages = [header.barBgImage, ...(header.barBgImages || [])].filter(Boolean)
  const [bgIndex, setBgIndex] = useState(0)

  useEffect(() => {
    if (barImages.length < 2) return
    const id = setInterval(() => setBgIndex((i) => (i + 1) % barImages.length), 6000)
    return () => clearInterval(id)
  }, [barImages.length])

  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el) return
    const apply = () => document.documentElement.style.setProperty('--site-nav-h', `${el.offsetHeight}px`)
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const id = setInterval(() => setMsgIndex((i) => (i + 1) % messages.length), topBarSpeed)
    return () => clearInterval(id)
  }, [messages.length, topBarSpeed])

  useEffect(() => {
    setCatOpen(false)
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const close = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const submitSearch = (e) => {
    e.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const currentLang = activeLanguages.find((l) => l.code === (language || 'ar'))
  const ltr = i18n.dir() === 'ltr'
  const menuAlign = ltr ? 'right' : 'left'
  const path = location.pathname

  const stripLinks = [
    { to: '/products', label: t('home.forYouAll') },
    { to: '/new-arrivals', label: t('nav.newArrivals') },
    ...categories.map((c) => ({ to: `/category/${c.id}`, label: t(c.nameKey) })),
    { to: '/deals', label: t('nav.deals'), accent: true },
    { to: '/brands', label: t('nav.brands') },
    ...(header.customLinks || []).filter((l) => l.to && l.label).map((l) => ({ to: l.to, label: l.label }))
  ]

  // SHEIN-style mega menu: sidebar rows → circular tiles grid + "picks for you"
  const megaRows = [
    { key: 'new', to: '/new-arrivals', label: t('nav.newArrivals') },
    { key: 'deals', to: '/deals', label: t('nav.deals'), accent: true },
    ...categories.map((c) => ({ key: c.id, to: `/category/${c.id}`, label: t(c.nameKey), cat: c }))
  ]
  const activeRow = megaRows.find((r) => r.key === activeCatKey) || megaRows.find((r) => r.cat) || megaRows[0]

  const productTile = (p) => ({ to: `/product/${p.id}`, img: p.image, label: productDisplayName(p, i18n.language) })
  const megaTiles = (() => {
    if (!activeRow) return []
    if (activeRow.cat) {
      const c = activeRow.cat
      const subTiles = (c.subcategories || []).map((s) => ({
        to: `/products?q=${encodeURIComponent(s)}&category=${c.id}`,
        img: subcategoryImage(s, c.image),
        label: subcategoryLabel(t, s)
      }))
      const catProducts = products
        .filter((p) => p.category === c.id)
        .slice(0, Math.max(0, 24 - subTiles.length))
        .map(productTile)
      return [
        { to: activeRow.to, img: c.image, label: t('nav.shopAll', { defaultValue: 'Shop all' }) },
        ...subTiles,
        ...catProducts
      ]
    }
    const pool = activeRow.key === 'deals'
      ? products.filter((p) => p.badges?.includes('flashSale'))
      : (products.filter((p) => p.badges?.includes('newArrival')).length ? products.filter((p) => p.badges?.includes('newArrival')) : products)
    return pool.slice(0, 24).map(productTile)
  })()

  const featuredPicks = products.filter((p) => p.badges?.includes('featured') || p.badges?.includes('bestSeller'))
  const picksForYou = (featuredPicks.length ? featuredPicks : products).slice(0, 9)

  const getStripMax = () => {
    const viewport = stripViewportRef.current
    const track = stripTrackRef.current
    if (!viewport || !track) return 0
    const viewW = viewport.clientWidth
    if (viewW <= 0) return 0
    let trackW = track.scrollWidth
    if (trackW <= viewW + 2) {
      trackW = Array.from(track.children).reduce((sum, node) => sum + node.getBoundingClientRect().width, 0)
    }
    return Math.max(0, trackW - viewW)
  }

  const scrollStrip = (dir) => {
    const viewport = stripViewportRef.current
    const track = stripTrackRef.current
    if (!viewport || !track) return
    let max = getStripMax()
    const step = Math.max(180, Math.round(Math.max(viewport.clientWidth, 240) * 0.55))
    if (max <= 2) {
      max = Math.max(step * 3, track.children.length * 72 - viewport.clientWidth)
    }
    if (max <= 2) return
    setStripX((prev) => {
      let next = prev + dir * step
      if (next < 0) next = max
      else if (next > max) next = 0
      return Math.max(0, Math.min(max, next))
    })
  }

  useLayoutEffect(() => {
    setStripX(0)
  }, [ltr, language, stripLinks.length])

  useEffect(() => {
    const viewport = stripViewportRef.current
    const track = stripTrackRef.current
    if (!viewport || !track) return
    const clamp = () => {
      const max = Math.max(0, track.scrollWidth - viewport.clientWidth)
      setStripX((prev) => Math.min(prev, max))
    }
    const ro = new ResizeObserver(clamp)
    ro.observe(viewport)
    ro.observe(track)
    window.addEventListener('resize', clamp)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', clamp)
    }
  }, [stripLinks.length, language])

  const drawerLinks = [
    { to: '/', key: 'nav.home' },
    { to: '/deals', key: 'nav.deals' },
    { to: '/new-arrivals', key: 'nav.newArrivals' },
    { to: '/best-sellers', key: 'nav.bestSellers' },
    { to: '/brands', key: 'nav.brands' },
    { to: '/gift-cards', key: 'gifts.title' }
  ]

  const languageMenu = (
    <div className="max-h-80 overflow-y-auto">
      {activeLanguages.map((l) => (
        <button
          key={l.code}
          onClick={() => setLanguage(l.code)}
          className={`w-full text-start px-4 py-2.5 text-sm flex items-center gap-2 transition-colors ${l.code === language ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'}`}
        >
          <span className="flex h-6 w-9 items-center justify-center rounded-md bg-slate-900 text-white text-[10px] font-bold">{l.short || l.code.toUpperCase()}</span>
          <span>{l.name}</span>
          {l.code === language && <Icon name="check" size={14} className="ms-auto" />}
        </button>
      ))}
    </div>
  )

  const currencyMenu = activeCurrencies.map((c) => (
    <button
      key={c.code}
      onClick={() => setCurrency(c.code)}
      className={`w-full text-start px-4 py-2.5 text-sm flex items-center gap-2 transition-colors ${c.code === currency ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'}`}
    >
      <span>{c.code}</span>
      <span className="text-slate-400 text-xs">{c.symbol}</span>
      {c.code === currency && <Icon name="check" size={14} className="ms-auto" />}
    </button>
  ))

  return (
    <header ref={headerRef} className="fixed top-0 inset-x-0 z-50 overflow-x-clip">
      {header.topBarEnabled !== false && (
      <div
        className="hidden md:flex bg-midnight-950 text-white h-8 items-center justify-center overflow-hidden px-4"
        style={{
          ...(header.topBarBg ? { background: header.topBarBg } : {}),
          ...(header.topBarBgImage ? { backgroundImage: `url(${header.topBarBgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {})
        }}
      >
        <AnimatePresence mode="wait">
          <motion.p
            key={`${msgIndex}-${i18n.language}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-[11px] sm:text-xs tracking-wide truncate"
            style={{
              ...(header.topBarColor ? { color: header.topBarColor } : {}),
              ...(topBarFont ? { fontFamily: topBarFont } : {})
            }}
          >
            <span className="text-amber-300 me-2">✦</span>
            {messages[msgIndex].link ? (
              <Link to={messages[msgIndex].link} className="hover:underline underline-offset-2">
                {messages[msgIndex].text}
              </Link>
            ) : (
              messages[msgIndex].text
            )}
          </motion.p>
        </AnimatePresence>
      </div>
      )}

      <div
        className="relative z-20 bg-white dark:bg-midnight-950 border-b border-slate-100 dark:border-white/10"
        style={{
          ...(header.barBg ? { background: header.barBg } : {})
        }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {barImages.map((src, i) => (
            <div
              key={i}
              className="absolute inset-0 transition-opacity duration-1000"
              style={{
                opacity: (barImages.length > 1 ? i === bgIndex % barImages.length : i === 0) ? 1 : 0,
                backgroundImage: `url(${src})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            />
          ))}
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center gap-2 sm:gap-3 md:gap-5">
          <button
            className="md:hidden p-2 -ms-2 text-midnight-900 dark:text-white"
            onClick={() => setMobileOpen(true)}
            aria-label="Menu"
          >
            <Icon name="menu" size={24} />
          </button>

          <Link to="/" className="min-w-0 shrink">
            <span
              className={`block truncate ${logoFont ? '' : 'font-display'} font-extrabold tracking-tight text-midnight-900 dark:text-white text-[1.7rem] sm:text-3xl md:text-[2.4rem] leading-none`}
              style={{
                ...(logoFont ? { fontFamily: logoFont } : {}),
                ...(header.logoSize ? { fontSize: `${header.logoSize}rem` } : {}),
                ...(header.logoColor ? { color: header.logoColor } : {})
              }}
            >
              {settings?.siteName || 'Ciar'} <span className="text-brand-600">{settings?.siteSuffix || 'VIP'}</span>
            </span>
          </Link>

          {header.showSearch !== false && (
          <form onSubmit={submitSearch} className="flex-1 max-w-2xl hidden md:flex items-center relative">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search.placeholder')}
              className="w-full rounded-full border-2 border-midnight-900 dark:border-white/20 bg-white dark:bg-midnight-900 py-2.5 ps-5 pe-14 text-sm text-midnight-900 dark:text-white outline-none transition-colors focus:border-brand-600"
            />
            <button
              type="submit"
              className={`absolute ${ltr ? 'right-1' : 'left-1'} top-1 bottom-1 w-11 rounded-full bg-midnight-900 dark:bg-brand-600 text-white flex items-center justify-center hover:bg-brand-600 transition-colors`}
              aria-label={t('search.button')}
            >
              <Icon name="search" size={17} />
            </button>
          </form>
          )}

          {siteData.fitting?.navLink !== false && (
            <Link
              to="/fitting-room"
              className="hidden md:inline-flex shrink-0 items-center gap-2 px-4 py-2.5 rounded-full bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors shadow-sm"
            >
              <Icon name="ruler" size={17} />
              <span>{t('nav.fittingRoom')}</span>
            </Link>
          )}

          <div className="flex shrink-0 items-center gap-0 sm:gap-1 ms-auto">
            <div className="hidden lg:flex items-center gap-1.5 me-1">
              <Dropdown
                align={menuAlign}
                trigger={
                  <>
                    <Icon name="globe" size={14} />
                    <span className="max-w-[5.5rem] truncate">{currentLang?.name || 'Language'}</span>
                  </>
                }
              >
                {languageMenu}
              </Dropdown>

              <Dropdown
                align={menuAlign}
                trigger={
                  <>
                    <Icon name="creditCard" size={14} />
                    <span>{currency}</span>
                  </>
                }
              >
                {currencyMenu}
              </Dropdown>
            </div>

            {/* Compact language dropdown on small screens */}
            <div className="lg:hidden flex items-center">
              <Dropdown
                iconButton
                align={menuAlign}
                trigger={
                  <>
                    <Icon name="globe" size={20} />
                    <span className="text-[11px] font-bold uppercase">{(language || 'ar').slice(0, 2)}</span>
                  </>
                }
              >
                {languageMenu}
              </Dropdown>
            </div>

            {header.showThemeToggle !== false && (
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="hidden sm:block p-2.5 rounded-full transition-colors hover:bg-slate-50 dark:hover:bg-white/10 text-midnight-900 dark:text-white"
              aria-label={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
              title={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
            </button>
            )}

            {header.showTrackOrder !== false && (
            <Link
              to="/track-order"
              className="hidden xl:flex items-center gap-2 px-3 py-2 text-sm font-medium text-midnight-800 dark:text-slate-200 hover:text-brand-600 transition-colors"
            >
              <Icon name="truck" size={18} />
              <span>{t('nav.trackOrder')}</span>
            </Link>
            )}

            {user ? (
              <Dropdown
                align={menuAlign}
                trigger={
                  <>
                    <Icon name="user" size={14} />
                    <span className="hidden sm:inline max-w-[6rem] truncate">{user.name?.split(' ')[0]}</span>
                  </>
                }
              >
                <Link to="/account" className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">{t('nav.account')}</Link>
                <Link to="/account/orders" className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">{t('nav.orders')}</Link>
                <Link to="/seller" className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">{t('nav.sell')}</Link>
                <button onClick={logout} className="w-full text-start px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">{t('nav.logout')}</button>
              </Dropdown>
            ) : (
              <div className="hidden md:flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-full text-sm font-semibold text-midnight-800 dark:text-white hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
                >
                  {t('topBar.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-full text-sm font-semibold bg-midnight-900 text-white hover:bg-midnight-800 dark:keep-white dark:bg-white dark:text-[#0f2137] dark:hover:bg-slate-100 transition-colors"
                >
                  {t('topBar.register')}
                </Link>
              </div>
            )}

            <Link
              to={canBrowse ? '/wishlist' : '/login'}
              state={canBrowse ? undefined : { from: '/wishlist' }}
              className="relative p-2 sm:p-2.5 rounded-full transition-colors hover:bg-slate-50 dark:hover:bg-white/10"
              aria-label={t('nav.wishlist')}
            >
              <Icon name="heart" size={22} className="text-midnight-900 dark:text-white" />
              {canBrowse && wishlist.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white text-[10px] font-bold">{wishlist.length}</span>
              )}
            </Link>

            <button
              onClick={() => {
                if (!canBrowse) {
                  navigate('/login', { state: { from: '/cart' } })
                  return
                }
                setCartOpen(true)
              }}
              className="relative p-2 sm:p-2.5 rounded-full transition-colors hover:bg-slate-50 dark:hover:bg-white/10"
              aria-label={t('nav.cart')}
            >
              <Icon name="cart" size={22} className="text-midnight-900 dark:text-white" />
              {canBrowse && cartCount > 0 && (
                <span className="absolute -top-0.5 -end-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white text-[10px] font-bold">{cartCount}</span>
              )}
            </button>
          </div>
        </div>

        {(header.showSearch !== false || siteData.fitting?.navLink !== false) && (
        <div className="md:hidden px-4 pb-2.5 flex items-center gap-2">
          {header.showSearch !== false && (
          <form onSubmit={submitSearch} className="flex-1">
            <div className="flex items-center rounded-full border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-midnight-900 overflow-hidden">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('search.placeholder')}
                className="flex-1 bg-transparent px-4 py-2 text-sm outline-none text-midnight-900 dark:text-white"
              />
              <button type="submit" className="px-4 text-midnight-900 dark:text-white" aria-label={t('search.button')}>
                <Icon name="search" size={17} />
              </button>
            </div>
          </form>
          )}
          {siteData.fitting?.navLink !== false && (
            <Link
              to="/fitting-room"
              className="shrink-0 flex items-center justify-center h-9 w-9 rounded-full bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              aria-label={t('nav.fittingRoom')}
              title={t('nav.fittingRoom')}
            >
              <Icon name="ruler" size={17} />
            </Link>
          )}
        </div>
        )}
      </div>

      {header.showNavStrip !== false && (
      <nav
        className="relative z-10 hidden md:block bg-white dark:bg-midnight-950 border-b border-slate-200 dark:border-white/10 shadow-[0_6px_18px_-16px_rgba(15,33,55,0.6)]"
        style={navFont ? { fontFamily: navFont } : undefined}
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2">
          {header.showCategoriesMenu !== false && (
          <div
            className="hidden md:block shrink-0"
            ref={catRef}
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              onClick={() => setCatOpen((o) => !o)}
              className={`flex items-center gap-2 py-3 pe-3 text-sm font-bold transition-colors ${catOpen ? 'text-brand-600' : 'text-midnight-900 dark:text-white hover:text-brand-600'}`}
            >
              <Icon name="menu" size={18} />
              {t('nav.categories')}
              <Icon name="chevronDown" size={15} className={`transition-transform duration-200 ${catOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {catOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-x-0 top-full bg-white dark:bg-midnight-900 shadow-lift border-b border-slate-100 dark:border-white/10 z-50 overflow-hidden"
                >
                  <div className="flex max-h-[480px]">
                    {/* Sidebar — فئات */}
                    <div className="w-48 lg:w-56 shrink-0 overflow-y-auto no-scrollbar border-e border-slate-100 dark:border-white/10 py-3">
                      <p className="px-4 pb-2 flex items-center gap-2 text-sm font-black text-midnight-900 dark:text-white">
                        <Icon name="layoutGrid" size={15} />
                        {t('nav.categories')}
                      </p>
                      {megaRows.map((r) => (
                        <Link
                          key={r.key}
                          to={r.to}
                          onMouseEnter={() => setActiveCatKey(r.key)}
                          onClick={() => setCatOpen(false)}
                          className={`flex items-center gap-2 px-4 py-2.5 text-[13px] transition-colors ${
                            activeRow?.key === r.key
                              ? 'bg-slate-100 dark:bg-white/10 font-bold text-midnight-900 dark:text-white'
                              : r.accent
                                ? 'font-semibold text-red-600 hover:bg-slate-50 dark:hover:bg-white/5'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                          }`}
                        >
                          <span className="truncate">{r.label}</span>
                          <Icon name={ltr ? 'chevronRight' : 'chevronLeft'} size={13} className="ms-auto shrink-0 opacity-50" />
                        </Link>
                      ))}
                    </div>

                    {/* Center — circular tiles for the hovered row */}
                    <div className="flex-1 min-w-0 overflow-y-auto no-scrollbar p-5">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-midnight-900 dark:text-white">
                          {t('nav.mayAlsoLike', { defaultValue: 'You may also like' })}
                        </p>
                        <Link
                          to={activeRow?.to || '/products'}
                          onClick={() => setCatOpen(false)}
                          className="flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                        >
                          {activeRow?.label}
                          <Icon name={ltr ? 'chevronRight' : 'chevronLeft'} size={12} />
                        </Link>
                      </div>
                      <div className="grid grid-cols-4 gap-x-3 gap-y-5 lg:grid-cols-7 xl:grid-cols-8">
                        {megaTiles.map((tile, i) => (
                          <Link
                            key={`${activeRow?.key}-${i}`}
                            to={tile.to}
                            onClick={() => setCatOpen(false)}
                            className="group flex flex-col items-center gap-1.5"
                          >
                            <img
                              src={tile.img}
                              alt=""
                              loading="lazy"
                              className="h-16 w-16 rounded-full object-cover ring-1 ring-slate-200 transition-all group-hover:scale-105 group-hover:ring-amber-500 dark:ring-white/15 lg:h-[4.5rem] lg:w-[4.5rem]"
                            />
                            <span className="line-clamp-2 w-full text-center text-[10px] leading-tight text-slate-500 group-hover:text-brand-600 dark:text-slate-400">
                              {tile.label}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Picks for you — مختارات من أجلك */}
                    <div className="hidden w-60 shrink-0 overflow-y-auto no-scrollbar border-s border-slate-100 p-5 dark:border-white/10 lg:block">
                      <p className="mb-4 flex items-center gap-1.5 text-sm font-black text-brand-600">
                        <Icon name="layoutGrid" size={15} />
                        {t('nav.picksForYou', { defaultValue: 'Picks for you' })}
                      </p>
                      <div className="grid grid-cols-3 gap-3">
                        {picksForYou.map((p) => (
                          <Link
                            key={p.id}
                            to={`/product/${p.id}`}
                            onClick={() => setCatOpen(false)}
                            title={p.name}
                            className="group"
                          >
                            <img
                              src={p.image}
                              alt=""
                              loading="lazy"
                              className="h-16 w-16 rounded-full object-cover ring-1 ring-slate-200 transition-all group-hover:scale-105 group-hover:ring-brand-500 dark:ring-white/15"
                            />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Bottom fade — blur + gradient like SHEIN */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 backdrop-blur-[3px] [mask-image:linear-gradient(to_top,black_0%,transparent_100%)]" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/90 via-white/50 to-transparent dark:from-midnight-900/90 dark:via-midnight-900/50" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          )}

          <div className="flex flex-1 min-w-0 max-w-full items-center gap-1.5 overflow-hidden">
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); scrollStrip(-1) }}
              aria-label={t('common.previous', { defaultValue: 'Previous' })}
              className="relative z-10 shrink-0 flex h-9 w-9 items-center justify-center rounded-full border border-midnight-900 bg-midnight-900 text-white shadow-md transition-all duration-200 hover:bg-brand-600 hover:border-brand-600 active:scale-95 dark:border-white dark:bg-white dark:text-midnight-950 dark:hover:bg-brand-600 dark:hover:border-brand-600 dark:hover:text-white"
            >
              <Icon name="chevronLeft" size={18} strokeWidth={2.4} className="rtl:rotate-180" />
            </button>

            <div ref={stripViewportRef} className="relative min-w-0 flex-1 max-w-full overflow-hidden">
              <div
                ref={stripTrackRef}
                className="flex w-max items-center gap-0.5 will-change-transform transition-transform duration-300 ease-out"
                style={{ transform: `translate3d(${(ltr ? -stripX : stripX)}px, 0, 0)` }}
              >
                {stripLinks.map((l) => {
                  const active = path === l.to
                  return (
                    <Link
                      key={l.to}
                      to={l.to}
                      className={`relative shrink-0 whitespace-nowrap px-3 py-3 text-[13px] font-semibold transition-colors ${
                        active
                          ? 'text-midnight-900 dark:text-white'
                          : l.accent
                            ? 'text-red-600 hover:text-red-700'
                            : 'text-slate-600 dark:text-slate-300 hover:text-midnight-900 dark:hover:text-white'
                      }`}
                      style={{
                        ...(header.navColor && !active && !l.accent ? { color: header.navColor } : {}),
                        ...(header.navSize ? { fontSize: `${header.navSize}rem` } : {})
                      }}
                    >
                      {l.label}
                      {active && <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-midnight-900 dark:bg-white" />}
                    </Link>
                  )
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); scrollStrip(1) }}
              aria-label={t('common.next', { defaultValue: 'Next' })}
              className="relative z-10 shrink-0 flex h-9 w-9 items-center justify-center rounded-full border border-midnight-900 bg-midnight-900 text-white shadow-md transition-all duration-200 hover:bg-brand-600 hover:border-brand-600 active:scale-95 dark:border-white dark:bg-white dark:text-midnight-950 dark:hover:bg-brand-600 dark:hover:border-brand-600 dark:hover:text-white"
            >
              <Icon name="chevronRight" size={18} strokeWidth={2.4} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      </nav>
      )}

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/50 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: ltr ? -320 : 320 }}
              animate={{ x: 0 }}
              exit={{ x: ltr ? -320 : 320 }}
              transition={{ type: 'tween', duration: 0.28 }}
              className={`absolute top-0 ${ltr ? 'left-0' : 'right-0'} h-full w-80 bg-white dark:bg-midnight-950 shadow-lift overflow-y-auto`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-white/10">
                <span className="font-display font-bold text-lg text-midnight-900 dark:text-white">{settings?.siteName || 'Ciar'} {settings?.siteSuffix || 'VIP'}</span>
                <div className="flex items-center gap-1">
                  {header.showThemeToggle !== false && (
                  <button
                    type="button"
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="p-2 text-slate-500 hover:text-midnight-900 dark:hover:text-white"
                    aria-label={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
                  >
                    <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
                  </button>
                  )}
                  <button onClick={() => setMobileOpen(false)} className="p-2 text-slate-500" aria-label="Close">
                    <Icon name="close" size={22} />
                  </button>
                </div>
              </div>
              <nav className="px-2 py-4">
                {!user ? (
                  <div className="grid grid-cols-2 gap-2 px-2 mb-3">
                    <Link to="/login" className="text-center py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-midnight-900 dark:text-white dark:border-white/15">
                      {t('topBar.login')}
                    </Link>
                    <Link to="/register" className="text-center py-2.5 rounded-xl bg-midnight-900 text-white text-sm font-semibold">
                      {t('topBar.register')}
                    </Link>
                  </div>
                ) : (
                  <div className="px-2 mb-3">
                    <Link to="/account" className="block px-4 py-3 rounded-xl bg-slate-50 dark:bg-midnight-900 text-sm font-semibold text-midnight-900 dark:text-white">
                      {user.name}
                    </Link>
                  </div>
                )}
                {drawerLinks.map((l) => (
                  <Link key={l.key} to={l.to} className="block px-4 py-3 text-sm font-medium text-midnight-900 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg">
                    {t(l.key)}
                  </Link>
                ))}
                <span className="block px-4 mt-4 mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('nav.categories')}</span>
                <div className="px-2">
                  {categories.map((c) => {
                    const expanded = drawerCat === c.id
                    return (
                      <div key={c.id} className="rounded-lg">
                        <div className={`flex items-center gap-2 px-2 py-2 rounded-lg ${expanded ? 'bg-slate-50 dark:bg-white/5' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}>
                          <img src={c.image} alt="" className="h-8 w-8 rounded-full object-cover" loading="lazy" />
                          <Link to={`/category/${c.id}`} className="flex-1 min-w-0 text-xs font-medium text-midnight-900 dark:text-white truncate">
                            {t(c.nameKey)}
                          </Link>
                          {(c.subcategories || []).length > 0 && (
                            <button
                              type="button"
                              onClick={() => setDrawerCat(expanded ? null : c.id)}
                              className="p-1 text-slate-400"
                              aria-label={t('nav.categories')}
                            >
                              <Icon name="chevronDown" size={14} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                            </button>
                          )}
                        </div>
                        <AnimatePresence>
                          {expanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="grid grid-cols-3 gap-2 px-2 pb-3 pt-1">
                                {(c.subcategories || []).map((s) => (
                                  <Link
                                    key={s}
                                    to={`/products?q=${encodeURIComponent(s)}&category=${c.id}`}
                                    className="flex flex-col items-center gap-1"
                                  >
                                    <img src={subcategoryImage(s, c.image)} alt="" loading="lazy" className="h-12 w-12 rounded-full object-cover ring-1 ring-slate-200 dark:ring-white/15" />
                                    <span className="line-clamp-2 text-center text-[9px] leading-tight text-slate-500 dark:text-slate-400">{subcategoryLabel(t, s)}</span>
                                  </Link>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
                {header.showTrackOrder !== false && (
                  <Link to="/track-order" className="block px-4 py-3 mt-3 text-sm font-medium text-midnight-900 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg">{t('nav.trackOrder')}</Link>
                )}
                <div className="mt-4 border-t border-slate-100 dark:border-white/10 pt-4">
                  <span className="px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('common.language')}</span>
                  <div className="grid grid-cols-2 gap-1 mt-2 px-2">
                    {activeLanguages.map((l) => (
                      <button key={l.code} onClick={() => setLanguage(l.code)} className={`px-3 py-2 text-sm rounded-lg text-start ${l.code === language ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-midnight-900 text-midnight-900 dark:text-white'}`}>
                        {l.name}
                      </button>
                    ))}
                  </div>
                  <span className="block px-4 mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('common.currency')}</span>
                  <div className="flex flex-wrap gap-1 mt-2 px-4">
                    {activeCurrencies.map((c) => (
                      <button key={c.code} onClick={() => setCurrency(c.code)} className={`px-3 py-1.5 text-xs rounded-full border ${c.code === currency ? 'border-brand-600 bg-brand-50 text-brand-700 font-semibold' : 'border-slate-200 text-slate-600'}`}>
                        {c.code}
                      </button>
                    ))}
                  </div>
                </div>
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
