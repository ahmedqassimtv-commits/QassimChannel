import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, Menu, Search } from 'lucide-react'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '../liquid-glass/glass-button-group'
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from '../liquid-glass/glass-dropdown-menu'
import BrandLogo from '../brand/BrandLogo.jsx'
import DaylightThemeSwitch from '../ui/DaylightThemeSwitch.jsx'
import { NAV, sectionKey } from './navConfig.js'
import { buildSearchIndex } from './searchIndex.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { setThemeWithWipe, THEME_META, useTheme } from '../../utils/theme.js'
import { playGlassMorph, playGlassTap } from '../../utils/glassSound.js'
import { SPRING } from '../motion/Motion.jsx'

/* ══ النافبار: قطعة زجاج واحدة (Liquid Glass UI) ═══════════════════════
   - الجسم كله GlassButtonGroup: بيتنفخ تحت الماوس، والضغطة بتنوّر الزجاج
     مكانها وتكبّره.
   - «الفِردِكت» و«مساحة» (و«القائمة» على الموبايل): القايمة بتنتفخ من جسم
     النافبار نفسه، ماسكة فيه برقبة زجاج بتترفّع وتتقطع، وبترجع بنفس الحركة
     بالعكس (GlassDropdownMenu). قايمة واحدة، محتواها حسب الزرار اللي اتداس.
   - البحث (زرار، Ctrl+K، أو /): النافبار بيختفي وشريط البحث بيظهر مكانه.
     قاسم الافتراضي كمان بيقدر يفتحه بكلمة (حدث qz:search).
   - سويتش الألوان (أخضر / أحمر / دهبي) في آخر النافبار. */

const NavGlassSearch = lazy(() => import('./NavGlassSearch.jsx'))

/* أيقونة كل قسم ليها حركتها (motion في navConfig): بتشتغل لما الماوس يعدّي،
   ومرة لما القسم يبقى هو النشط. */
function NavIcon({ icon: Icon, motion }) {
  return (
    <span className="qz-nicon" data-motion={motion} aria-hidden="true">
      <Icon />
    </span>
  )
}

/* اسم القسم بيلف لفّة «سلوت» لما الماوس يعدّي: الكلمة بتطلع لفوق ونسختها
   بتيجي من تحت مكانها (النسخة في ::after من data-text، فمفيش نص متكرر للقارئ). */
function RollLabel({ text }) {
  return (
    <span className="qz-roll" data-text={text}>
      <span>{text}</span>
    </span>
  )
}

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '')

export default function GlassNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const cinema = useCinema()
  const reduce = useReducedMotion()
  const theme = useTheme()
  const active = sectionKey(pathname)
  const searchIndex = useMemo(buildSearchIndex, [])

  const barRef = useRef(null)
  const switchRef = useRef(null)
  const toastTimer = useRef(0)

  const [menuKey, setMenuKey] = useState('verdict')
  const [search, setSearch] = useState(null) // { top, width, query } وهو مفتوح
  const [ready, setReady] = useState(false)
  const [toast, setToast] = useState(null)

  const menu = useMemo(() => {
    if (menuKey === 'all') {
      return NAV.flatMap((n) => (n.children ? n.children : [{ ...n, sub: n.sub ?? '' }]))
    }
    return NAV.find((n) => n.key === menuKey)?.children ?? []
  }, [menuKey])

  /* ── البحث: مكان النافبار بالظبط ── */
  const openSearch = useCallback((query = '') => {
    const r = barRef.current?.getBoundingClientRect()
    const vw = window.innerWidth
    setSearch({
      top: r ? Math.round(r.top + (r.height - 48) / 2) : 14,
      width: Math.round(Math.min(vw - 24, Math.max(r?.width ?? 0, Math.min(560, vw - 24)), 640)),
      query,
    })
    playGlassMorph(true)
  }, [])

  const closeSearch = useCallback(() => {
    setSearch(null)
    setReady(false)
    playGlassMorph(false)
    const el = barRef.current
    if (el?.animate) {
      el.animate(
        reduce
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, scale: 1.08, filter: 'blur(4px)' },
              { opacity: 1, scale: 1, filter: 'blur(0px)' },
            ],
        { duration: reduce ? 150 : 200, easing: 'cubic-bezier(.2,.9,.3,1.12)' },
      )
    }
  }, [reduce])

  // أي تنقل بيقفل البحث
  useEffect(() => {
    setSearch(null)
    setReady(false)
  }, [pathname])

  // Ctrl+K / ⌘K أو / بيفتحوا البحث، وEsc بيقفله
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        if (search) closeSearch()
        else openSearch()
      } else if (e.key === '/' && !typing && !search) {
        e.preventDefault()
        openSearch()
      } else if (e.key === 'Escape' && search) {
        closeSearch()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [search, openSearch, closeSearch])

  // قاسم الافتراضي بيفتح البحث بكلمة
  useEffect(() => {
    const onAsk = (e) => openSearch(String(e.detail?.query ?? ''))
    window.addEventListener('qz:search', onAsk)
    return () => window.removeEventListener('qz:search', onAsk)
  }, [openSearch])

  // دوسة برا شريط البحث بتقفله
  useEffect(() => {
    if (!search) return undefined
    const onDown = (e) => {
      if (!e.target.closest?.('.qz-glass-search-pop')) closeSearch()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [search, closeSearch])

  // ملف البحث بيتحمّل في الخلفية بعد ما الصفحة تهدى (~38KB)
  useEffect(() => {
    const load = () => import('./NavGlassSearch.jsx')
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(load, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(load, 2500)
    return () => window.clearTimeout(id)
  }, [])

  const pick = (item) => {
    if (!item) return
    playGlassTap()
    closeSearch()
    if (item.video) cinema?.open?.(item.video)
    else if (item.to) navigate(item.to)
  }

  /* ── سويتش الألوان ── */
  const cycleTheme = useCallback((nextRaw) => {
    const next = nextRaw === 'blue' ? 'gold' : nextRaw
    setThemeWithWipe(next, switchRef.current)
    const meta = THEME_META[next]
    if (meta) {
      setToast({ key: `${next}-${Date.now()}`, label: meta.label, accent: meta.accent })
      window.clearTimeout(toastTimer.current)
      toastTimer.current = window.setTimeout(() => setToast(null), 1650)
    }
  }, [])

  const hidden = Boolean(search && ready)

  return (
    <header className="qz-gnav" data-search={hidden ? 'true' : undefined} dir="rtl">
      <div ref={barRef} className="qz-gnav-bar" inert={hidden ? true : undefined}>
        <GlassDropdownMenu>
          <GlassButtonGroup aria-label="التنقل الرئيسي" size="lg" material="clear" className="qz-gnav-body">
            <GlassButtonGroupItem asChild>
              <Link to="/" aria-label="قاسمز — الرئيسية" className="qz-gnav-brand" onClick={() => playGlassTap()}>
                <BrandLogo variant="glass" title="قاسمز" />
              </Link>
            </GlassButtonGroupItem>
            <GlassButtonGroupSeparator />

            {NAV.map((item) => {
              const isActive = active === item.key
              const Icon = item.icon
              if (item.children) {
                return (
                  <GlassDropdownMenuTrigger key={item.key} asChild>
                    <GlassButtonGroupItem
                      className="qz-gnav-item"
                      data-active={isActive ? 'true' : undefined}
                      onPointerDown={() => setMenuKey(item.key)}
                      onKeyDown={(e) => ['Enter', ' ', 'ArrowDown'].includes(e.key) && setMenuKey(item.key)}
                    >
                      <NavIcon icon={Icon} motion={item.motion} />
                      <RollLabel text={item.label} />
                      <ChevronDown aria-hidden="true" className="opacity-60" />
                    </GlassButtonGroupItem>
                  </GlassDropdownMenuTrigger>
                )
              }
              return (
                <GlassButtonGroupItem key={item.key} asChild>
                  <Link
                    to={item.to}
                    className="qz-gnav-item"
                    data-active={isActive ? 'true' : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => playGlassTap()}
                  >
                    <NavIcon icon={Icon} motion={item.motion} />
                    <RollLabel text={item.label} />
                  </Link>
                </GlassButtonGroupItem>
              )
            })}

            <GlassDropdownMenuTrigger asChild>
              <GlassButtonGroupItem
                className="qz-gnav-mob"
                onPointerDown={() => setMenuKey('all')}
                onKeyDown={() => setMenuKey('all')}
              >
                <Menu aria-hidden="true" />
                القائمة
              </GlassButtonGroupItem>
            </GlassDropdownMenuTrigger>

            <GlassButtonGroupSeparator />
            <GlassButtonGroupItem
              reveal="بحث"
              aria-keyshortcuts={IS_MAC ? 'Meta+K' : 'Control+K'}
              onClick={() => openSearch()}
            >
              <Search aria-hidden="true" />
            </GlassButtonGroupItem>
          </GlassButtonGroup>

          <GlassDropdownMenuContent align="center" className="qz-gnav-menu">
            {menu.map((child) => {
              const Icon = child.icon
              return (
                <GlassDropdownMenuItem
                  key={child.to}
                  className="h-auto py-2.5"
                  onClick={() => {
                    playGlassTap()
                    navigate(child.to)
                  }}
                >
                  <NavIcon icon={Icon} motion={child.motion} />
                  <span className="flex flex-col items-start">
                    <span className="font-bold">{child.label}</span>
                    {child.sub && <span className="text-xs opacity-60">{child.sub}</span>}
                  </span>
                </GlassDropdownMenuItem>
              )
            })}
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>

        {/* سويتش الألوان: دايرة زجاج لوحدها جنب الجسم */}
        <div ref={switchRef} className="qz-gnav-switch">
          <DaylightThemeSwitch
            theme={theme === 'gold' ? 'blue' : theme}
            onCycleTheme={cycleTheme}
            className="qz-theme-switch"
          />
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.key}
                role="status"
                aria-live="polite"
                className="qz-gnav-toast"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.9 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.94 }}
                transition={SPRING}
              >
                <span className="qz-theme-toast-dot" style={{ backgroundColor: toast.accent }} aria-hidden="true" />
                <span>{toast.label}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {search && (
        <Suspense fallback={null}>
          <NavGlassSearch
            index={searchIndex}
            top={search.top}
            width={search.width}
            query={search.query}
            onPick={pick}
            onClose={closeSearch}
            onReady={() => setReady(true)}
          />
        </Suspense>
      )}
    </header>
  )
}
