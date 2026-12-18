import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Search } from 'lucide-react'
import DaylightThemeSwitch from '../ui/DaylightThemeSwitch.jsx'
import { NAV, sectionKey } from '../nav/navConfig.js'
import { playGlassTap } from '../../utils/glassSound.js'
import { setThemeWithWipe, THEME_META, useTheme } from '../../utils/theme.js'

/* ══ تنقّل الرئيسية: من غير بار ولا لوجو ═════════════════════════════════
   الأقسام نفسها بس، فوق خالص في أول الصفحة (مش ثابتة: بتمشي مع السكرول)،
   بنفس الأيقونات وحركة كل قسم ولفّة الاسم. الفِردِكت ومساحة بيفتحوا قايمة
   زجاج صغيرة تحتهم. البحث بيفتح لوحة القايمة الجانبية على خانة البحث.
   على الشاشات الصغيرة بيختفي، ومكانه زرار القايمة (CompactNav). */

export default function HomeTopNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const active = sectionKey(pathname)
  const theme = useTheme()
  const rootRef = useRef(null)
  const switchRef = useRef(null)
  const [open, setOpen] = useState(null) // مفتاح القايمة المفتوحة
  const [toast, setToast] = useState(null)
  // بيترسم على الشاشات الواسعة بس (سويتش الألوان بيقع لو اترسم وهو مخفي)
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 980px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 980px)')
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => setOpen(null), [pathname])

  // دوسة برّه أو Esc بيقفلوا القايمة
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(null)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const cycleTheme = useCallback((nextRaw) => {
    const next = nextRaw === 'blue' ? 'gold' : nextRaw
    setThemeWithWipe(next, switchRef.current)
    const meta = THEME_META[next]
    if (meta) {
      setToast({ key: Date.now(), label: meta.label, accent: meta.accent })
      window.setTimeout(() => setToast(null), 1650)
    }
  }, [])

  if (!wide) return null

  return (
    <header ref={rootRef} className="qz-htop" dir="rtl">
      <nav className="qz-htop-row" aria-label="التنقل الرئيسي">
        {NAV.map((item) => {
          const Icon = item.icon
          const here = active === item.key
          const inner = (
            <>
              <span className="qz-nicon" data-motion={item.motion} aria-hidden="true">
                <Icon />
              </span>
              <span className="qz-roll" data-text={item.label}>
                <span>{item.label}</span>
              </span>
            </>
          )
          if (!item.children) {
            return (
              <Link
                key={item.key}
                to={item.to}
                className="qz-htop-item"
                data-active={here ? 'true' : undefined}
                aria-current={here ? 'page' : undefined}
                onClick={() => playGlassTap()}
              >
                {inner}
              </Link>
            )
          }
          const isOpen = open === item.key
          return (
            <div key={item.key} className="qz-htop-drop">
              <button
                type="button"
                className="qz-htop-item"
                data-active={here ? 'true' : undefined}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={() => {
                  playGlassTap()
                  setOpen(isOpen ? null : item.key)
                }}
              >
                {inner}
                <ChevronDown aria-hidden="true" className="qz-htop-chev" />
              </button>
              <div className="qz-htop-menu" role="menu" data-open={isOpen ? 'true' : undefined} inert={isOpen ? undefined : true}>
                {item.children.map((c, i) => {
                  const CIcon = c.icon
                  return (
                    <button
                      key={c.to}
                      type="button"
                      role="menuitem"
                      className="qz-htop-mi"
                      style={{ '--i': i }}
                      onClick={() => {
                        playGlassTap()
                        setOpen(null)
                        navigate(c.to)
                      }}
                    >
                      <span className="qz-nicon" data-motion={c.motion} aria-hidden="true">
                        <CIcon />
                      </span>
                      <span className="qz-htop-mi-text">
                        <b>{c.label}</b>
                        {c.sub && <small>{c.sub}</small>}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
        <button
          type="button"
          className="qz-htop-item qz-htop-search"
          aria-label="بحث (Ctrl+K)"
          onClick={() => window.dispatchEvent(new CustomEvent('qz:search', { detail: { query: '' } }))}
        >
          <Search aria-hidden="true" />
        </button>
        <div ref={switchRef} className="qz-htop-switch">
          <DaylightThemeSwitch theme={theme === 'gold' ? 'blue' : theme} onCycleTheme={cycleTheme} className="qz-theme-switch" />
          {toast && (
            <span key={toast.key} className="lq-toast" role="status">
              <i style={{ backgroundColor: toast.accent }} aria-hidden="true" />
              {toast.label}
            </span>
          )}
        </div>
      </nav>
    </header>
  )
}
