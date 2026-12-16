import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpLeft,
  BookOpen,
  ChevronDown,
  Film,
  History,
  Library,
  Menu,
  Search,
  Video,
  X,
} from 'lucide-react'
import BrandLogo from '../brand/BrandLogo.jsx'
import NavHost from '../ai/NavHost.jsx'
import DaylightThemeSwitch from '../ui/DaylightThemeSwitch.jsx'
import NavDropdown from './NavDropdown.jsx'
import NavIcon from './NavIcon.jsx'
import useCompact from './useCompact.js'
import NavLens from './NavLens.jsx'
import { NAV, sectionKey } from './navConfig.js'
import { videos } from '../../data/videos.js'
import { reviews } from '../../data/reviews.js'
import { articles } from '../../data/articles.js'
import { stories } from '../../data/stories.js'
import { books } from '../../data/books.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { setThemeWithWipe, THEME_META, useTheme } from '../../utils/theme.js'
import { playGlassDropdown, playGlassMorph, playGlassTap } from '../../utils/glassSound.js'
import { SPRING, SPRING_NAV } from '../motion/Motion.jsx'

/* ══ النافبار العلوي المتكيّف مع كل قسم ═══════════════════════════════
   يتحوّل شكل ومادة وألوان وحواف النافبار تلقائياً عند الدخول لكل قسم
   ليتلاءم مع هوية الصفحة (معرض الحكايات، جريدة المقالات، دفتر قاع الأفكار،
   بكرة الفِردِكت، عن أحمد، والجزيرة الزجاجية). */

function getNavTheme(pathname) {
  if (pathname.startsWith('/stories')) return 'stories'
  if (pathname === '/masaha/on-air') return 'onair'
  if (pathname.startsWith('/articles')) return 'articles'
  if (pathname.startsWith('/ideas') || pathname.startsWith('/masaha/ideas')) return 'ideas'
  if (pathname.startsWith('/verdict') || pathname.startsWith('/review')) return 'verdict'
  if (
    pathname === '/masaha/ahmed' ||
    pathname === '/ahmed' ||
    pathname === '/about' ||
    pathname === '/masaha/about'
  ) {
    return 'ahmed'
  }
  return 'glass'
}

// بحث الزجاج بيتحمّل بس أول مرة حد يفتح البحث
const NavGlassSearch = lazy(() => import('./NavGlassSearch.jsx'))

// أقسام النافبار فيها مالهاش كبسولة للعنصر النشط (تصميمها الخاص)، فالعدسة مقفولة فيها
const LENS_OFF = new Set(['stories', 'onair'])

const IS_MAC =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const MENU_W = 360

const normalizeAr = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')

export function buildSearchIndex() {
  const sections = NAV.flatMap((n) => (n.children ? n.children : [n])).map((n) => ({
    group: 'الأقسام',
    title: n.label,
    sub: n.sub ?? 'قسم رئيسي في منصة قاسمز',
    to: n.to,
    icon: n.icon,
  }))
  return [
    ...sections,
    ...videos.map((v) => ({
      group: 'الفيديوهات',
      title: v.title,
      sub: `${v.category} · ${v.summary ?? ''}`,
      thumb: `https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`,
      video: v,
      icon: Video,
    })),
    ...reviews.map((r) => ({
      group: 'الفِردِكت',
      title: r.titleAr || r.title,
      sub: `${r.title} · ${r.mediaType} · ${r.rating}/10`,
      extra: (r.tags ?? []).join(' '),
      thumb: `https://i.ytimg.com/vi/${r.youtubeId}/mqdefault.jpg`,
      to: r.mediaType === 'مسلسل' ? '/verdict/series' : '/verdict/movies',
      icon: Film,
    })),
    ...articles.map((a) => ({
      group: 'المقالات',
      title: a.title,
      sub: `${a.category} · ${a.excerpt}`,
      to: `/articles/${a.slug}`,
      icon: BookOpen,
    })),
    ...stories.map((s) => ({
      group: 'الحكايات',
      title: s.title,
      sub: `${s.year} · ${s.location}`,
      to: '/stories',
      icon: History,
    })),
    ...books.map((b) => ({
      group: 'الكتب',
      title: b.title,
      sub: b.author,
      to: '/masaha/books',
      icon: Library,
    })),
  ].map((item) => ({ ...item, key: normalizeAr(`${item.title} ${item.sub} ${item.extra ?? ''}`) }))
}

// العنصر المختار في قائمة الموبايل: القسم نفسه، أو الصفحة الفرعية جوه مجموعة
function mobilePick(active, pathname) {
  const item = NAV.find((n) => n.key === active)
  if (!item) return null
  if (!item.children) return item.key
  return item.children.find((c) => pathname === c.to || pathname.startsWith(`${c.to}/`))?.to ?? null
}

function MobileGlassMenu({ active, navTheme = 'glass', navTone = 'dark', onClose }) {
  const reduce = useReducedMotion()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [expanded, setExpanded] = useState(null)
  // العدسة بتتزحلق للاختيار الجديد الأول، وبعدها الصفحة بتتغيّر
  const [picked, setPicked] = useState(() => mobilePick(active, pathname))
  const goTimer = useRef(0)
  useEffect(() => () => window.clearTimeout(goTimer.current), [])
  const choose = (e, value, to) => {
    playGlassTap()
    if (reduce || value === picked) {
      onClose()
      return
    }
    e.preventDefault()
    setPicked(value)
    window.clearTimeout(goTimer.current)
    goTimer.current = window.setTimeout(() => {
      navigate(to)
      onClose()
    }, 430)
  }
  const highlight = (
    <span data-glass-highlight className="qz-mob-hl [[data-glass-moving]_&]:opacity-0" />
  )

  return (
    <motion.div
      role="dialog"
      aria-modal="false"
      aria-label="قائمة التنقل"
      className="qz-mob-menu"
      data-nav-theme={navTheme}
      data-nav-tone={navTone}
      dir="rtl"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.96, filter: 'blur(8px)' }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97, filter: 'blur(6px)' }}
      transition={SPRING}
    >
      <div className="qz-island-menu-glass qz-mob-menu-glass">
        <nav aria-label="أقسام الموقع" className="qz-mob-menu-body">
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label="أقسام الموقع"
            className="qz-mob-tabs"
          >
            <NavLens value={picked} orientation="vertical" />
            {NAV.map((item, idx) => {
              const isActive = active === item.key
              const isExp = expanded === item.key || (!expanded && isActive && item.children)

              if (item.children) {
                return (
                  <div key={item.key} className="qz-mob-group">
                    <button
                      type="button"
                      className="qz-mob-item"
                      data-active={isActive ? 'true' : undefined}
                      aria-expanded={Boolean(isExp)}
                      onClick={() => {
                        playGlassDropdown(!isExp)
                        setExpanded((prev) => (prev === item.key ? null : item.key))
                      }}
                    >
                      <span className="qz-island-menu-icon">
                        <NavIcon icon={item.icon} motion={item.motion} />
                      </span>
                      <span className="qz-mob-item-label">
                        <span>{item.label}</span>
                        {item.tag ? <span className="qz-latin qz-mob-tag">{item.tag}</span> : null}
                      </span>
                      <ChevronDown
                        className="qz-island-chev"
                        data-open={isExp ? 'true' : undefined}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isExp && (
                        <motion.div
                          initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          animate={reduce ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                          className="qz-mob-sublist"
                        >
                          {item.children.map((child, ci) => (
                            <Link
                              key={child.to}
                              to={child.to}
                              role="tab"
                              aria-selected={picked === child.to}
                              aria-current={pathname === child.to ? 'page' : undefined}
                              className="qz-mob-subitem"
                              onClick={(e) => choose(e, child.to, child.to)}
                            >
                              {picked === child.to && highlight}
                              <span className="qz-island-menu-num qz-latin">
                                {String(ci + 1).padStart(2, '0')}
                              </span>
                              <NavIcon icon={child.icon} motion={child.motion} />
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-bold text-[color:var(--qz-text)]">
                                  {child.label}
                                </span>
                                <span className="block text-xs text-[color:var(--qz-text-3)]">
                                  {child.sub}
                                </span>
                              </span>
                              <ArrowUpLeft
                                className="size-4 text-[color:var(--qz-text-3)]"
                                aria-hidden="true"
                              />
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              }

              return (
                <motion.div
                  key={item.key}
                  initial={reduce ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...SPRING, delay: reduce ? 0 : idx * 0.025 }}
                >
                  <Link
                    to={item.to}
                    role="tab"
                    aria-selected={picked === item.key}
                    className="qz-mob-item"
                    data-active={picked === item.key ? 'true' : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => choose(e, item.key, item.to)}
                  >
                    {picked === item.key && highlight}
                    <span className="qz-island-menu-icon">
                      <NavIcon icon={item.icon} motion={item.motion} />
                    </span>
                    <span className="qz-mob-item-label">{item.label}</span>
                    <ArrowUpLeft
                      className="size-4 text-[color:var(--qz-text-3)]"
                      aria-hidden="true"
                    />
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </nav>
      </div>
    </motion.div>
  )
}

export default function SiteNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const cinema = useCinema()
  const reduce = useReducedMotion()
  const active = sectionKey(pathname)
  const navTheme = getNavTheme(pathname)
  const compact = useCompact()
  const theme = useTheme()

  const [storiesDark, setStoriesDark] = useState(false)
  const [storiesTop, setStoriesTop] = useState(true)
  const [storiesHidden, setStoriesHidden] = useState(false)
  // سويتش الثيمات متاح في الجزيرة الزجاجية ومُدمج بطابع الورق والحبر في قاع الأفكار
  const showThemeSwitch = navTheme === 'glass' || navTheme === 'ideas' || navTheme === 'ahmed'
  const [themePulse, setThemePulse] = useState(false)
  const [themeToast, setThemeToast] = useState(null)
  const toastTimerRef = useRef(0)
  const pulseTimerRef = useRef(0)

  const navTone =
    navTheme === 'articles' || navTheme === 'ideas'
      ? 'light'
      : navTheme === 'stories'
        ? storiesDark
          ? 'dark'
          : 'light'
        : 'dark'

  // استشعار سطح القاعة الحالية خلف النافبار داخل قسم الحكايات (Putty فاتح ⇄ Ink داكن)
  useEffect(() => {
    if (navTheme !== 'stories') {
      setStoriesDark(false)
      setStoriesTop(true)
      setStoriesHidden(false)
      return undefined
    }
    let rafId = 0
    let lastY = window.scrollY
    const checkSurface = () => {
      rafId = 0
      const y = window.scrollY
      const dy = y - lastY
      if (Math.abs(dy) > 6) {
        // زي Structured: الهيدر بيختفي وانت نازل، ويرجع أول ما تطلع لفوق
        setStoriesHidden(dy > 0 && y > window.innerHeight * 0.6)
        lastY = y
      }
      setStoriesTop(y < 24)
      const probeY = 44
      const sections = document.querySelectorAll('[data-structured-surface]')
      let isDark = false
      for (const el of sections) {
        const rect = el.getBoundingClientRect()
        if (rect.top <= probeY && rect.bottom >= probeY) {
          isDark = el.getAttribute('data-structured-surface') === 'ink'
          break
        }
      }
      setStoriesDark((prev) => (prev === isDark ? prev : isDark))
    }
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(checkSurface)
    }
    checkSurface()
    const initTimer = window.setTimeout(checkSurface, 120)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.clearTimeout(initTimer)
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [navTheme, pathname])

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current)
      window.clearTimeout(pulseTimerRef.current)
    }
  }, [])

  const handleCycleTheme = useCallback((nextRaw) => {
    const next = nextRaw === 'blue' ? 'gold' : nextRaw
    setThemeWithWipe(next, switchRef.current)
    setThemePulse(true)
    window.clearTimeout(pulseTimerRef.current)
    pulseTimerRef.current = window.setTimeout(() => setThemePulse(false), 620)
    const meta = THEME_META[next]
    if (meta) {
      setThemeToast({ key: `${next}-${Date.now()}`, label: meta.label, accent: meta.accent })
      window.clearTimeout(toastTimerRef.current)
      toastTimerRef.current = window.setTimeout(() => setThemeToast(null), 1650)
    }
  }, [])

  const headerRef = useRef(null)
  const switchRef = useRef(null)
  const itemRefs = useRef({})
  const rowRef = useRef(null)
  const menuRef = useRef(null)
  const searchWrapRef = useRef(null)
  const searchDropRef = useRef(null)
  const closeTimer = useRef(0)
  const openTimer = useRef(0)
  const focusFirst = useRef(false)

  const [hover, setHover] = useState(null)
  const [open, setOpen] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [anchor, setAnchor] = useState({ top: 0, center: 0 })

  // بحث الزجاج: النافبار بيختفي وشريط البحث بيظهر مكانه بالظبط
  const [searchExpanded, setSearchExpanded] = useState(false)
  const [searchBox, setSearchBox] = useState({ top: 6, width: 576 })
  // النافبار مبيختفيش غير لما شريط البحث يبقى جاهز فعلاً (مفيش لحظة فاضية)
  const [searchReady, setSearchReady] = useState(false)
  const searchIndex = useMemo(buildSearchIndex, [])
  const glassRef = useRef(null)
  const hoverQuietUntil = useRef(0)

  // نفس حركة وصول شريط البحث (من ضباب، أكبر سنة، بارتداد خفيف)
  const playNavArrive = useCallback(() => {
    const el = glassRef.current
    if (!el?.animate) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.animate(
      reduce
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, scale: 1.08, filter: 'blur(4px)' },
            { opacity: 1, scale: 1, filter: 'blur(0px)' },
          ],
      { duration: reduce ? 150 : 200, easing: 'cubic-bezier(.2,.9,.3,1.12)' },
    )
  }, [])

  const openInlineSearch = useCallback(() => {
    setOpen(null)
    setMobileOpen(false)
    // الشريط fixed جوه الـ header (اللي عليه translate)، فالمكان بيتحسب منه
    const g = glassRef.current?.getBoundingClientRect()
    const h = headerRef.current?.querySelector('.qz-island')?.getBoundingClientRect()
    const vw = window.innerWidth
    setSearchBox({
      top: Math.round(g && h ? g.top - h.top + (g.height - 48) / 2 : 6),
      width: Math.round(Math.min(vw - 24, Math.max(g?.width ?? 0, Math.min(560, vw - 24)), 640)),
    })
    setSearchExpanded(true)
    playGlassMorph(true)
  }, [])

  const closeInlineSearch = useCallback(() => {
    hoverQuietUntil.current = performance.now() + 600
    setSearchExpanded(false)
    setSearchReady(false)
    playGlassMorph(false)
    playNavArrive()
  }, [playNavArrive])

  // النافبار نفسه بيدخل بنفس الحركة أول ما الصفحة تفتح، وملف البحث بيتحمّل
  // في الخلفية بعدها بشوية عشان مايبقاش فيه لحظة فاضية أول ما تدوس بحث
  useEffect(() => {
    playNavArrive()
    const load = () => import('./NavGlassSearch.jsx')
    const id = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 4000 })
      : window.setTimeout(load, 2500)
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id))
  }, [playNavArrive])

  // أي تنقل بيقفل القوائم والبحث المدمج
  useEffect(() => {
    setOpen(null)
    setHover(null)
    setMobileOpen(false)
    setSearchReady(false)
    setSearchExpanded((was) => {
      if (was) window.requestAnimationFrame(playNavArrive)
      return false
    })
  }, [pathname, playNavArrive])

  // إغلاق قائمة الموبايل تلقائياً عند تكبير الشاشة للديسكتوب
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => {
      if (e.matches) setMobileOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // اختصارات الكيبورد العامة (Ctrl+K أو / يفتحوا شريط البحث داخل النافبار نفسه)
  useEffect(() => {
    const onKey = (e) => {
      const typing =
        /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        if (searchExpanded) closeInlineSearch()
        else openInlineSearch()
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        openInlineSearch()
      } else if (e.key === 'Escape') {
        if (searchExpanded) closeInlineSearch()
        if (mobileOpen) setMobileOpen(false)
        if (open) {
          const k = open
          setOpen(null)
          itemRefs.current[k]?.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [searchExpanded, mobileOpen, open, openInlineSearch, closeInlineSearch])

  // إغلاق عند النقر خارج النافبار أو التمرير
  useEffect(() => {
    const onPointerDown = (e) => {
      const t = e.target
      if (
        searchExpanded &&
        !searchWrapRef.current?.contains(t) &&
        !searchDropRef.current?.contains(t)
      ) {
        closeInlineSearch()
      }
      if (mobileOpen && !headerRef.current?.contains(t)) {
        setMobileOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [searchExpanded, mobileOpen, closeInlineSearch])

  useEffect(() => {
    if (!open && !mobileOpen) return undefined
    const y0 = window.scrollY
    const onScroll = () => {
      if (Math.abs(window.scrollY - y0) > 36) {
        if (open) setOpen(null)
        if (mobileOpen) setMobileOpen(false)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [open, mobileOpen])

  const measure = useCallback(
    (key) => {
      const el = itemRefs.current[key]
      const row = rowRef.current
      if (!el || !row) return
      const r = el.getBoundingClientRect()
      const s = row.getBoundingClientRect()
      const half = MENU_W / 2 + 12
      // «عن أحمد»: النافبار شريط جانبي، فالقايمة بتفتح جنبه بدل ما تنزل تحته
      if (navTheme === 'ahmed' && window.innerWidth >= 1024) {
        setAnchor({
          top: Math.max(12, Math.min(r.top - 8, window.innerHeight - 440)),
          center: s.left - half,
        })
        return
      }
      const center = Math.min(Math.max(r.left + r.width / 2, half), window.innerWidth - half)
      setAnchor({ top: s.bottom + 12, center })
    },
    [navTheme],
  )

  useLayoutEffect(() => {
    if (!open) return undefined
    measure(open)
    const onResize = () => measure(open)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [open, compact, measure])

  useEffect(() => {
    if (!open || !focusFirst.current) return
    focusFirst.current = false
    requestAnimationFrame(() => menuRef.current?.querySelector('[role="menuitem"]')?.focus())
  }, [open])

  const openMenu = (key, immediate = false) => {
    if (searchExpanded) return
    // الماوس بيبقى فوق قسم لما البحث يقفل: متفتحش قايمته لوحدها
    if (!immediate && performance.now() < hoverQuietUntil.current) return
    window.clearTimeout(closeTimer.current)
    window.clearTimeout(openTimer.current)
    const go = () =>
      setOpen((prev) => {
        if (prev !== key) playGlassDropdown(true)
        return key
      })
    if (immediate) go()
    else openTimer.current = window.setTimeout(go, 70)
  }
  const closeMenu = () => {
    window.clearTimeout(openTimer.current)
    closeTimer.current = window.setTimeout(() => setOpen(null), 160)
  }

  const onMenuKeyDown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]') ?? [])]
    if (!items.length) return
    e.preventDefault()
    const i = items.indexOf(document.activeElement)
    const step = e.key === 'ArrowDown' ? 1 : -1
    items[(i + step + items.length) % items.length].focus()
  }

  const pickSearchResult = (item) => {
    if (!item) return
    playGlassTap()
    closeInlineSearch()
    if (item.video) cinema.open(item.video)
    else if (item.to) navigate(item.to)
  }

  const openItem = NAV.find((n) => n.key === open)

  return (
    <div ref={headerRef}>
      <header
        className="qz-island"
        data-nav-theme={navTheme}
        data-nav-tone={navTone}
        data-compact={compact ? 'true' : undefined}
        data-search={searchExpanded && searchReady ? 'true' : undefined}
        data-at-top={navTheme === 'stories' && storiesTop ? 'true' : undefined}
        data-autohide={
          navTheme === 'stories' && storiesHidden && !open && !mobileOpen && !searchExpanded
            ? 'true'
            : undefined
        }
        dir="rtl"
      >
        <div
          ref={glassRef}
          className="qz-island-glass"
          inert={searchExpanded && searchReady ? true : undefined}
        >
          <div ref={rowRef} className="qz-island-row">
            {/* الشعار + فقاعة قاسم الافتراضي (AI) */}
            <div className="flex flex-none items-center gap-1.5">
              <Link
                to="/"
                className="qz-island-brand"
                aria-label="قاسمز — الرئيسية"
                onClick={() => playGlassTap()}
              >
                <BrandLogo
                  variant={navTone === 'light' ? 'solid' : 'glass'}
                  title="قاسمز"
                  className="qz-island-logo"
                />
              </Link>
              <NavHost
                navTheme={navTheme}
                navTone={navTone}
                compact={compact}
                searchExpanded={searchExpanded}
                onOpenChange={(isOpen) => {
                  if (isOpen) {
                    setOpen(null)
                    setMobileOpen(false)
                  }
                }}
              />
            </div>

            <span className="qz-island-sep qz-island-sep-desk" aria-hidden="true" />

            {/* روابط الأقسام — تنكمش بنعومة داخل النافبار عند فتح حقل البحث المدمج */}
            <nav
              aria-label="التنقل الرئيسي"
              className="qz-island-nav"
              onPointerLeave={() => setHover(null)}
            >
              {/* عدسة الزجاج المتنقلة: لازم تبقى أول عنصر في الحاوية */}
              <div role="tablist" aria-label="أقسام الموقع" className="qz-island-tabs">
                <NavLens value={active} disabled={LENS_OFF.has(navTheme)} />
                {NAV.map((item) => {
                  const isActive = active === item.key
                  const isOpen = open === item.key
                  const common = {
                    ref: (el) => {
                      itemRefs.current[item.key] = el
                    },
                    className: 'qz-island-link',
                    role: 'tab',
                    'aria-selected': isActive,
                    'data-active': isActive ? 'true' : undefined,
                    onPointerEnter: () => {
                      setHover(item.key)
                      if (item.children) openMenu(item.key)
                      else closeMenu()
                    },
                  }
                  const inner = (
                    <>
                      {/* لون الكبسولة دي هو لون العدسة، وبتستخبى وهي بتتحرك */}
                      {isActive && (
                        <span
                          data-glass-highlight
                          className="qz-island-active [[data-glass-moving]_&]:opacity-0"
                        />
                      )}
                      {hover === item.key && hover !== active && (
                        <motion.span
                          layoutId="qz-island-hover"
                          className="qz-island-hover"
                          transition={SPRING_NAV}
                        />
                      )}
                      {isActive && (
                        <span className="qz-island-dot [[data-glass-moving]_&]:opacity-0" />
                      )}
                      <NavIcon icon={item.icon} motion={item.motion} />
                      <span className="qz-island-label">{item.label}</span>
                      {item.children && (
                        <ChevronDown
                          className="qz-island-chev"
                          data-open={isOpen ? 'true' : undefined}
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )
                  return item.children ? (
                    <button
                      key={item.key}
                      type="button"
                      {...common}
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      aria-controls={isOpen ? `qz-menu-${item.key}` : undefined}
                      onPointerLeave={closeMenu}
                      onClick={() => (isOpen ? setOpen(null) : openMenu(item.key, true))}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') {
                          e.preventDefault()
                          focusFirst.current = true
                          if (isOpen) menuRef.current?.querySelector('[role="menuitem"]')?.focus()
                          else openMenu(item.key, true)
                        }
                      }}
                    >
                      {inner}
                    </button>
                  ) : (
                    <Link
                      key={item.key}
                      to={item.to}
                      {...common}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => playGlassTap()}
                    >
                      {inner}
                    </Link>
                  )
                })}
              </div>
            </nav>

            <span className="qz-island-sep qz-island-sep-desk" aria-hidden="true" />

            {/* مجموعة البحث المدمج + سويتش الثيم المدمج + قائمة الموبايل */}
            <div className="qz-island-actions">
              <div
                ref={searchWrapRef}
                role="button"
                tabIndex={0}
                aria-expanded={searchExpanded}
                aria-haspopup="dialog"
                aria-label="بحث في منصة قاسمز"
                className="qz-inline-search"
                data-active={searchExpanded ? 'true' : undefined}
                onClick={() => (searchExpanded ? closeInlineSearch() : openInlineSearch())}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    if (searchExpanded) closeInlineSearch()
                    else openInlineSearch()
                  }
                }}
              >
                <Search className="qz-inline-search-ico" aria-hidden="true" />
                <span className="qz-inline-search-label">
                  <span>بحث</span>
                  <kbd className="qz-kbd">{IS_MAC ? '⌘K' : 'Ctrl K'}</kbd>
                </span>
              </div>

              {showThemeSwitch && (
                <>
                  {/* سويتش الثيم مدمج داخل نفس كبسولة النافبار مع نبضة حركة وإشعار الثيم */}
                  <div
                    ref={switchRef}
                    className="qz-island-switch-slot"
                    data-pulsing={themePulse ? 'true' : undefined}
                  >
                    <DaylightThemeSwitch
                      theme={theme === 'gold' ? 'blue' : theme}
                      onCycleTheme={handleCycleTheme}
                      className="qz-theme-switch"
                    />
                    <AnimatePresence>
                      {themeToast && (
                        <motion.div
                          key={themeToast.key}
                          role="status"
                          aria-live="polite"
                          className="qz-theme-toast"
                          initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.9 }}
                          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.94 }}
                          transition={SPRING}
                        >
                          <span
                            className="qz-theme-toast-dot"
                            style={{ backgroundColor: themeToast.accent }}
                            aria-hidden="true"
                          />
                          <span>{themeToast.label}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              )}

              <span className="qz-island-sep qz-island-sep-mob" aria-hidden="true" />

              <button
                type="button"
                className="qz-island-mob-btn"
                aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                aria-expanded={mobileOpen}
                onClick={() => {
                  if (searchExpanded) closeInlineSearch()
                  playGlassDropdown(!mobileOpen)
                  setMobileOpen((v) => !v)
                }}
              >
                {mobileOpen ? (
                  <X className="size-[18px]" aria-hidden="true" />
                ) : (
                  <Menu className="size-[18px]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* بحث الزجاج مكان النافبار */}
        {searchExpanded && (
          <Suspense fallback={null}>
            <NavGlassSearch
              ref={searchDropRef}
              index={searchIndex}
              top={searchBox.top}
              width={searchBox.width}
              onPick={pickSearchResult}
              onClose={closeInlineSearch}
              onReady={() => setSearchReady(true)}
            />
          </Suspense>
        )}
      </header>

      <AnimatePresence>
        {openItem && !searchExpanded && (
          <NavDropdown
            key={openItem.key}
            ref={menuRef}
            item={openItem}
            anchor={anchor}
            navTheme={navTheme}
            navTone={navTone}
            onEnter={() => openMenu(openItem.key, true)}
            onLeave={closeMenu}
            onKeyDown={onMenuKeyDown}
            onPick={() => {
              setOpen(null)
              playGlassTap()
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <MobileGlassMenu
            active={active}
            navTheme={navTheme}
            navTone={navTone}
            onClose={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
