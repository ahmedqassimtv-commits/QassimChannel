import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { LOGO_PIECES, LOGO_VIEWBOX } from '../brand/logoPieces.js'
import { NAV } from '../nav/navConfig.js'
import { buildSearchIndex, normalizeAr } from '../nav/searchIndex.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { THEMES, setTheme, useTheme } from '../../utils/theme.js'
import { getLenis, onScroll } from '../../engine/SmoothScroll.js'
import SlotText from '../motion3/SlotText.jsx'
import { activeFromV3, toV3 } from './routes.js'

/* ══ النافبار الجديد — مبني على اللوجو ═════════════════════════════════════
   - الشريط نفسه بزوايا مقطوعة مايلة زي قطعات «قاسمز».
   - اللوجو الصغير قطعه بتتحرك لوحدها: مع الهوفر بتتفرّق سنة وترجع.
   - الرابط النشط تحته قطعة مايلة (نفس زاوية الفتحة) بتتزحلق بين الروابط.
   - السكرول لتحت: الروابط بتختفي والشريط بيتلم لكبسولة صغيرة (لوجو +
     القائمة). لفوق: بيتفرد تاني.
   - القائمة: ستارة بلون الثيم بتفتح بدايرة من مكان الزرار، فيها البحث
     والأقسام كلها بخط كبير، وقطع اللوجو كبيرة في الخلفية بتتحرك مع الماوس.
   - الصفحات الجديدة (/v3) بتتفتح جوه، والباقي (الفِردِكت وقاع الأفكار
     وعن أحمد...) بيروح للصفحات الحالية زي ما هي. */


const THEME_NAMES = { green: 'أخضر', red: 'أحمر', gold: 'ذهبي' }

function NavLink({ to, children, className = '', onClick, ...rest }) {
  const v3 = toV3(to)
  if (v3)
    return (
      <Link to={v3} className={className} onClick={onClick} {...rest}>
        {children}
      </Link>
    )
  return (
    <a href={to} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  )
}

function MiniLogo({ className = '' }) {
  return (
    <svg className={className} viewBox={`-40 -40 ${LOGO_VIEWBOX.w + 80} ${LOGO_VIEWBOX.h + 80}`} aria-hidden="true">
      {LOGO_PIECES.map((pc) => (
        <path key={pc.id} data-piece={pc.id} data-depth={pc.depth} d={pc.d} fillRule="evenodd" fill="currentColor" />
      ))}
    </svg>
  )
}

export default function V3Nav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const theme = useTheme()
  const cinema = useCinema()
  const barRef = useRef(null)
  const linksRef = useRef(null)
  const markerRef = useRef(null)
  const logoRef = useRef(null)
  const menuBtnRef = useRef(null)
  const overlayRef = useRef(null)
  const bigLogoRef = useRef(null)
  const inputRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [q, setQ] = useState('')
  const index = useMemo(buildSearchIndex, [])

  const activeKey = activeFromV3(pathname)

  // ── الشريط بيتلم مع السكرول لتحت ويتفرد لفوق
  useEffect(() => {
    let last = window.scrollY
    const off = onScroll((l) => {
      const y = l.scroll
      if (Math.abs(y - last) < 6) return
      setCompact(y > 140 && y > last)
      last = y
    })
    const onNative = () => {
      if (getLenis()) return
      const y = window.scrollY
      setCompact(y > 140 && y > last)
      last = y
    }
    window.addEventListener('scroll', onNative, { passive: true })
    return () => {
      off()
      window.removeEventListener('scroll', onNative)
    }
  }, [])

  // ── القطعة المايلة تحت الرابط النشط
  useEffect(() => {
    const move = (el, instant) => {
      const m = markerRef.current
      if (!el || !m) return
      const pr = linksRef.current.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      gsap.to(m, {
        x: r.left - pr.left,
        width: r.width,
        opacity: 1,
        duration: instant ? 0 : 0.55,
        ease: 'power4.inOut',
        overwrite: true,
      })
    }
    const links = linksRef.current
    const active = () => links?.querySelector('[data-active="true"]')
    const id = requestAnimationFrame(() => move(active(), true))
    const over = (e) => {
      const a = e.target.closest?.('.qz3-nav-link')
      if (a) move(a)
    }
    const leave = () => move(active())
    links?.addEventListener('pointerover', over)
    links?.addEventListener('pointerleave', leave)
    const onResize = () => move(active(), true)
    window.addEventListener('resize', onResize)
    document.fonts?.ready.then(onResize)
    // الشريط بيتفرد بحركة: نعيد القياس مع كل تغيير في عرضه
    const ro = new ResizeObserver(onResize)
    if (links) ro.observe(links)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(id)
      links?.removeEventListener('pointerover', over)
      links?.removeEventListener('pointerleave', leave)
      window.removeEventListener('resize', onResize)
    }
  }, [pathname, compact])

  // ── قطع اللوجو الصغير: هوفر = تفرّق خفيف ورجوع
  useEffect(() => {
    const svg = logoRef.current
    const pieces = [...svg.querySelectorAll('[data-piece]')]
    const enter = () =>
      gsap.to(pieces, {
        x: (i, el) => (Number(el.dataset.depth) - 1) * 28,
        y: (i, el) => -Number(el.dataset.depth) * 22,
        rotation: (i, el) => (Number(el.dataset.depth) - 1.2) * 10,
        transformOrigin: '50% 50%',
        duration: 0.45,
        ease: 'power3.out',
        stagger: 0.025,
      })
    const leave = () => gsap.to(pieces, { x: 0, y: 0, rotation: 0, duration: 0.6, ease: 'elastic.out(1, 0.55)', stagger: 0.02 })
    const host = svg.closest('a')
    host.addEventListener('pointerenter', enter)
    host.addEventListener('pointerleave', leave)
    return () => {
      host.removeEventListener('pointerenter', enter)
      host.removeEventListener('pointerleave', leave)
    }
  }, [])

  // ── فتح/قفل القائمة: دايرة من مكان الزرار
  useEffect(() => {
    const ov = overlayRef.current
    if (!ov) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const r = menuBtnRef.current.getBoundingClientRect()
    const cx = ((r.left + r.width / 2) / window.innerWidth) * 100
    const cy = ((r.top + r.height / 2) / window.innerHeight) * 100
    const m = { r: open ? 0 : 150 }
    const set = () => {
      const v = `circle(${m.r}% at ${cx}% ${cy}%)`
      ov.style.clipPath = v
    }
    set()
    const items = ov.querySelectorAll('.qz3-menu-item, .qz3-menu-search, .qz3-menu-group')
    const tl = gsap.timeline()
    if (open) {
      ov.hidden = false
      getLenis()?.stop()
      document.documentElement.classList.add('qz3-menu-open')
      tl.to(m, { r: 150, duration: reduce ? 0 : 0.85, ease: 'power4.inOut', onUpdate: set })
      tl.fromTo(
        items,
        { yPercent: 60, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: reduce ? 0 : 0.6, ease: 'power3.out', stagger: 0.04 },
        reduce ? 0 : 0.35,
      )
      tl.call(() => inputRef.current?.focus({ preventScroll: true }), null, reduce ? 0 : 0.5)
    } else if (!ov.hidden) {
      tl.to(m, {
        r: 0,
        duration: reduce ? 0 : 0.7,
        ease: 'power4.inOut',
        onUpdate: set,
        onComplete: () => {
          ov.hidden = true
          getLenis()?.start()
          document.documentElement.classList.remove('qz3-menu-open')
        },
      })
    }
    return () => tl.kill()
  }, [open])

  // ── قطع اللوجو الكبيرة في خلفية القائمة بتتحرك مع الماوس
  useEffect(() => {
    if (!open) return undefined
    const pieces = [...bigLogoRef.current.querySelectorAll('[data-piece]')]
    const onMove = (e) => {
      const x = e.clientX / window.innerWidth - 0.5
      const y = e.clientY / window.innerHeight - 0.5
      pieces.forEach((el) => {
        const d = Number(el.dataset.depth)
        gsap.to(el, { x: x * d * 60, y: y * d * 40, rotation: x * d * 4, transformOrigin: '50% 50%', duration: 0.9, ease: 'power3.out', overwrite: 'auto' })
      })
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  // قفل القائمة مع أي تنقّل
  useEffect(() => setOpen(false), [pathname])

  // البحث بتاع قاسم الافتراضي (حدث qz:search) بيفتح القائمة بالكلمة
  useEffect(() => {
    const onSearch = (e) => {
      setQ(e.detail?.query ?? '')
      setOpen(true)
    }
    window.addEventListener('qz:search', onSearch)
    return () => window.removeEventListener('qz:search', onSearch)
  }, [])

  const results = useMemo(() => {
    const nq = normalizeAr(q.trim())
    if (nq.length < 2) return []
    const words = nq.split(/\s+/)
    return index.filter((it) => words.every((w) => it.key.includes(w))).slice(0, 8)
  }, [q, index])

  const pick = (it) => {
    if (it.video) {
      setOpen(false)
      window.setTimeout(() => cinema.open(it.video), 500)
      return
    }
    const v3 = toV3(it.to)
    if (v3) {
      setOpen(false)
      navigate(v3)
    } else if (it.to) window.location.href = it.to
  }

  return (
    <>
      <header ref={barRef} className={`qz3-nav${compact && !open ? ' is-compact' : ''}${open ? ' is-open' : ''}`}>
        <div className="qz3-nav-bar qz-cut">
          <Link to="/v3" className="qz3-nav-brand" aria-label="قاسمز — الرئيسية">
            <span ref={logoRef} className="qz3-nav-logo-wrap">
              <MiniLogo className="qz3-nav-logo" />
            </span>
          </Link>

          <nav className="qz3-nav-links" ref={linksRef} aria-label="الأقسام">
            <span ref={markerRef} className="qz3-nav-marker" aria-hidden="true" />
            {NAV.filter((n) => !n.children).map((n) => (
              <NavLink key={n.key} to={n.to} className="qz3-nav-link" data-active={n.key === activeKey}>
                <SlotText>{n.label}</SlotText>
              </NavLink>
            ))}
            {NAV.filter((n) => n.children).map((n) => (
              <NavLink key={n.key} to={n.children[0].to} className="qz3-nav-link" data-active={n.key === activeKey}>
                <SlotText>{n.label}</SlotText>
              </NavLink>
            ))}
          </nav>

          <div className="qz3-nav-actions">
            <div className="qz3-nav-themes" role="group" aria-label="الثيم">
              {THEMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`qz3-swatch qz3-swatch-${t}`}
                  aria-pressed={theme === t}
                  aria-label={`ثيم ${THEME_NAMES[t]}`}
                  onClick={() => setTheme(t)}
                />
              ))}
            </div>
            <button
              ref={menuBtnRef}
              type="button"
              className="qz3-nav-menu qz-cut"
              aria-expanded={open}
              aria-controls="qz3-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <SlotText>{open ? 'اقفل' : 'القائمة'}</SlotText>
              <span className="qz3-burger" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div ref={overlayRef} id="qz3-menu" className="qz3-menu" hidden role="dialog" aria-modal="true" aria-label="القائمة والبحث">
        <svg ref={bigLogoRef} className="qz3-menu-biglogo" viewBox={`0 0 ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`} aria-hidden="true">
          {LOGO_PIECES.map((pc) => (
            <path key={pc.id} data-piece={pc.id} data-depth={pc.depth} d={pc.d} fillRule="evenodd" fill="currentColor" />
          ))}
        </svg>
        <div className="qz3-menu-inner">
          <div className="qz3-menu-search qz-cut">
            <input
              ref={inputRef}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="دوّر على فيديو، حكم، مقال، حكاية…"
              aria-label="بحث في قاسمز"
            />
            {results.length > 0 && (
              <ul className="qz3-results">
                {results.map((it, i) => (
                  <li key={`${it.group}-${it.title}-${i}`}>
                    <button type="button" onClick={() => pick(it)}>
                      <span className="qz3-res-group">{it.group}</span>
                      <span className="qz3-res-title">{it.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {q.trim().length >= 2 && results.length === 0 && <p className="qz3-res-empty">مفيش نتايج لـ «{q}»</p>}
          </div>

          <nav className="qz3-menu-links" aria-label="كل الأقسام">
            {NAV.filter((n) => !n.children).map((n) => (
              <NavLink key={n.key} to={n.to} className="qz3-menu-item" onClick={() => setOpen(false)}>
                <SlotText>{n.label}</SlotText>
              </NavLink>
            ))}
          </nav>
          <div className="qz3-menu-groups">
            {NAV.filter((n) => n.children).map((n) => (
              <div key={n.key} className="qz3-menu-group">
                <p className="qz3-menu-group-title">{n.label}</p>
                {n.children.map((c) => (
                  <NavLink key={c.to} to={c.to} className="qz3-menu-sub" onClick={() => setOpen(false)}>
                    <SlotText>{c.label}</SlotText>
                    <small>{c.sub}</small>
                  </NavLink>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
