import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import BrandLogo from '../brand/BrandLogo.jsx'
import DaylightThemeSwitch from '../ui/DaylightThemeSwitch.jsx'
import { NAV, sectionKey } from '../nav/navConfig.js'
import { normalizeAr } from '../nav/searchIndex.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { playGlassMorph, playGlassTap } from '../../utils/glassSound.js'
import { setThemeWithWipe, THEME_META, useTheme } from '../../utils/theme.js'
import { LENS, lensMap, lensAvailable } from './lens.js'

/* ══ التنقل المختصر (كل الصفحات ما عدا الرئيسية) ═════════════════════════
   كل قسم ليه هويته، فالنافبار الكبير مبيقطعش شكله: مكانه زرار زجاج صغير
   بتلات خطوط في الركن. لما تدوس عليه القايمة بتتفرد من الزرار نفسه في لوحة
   زجاج على جنب، والخطوط بتتحوّل لـ X في نفس المكان.
   جوه القايمة: الأقسام كلها (بحركة أيقونة كل قسم)، والبحث، وسويتش الألوان.
   <dialog> حقيقي: التركيز محبوس جواه، وEsc بيقفله، والتركيز بيرجع للزرار. */

const CLOSE_MS = 420

export default function CompactNav({ searchIndex = [], home = false }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const cinema = useCinema()
  const theme = useTheme()
  const active = sectionKey(pathname)

  const btnRef = useRef(null)
  const dlgRef = useRef(null)
  const inputRef = useRef(null)
  const switchRef = useRef(null)
  const lensImgRef = useRef(null)
  const closing = useRef(0)

  const [open, setOpen] = useState(false) // الدايلوج مفتوح (حتى وهو بيقفل بالحركة)
  const [shown, setShown] = useState(false) // الحركة: مفرود
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState(null)
  const [lens] = useState(lensAvailable)

  // خريطة الانكسار للزرار (دايرة ثابتة المقاس)
  useEffect(() => {
    if (lens && lensImgRef.current) lensImgRef.current.setAttribute('href', lensMap(52, 52))
  }, [lens])

  const origin = () => {
    const r = btnRef.current?.getBoundingClientRect()
    return r ? `${Math.round(r.left + r.width / 2)}px ${Math.round(r.top + r.height / 2)}px` : '40px 40px'
  }

  const openMenu = useCallback((q = '', from = null) => {
    const dlg = dlgRef.current
    if (!dlg) return
    clearTimeout(closing.current)
    dlg.style.setProperty('--from', from ?? origin())
    setQuery(q)
    if (!dlg.open) dlg.showModal()
    setOpen(true)
    playGlassMorph(true)
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
    if (q) window.setTimeout(() => inputRef.current?.focus(), 60)
  }, [])

  const closeMenu = useCallback(() => {
    const dlg = dlgRef.current
    if (!dlg?.open) return
    setShown(false)
    playGlassMorph(false)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    clearTimeout(closing.current)
    closing.current = window.setTimeout(
      () => {
        dlg.close()
        setOpen(false)
        setQuery('')
      },
      reduce ? 0 : CLOSE_MS,
    )
  }, [])

  // أي تنقّل بيقفل القايمة
  useEffect(() => {
    closeMenu()
  }, [pathname, closeMenu])

  // Ctrl+K / ⌘K أو / بيفتحوا البحث؛ وقاسم الافتراضي بيفتحه بكلمة
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        if (dlgRef.current?.open) closeMenu()
        else openMenu()
        window.setTimeout(() => inputRef.current?.focus(), 60)
      } else if (e.key === '/' && !typing && !dlgRef.current?.open) {
        e.preventDefault()
        openMenu()
        window.setTimeout(() => inputRef.current?.focus(), 60)
      }
    }
    const onAsk = (e) => {
      openMenu(String(e.detail?.query ?? ''))
      window.setTimeout(() => inputRef.current?.focus(), 80)
    }
    // الأقسام اللي ليها نافبار خاص بيها (أون إير) بتفتح القايمة من زرارها هي
    const onMenu = (e) => openMenu('', e.detail?.from ?? null)
    window.addEventListener('keydown', onKey)
    window.addEventListener('qz:search', onAsk)
    window.addEventListener('qz:menu', onMenu)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('qz:search', onAsk)
      window.removeEventListener('qz:menu', onMenu)
    }
  }, [openMenu, closeMenu])

  const results = useMemo(() => {
    const q = normalizeAr(query.trim())
    if (!q) return []
    return searchIndex.filter((it) => it.key.includes(q)).slice(0, 8)
  }, [query, searchIndex])

  const choose = (item) => {
    playGlassTap()
    closeMenu()
    if (item.video) cinema?.open?.(item.video)
    else if (item.to && item.to !== pathname) navigate(item.to)
  }

  const cycleTheme = useCallback((nextRaw) => {
    const next = nextRaw === 'blue' ? 'gold' : nextRaw
    setThemeWithWipe(next, switchRef.current)
    const meta = THEME_META[next]
    if (meta) {
      setToast({ key: Date.now(), label: meta.label, accent: meta.accent })
      window.setTimeout(() => setToast(null), 1650)
    }
  }, [])

  // أون إير ليها نافبار خاص بيها (فيه زرار القايمة)، فالزرار الطاير بيختفي هناك
  const ownNav = pathname.startsWith('/masaha/on-air')
  const isHere = (to) => to === pathname || (to !== '/' && pathname.startsWith(`${to}/`))

  return (
    <header className="qz-cnav" dir="rtl" data-lens={lens ? 'true' : undefined} data-home={home ? 'true' : undefined}>
      {lens && (
        <svg className="qz-cnav-defs" aria-hidden="true" focusable="false">
          <filter id="qz-cnav-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage ref={lensImgRef} x="0" y="0" width="52" height="52" preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={LENS.scale * 0.8} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}

      <button
        ref={btnRef}
        type="button"
        hidden={ownNav}
        className="qz-cnav-btn"
        aria-label="القائمة"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          playGlassTap()
          openMenu()
        }}
      >
        <span className="qz-cnav-glass" aria-hidden="true" />
        <Burger x={false} />
      </button>

      <dialog
        ref={dlgRef}
        className="qz-cnav-dlg"
        aria-label="قائمة الموقع"
        data-shown={shown ? 'true' : undefined}
        onCancel={(e) => {
          e.preventDefault()
          closeMenu()
        }}
        onClick={(e) => {
          // دوسة برّه اللوحة (على الخلفية) بتقفلها
          if (e.target !== e.currentTarget) return
          const r = e.currentTarget.getBoundingClientRect()
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeMenu()
        }}
        onKeyDown={(e) => {
          // خانة البحث بتاكل أول Esc (بتفضّي نفسها)، فبنقفل من هنا على طول
          if (e.key === 'Escape') {
            e.preventDefault()
            closeMenu()
          }
        }}
      >
        {/* زرار القفل برّه المحتوى المتحرك، في نفس مكان زرار القايمة بالظبط */}
        <button type="button" className="qz-cnav-close" aria-label="إغلاق القائمة" onClick={closeMenu}>
          <Burger x={shown} />
        </button>
        <div className="qz-cnav-sheet">
          <div className="qz-cnav-top">
            <Link to="/" className="qz-cnav-brand" aria-label="قاسمز — الرئيسية" onClick={() => choose({ to: '/' })}>
              <BrandLogo variant="glass" title="قاسمز" />
            </Link>
          </div>

          <label className="qz-cnav-search">
            <Search aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results[0]) choose(results[0])
              }}
              placeholder="ابحث في الأقسام، الفيديوهات، المقالات..."
              aria-label="بحث في منصة قاسمز"
              autoComplete="off"
            />
          </label>

          {query.trim() ? (
            <ul className="qz-cnav-results" aria-live="polite">
              {results.length === 0 && <li className="qz-cnav-empty">مفيش نتايج لـ «{query.trim()}». جرّب كلمة تانية.</li>}
              {results.map((it, i) => {
                const Icon = it.icon
                return (
                  <li key={`${it.title}-${i}`} style={{ '--i': i }}>
                    <button type="button" onClick={() => choose(it)}>
                      {Icon && <Icon aria-hidden="true" className="qz-cnav-ri" />}
                      <span>
                        <b>{it.title}</b>
                        <small>{it.group}</small>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <nav className="qz-cnav-list" aria-label="أقسام الموقع">
              {NAV.map((item, i) => {
                const Icon = item.icon
                const here = active === item.key
                return (
                  <div key={item.key} className="qz-cnav-group" style={{ '--i': i }}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        className="qz-cnav-item"
                        data-active={here ? 'true' : undefined}
                        aria-current={isHere(item.to) ? 'page' : undefined}
                        onClick={() => choose(item)}
                      >
                        <span className="qz-nicon" data-motion={item.motion} aria-hidden="true">
                          <Icon />
                        </span>
                        <span className="qz-cnav-label">{item.label}</span>
                      </Link>
                    ) : (
                      <p className="qz-cnav-item qz-cnav-head" data-active={here ? 'true' : undefined}>
                        <span className="qz-nicon" data-motion={item.motion} aria-hidden="true">
                          <Icon />
                        </span>
                        <span className="qz-cnav-label">{item.label}</span>
                      </p>
                    )}
                    {item.children && (
                      <div className="qz-cnav-subs">
                        {item.children.map((c) => (
                          <Link
                            key={c.to}
                            to={c.to}
                            className="qz-cnav-sub"
                            aria-current={isHere(c.to) ? 'page' : undefined}
                            onClick={() => choose(c)}
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </nav>
          )}

          <div className="qz-cnav-foot">
            <div ref={switchRef} className="qz-cnav-switch">
              {/* السويتش بيترسم بس والقايمة مفتوحة (رسمه بيقع لو اتعمل وهو مخفي بمقاس صفر) */}
              {open && (
                <DaylightThemeSwitch theme={theme === 'gold' ? 'blue' : theme} onCycleTheme={cycleTheme} className="qz-theme-switch" />
              )}
              {toast && (
                <span key={toast.key} className="lq-toast" role="status">
                  <i style={{ backgroundColor: toast.accent }} aria-hidden="true" />
                  {toast.label}
                </span>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </header>
  )
}

/* التلات خطوط، وبيتحولوا لـ X */
function Burger({ x }) {
  return (
    <svg className="qz-burger" data-x={x ? 'true' : undefined} viewBox="0 0 24 24" aria-hidden="true">
      <path className="qz-burger-a" d="M4.5 7.5h15" />
      <path className="qz-burger-b" d="M4.5 12h15" />
      <path className="qz-burger-c" d="M4.5 16.5h15" />
    </svg>
  )
}
