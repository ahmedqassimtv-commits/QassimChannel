import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import BrandLogo from '../components/brand/BrandLogo.jsx'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'
import { buildSearchIndex, normalizeAr } from '../components/nav/searchIndex.js'
import { useCinema } from '../components/qz/CinemaPlayer.jsx'
import Roll from './Roll.jsx'
import { ALL, SECTIONS, SK, shot, yt } from './sections.js'
import { videos } from '../data/videos.js'
import { lockScroll, unlockScroll } from '../lib/scroll.js'

/* ══ النافبار (نفس نافبار EffectDraft) ═══════════════════════════════════
   شفاف فوق، وبعد 40px بيبقى زجاج غامق، وبعد 140px بيرفع شوية. خط تحت بيبيّن
   وصلت فين في الصفحة. فقاعة ناعمة بتمشي تحت اللينك اللي عليه الماوس،
   والأسامي بتلف حرف حرف. اللوجو بيتشق نصين على خط مايل لما الماوس يعدّي.
   على الموبايل: قايمة بتتفتح من بيضاوي فوق والأسامي بتطلع من مكانها،
   وبتتقفل بنفس الحركة بالعكس. */

// صورة لكل قسم في القايمة الكبيرة (على الشمال والأسامي على اليمين)
const firstImg = (k) => ALL.find((a) => a.kind === k)?.img
const ART = {
  videos: (() => {
    const latest = videos.find((v) => v.type !== 'short') ?? videos[0]
    return latest ? yt(latest.youtubeId, 'maxresdefault') : shot('desk.jpg')
  })(),
  verdict: shot('verdict.jpg'),
  stories: firstImg('stories'),
  articles: firstImg('articles'),
  ideas: shot('ideas.jpg'),
  onair: shot('desk.jpg'),
  books: firstImg('books'),
  ahmed: null,
}

const LINKS = ['videos', 'verdict', 'stories', 'articles', 'ideas', 'onair', 'books', 'ahmed'].map((k) => SK[k])
const MOBILE = LINKS
const CLOSE_MS = 1480

const activeKey = (p) => {
  if (p.startsWith('/video')) return 'videos'
  if (p.startsWith('/verdict') || p.startsWith('/review')) return 'verdict'
  if (p.startsWith('/stories')) return 'stories'
  if (p.startsWith('/article')) return 'articles'
  if (p.startsWith('/ideas') || p.startsWith('/masaha/ideas')) return 'ideas'
  if (p.startsWith('/masaha/on-air')) return 'onair'
  if (p.startsWith('/masaha/books')) return 'books'
  if (p.startsWith('/masaha/ahmed')) return 'ahmed'
  return ''
}

// شكل النافبار: في الرئيسية البار الكامل، وفي باقي الصفحات علامة القايمة بس واللوجو جزء من الصفحة
const navLook = (p, cur) => ({
  acc: '#e8c96a',
  light: cur === 'ahmed' || cur === 'ideas',
  drawer: p !== '/',
})

export default function EdNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const cur = activeKey(pathname)
  const look = navLook(pathname, cur)
  const navRef = useRef(null)
  const menuRef = useRef(null)
  const pillRef = useRef(null)
  const btnRef = useRef(null)
  const closeT = useRef(0)
  const pressedAt = useRef(-1e9)
  const menuLocked = useRef(false)
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [search, setSearch] = useState(null) // نص البحث المبدئي وهو مفتوح
  const [art, setArt] = useState(null) // القسم اللي صورته ظاهرة في القايمة الكبيرة

  const still = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  // شفاف ← زجاج ← أنحف، وخط التقدّم
  useEffect(() => {
    const nav = navRef.current
    let solid = null
    let compact = null
    let queued = false
    const frame = () => {
      queued = false
      const y = scrollY
      const max = document.documentElement.scrollHeight - innerHeight
      const s = y > 40
      const c = y > 140
      if (s !== solid) {
        nav.classList.toggle('solid', s)
        solid = s
      }
      if (c !== compact) {
        nav.classList.toggle('compact', c)
        compact = c
      }
      nav.style.setProperty('--sp', max > 0 ? Math.min(1, y / max).toFixed(4) : 0)
    }
    const onScroll = () => {
      if (!queued) {
        queued = true
        requestAnimationFrame(frame)
      }
    }
    addEventListener('scroll', onScroll, { passive: true })
    frame()
    return () => removeEventListener('scroll', onScroll)
  }, [pathname])

  const holdMenuLock = useCallback(() => {
    if (menuLocked.current) return
    lockScroll()
    menuLocked.current = true
  }, [])

  const releaseMenuLock = useCallback(() => {
    if (!menuLocked.current) return
    unlockScroll()
    menuLocked.current = false
  }, [])

  const toggleMenu = useCallback(
    (on) => {
      clearTimeout(closeT.current)
      if (on) setClosing(false)
      else if (open && !still) {
        setClosing(true)
        closeT.current = setTimeout(() => {
          setClosing(false)
          releaseMenuLock()
        }, CLOSE_MS)
      }
      setOpen(on)
      if (on) holdMenuLock()
      else if (still) releaseMenuLock()
    },
    [open, still, holdMenuLock, releaseMenuLock],
  )

  // أي تنقّل بيقفل القايمة من غير ما يفك قفل طبقات تانية (السينما / عن أحمد)
  useEffect(() => {
    clearTimeout(closeT.current)
    setOpen(false)
    setClosing(false)
    releaseMenuLock()
    setSearch(null)
  }, [pathname, releaseMenuLock])

  useEffect(
    () => () => {
      clearTimeout(closeT.current)
      releaseMenuLock()
    },
    [releaseMenuLock],
  )

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable
      if (e.key === 'Escape' && navRef.current?.classList.contains('open')) {
        toggleMenu(false)
        btnRef.current?.focus()
      } else if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setSearch((s) => (s == null ? '' : null))
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setSearch('')
      }
    }
    const onAsk = (e) => setSearch(String(e.detail?.query ?? ''))
    const mq = matchMedia('(min-width: 901px)')
    const onWide = (e) => e.matches && !navRef.current?.classList.contains('drawer') && toggleMenu(false)
    addEventListener('keydown', onKey)
    addEventListener('qz:search', onAsk)
    mq.addEventListener?.('change', onWide)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('qz:search', onAsk)
      mq.removeEventListener?.('change', onWide)
    }
  }, [toggleMenu])

  // الفقاعة اللي بتمشي تحت اللينك
  const place = (a) => {
    const menu = menuRef.current
    const r = a.getBoundingClientRect()
    const m = menu.getBoundingClientRect()
    menu.style.setProperty('--px', r.left - m.left + 'px')
    menu.style.setProperty('--pw', r.width + 'px')
  }
  const onEnter = (e) => {
    if (e.pointerType !== 'mouse') return
    const menu = menuRef.current
    const pill = pillRef.current
    if (!menu.classList.contains('hovering')) {
      pill.style.transition = 'none'
      place(e.currentTarget)
      void pill.offsetWidth
      pill.style.transition = ''
    }
    place(e.currentTarget)
    menu.classList.add('hovering')
  }

  // على الموبايل: الاسم بيلف الأول وبعدين الصفحة تفتح
  const tapGo = !still && typeof window !== 'undefined' && matchMedia('(hover: none)').matches
  // اللينكات من غير href (فالمتصفح مايطلعش خانة الرابط تحت)، والتنقّل من هنا
  const go = (e, to) => {
    e.preventDefault()
    if (!tapGo) {
      if (open) toggleMenu(false)
      navigate(to)
      return
    }
    const a = e.currentTarget
    a.classList.add('tap')
    setTimeout(() => {
      navigate(to)
      setTimeout(() => a.classList.remove('tap'), 300)
    }, 460)
  }

  return (
    <div className={`ed ed-chrome${look.light ? ' ed-light' : ''}`} dir="rtl" style={{ '--acc': look.acc }}>
      <header ref={navRef} className={`nav${look.drawer ? ' drawer' : ''}${open ? ' open' : ''}${closing ? ' closing' : ''}`} id="nav">
        <div className="wrap">
          <a className="logo split" role="link" tabIndex={0} aria-label="قاسمز، الرئيسية" onClick={(e) => go(e, '/')} onKeyDown={(e) => e.key === 'Enter' && go(e, '/')}>
            <span className="lg-a">
              <BrandLogo className="lg-svg" />
            </span>
            <span className="lg-b" aria-hidden="true">
              <BrandLogo className="lg-svg" title="" />
            </span>
            <span className="lg-c" aria-hidden="true">
              <BrandLogo className="lg-svg" title="" />
            </span>
            <i className="lg-blade" aria-hidden="true" />
          </a>
          {look.drawer && SK[cur] && cur !== 'ahmed' && (
            <p className="nav-crumb" aria-hidden="true">
              <b>{SK[cur].n}</b>
              <span>{SK[cur].d}</span>
            </p>
          )}
          <ul id="menu" ref={menuRef} onPointerLeave={() => menuRef.current?.classList.remove('hovering')}>
            <li className="pill" aria-hidden="true" ref={pillRef} />
            {MOBILE.map((s) => (
              <li key={s.k} className={LINKS.includes(s) ? undefined : 'm-only'} style={{ '--lc': s.c }}>
                <a
                  role="link"
                  tabIndex={0}
                  aria-current={cur === s.k ? 'page' : undefined}
                  onPointerEnter={(e) => {
                    setArt(s.k)
                    onEnter(e)
                  }}
                  onFocus={(e) => {
                    setArt(s.k)
                    place(e.currentTarget)
                    menuRef.current?.classList.add('hovering')
                  }}
                  onBlur={() => menuRef.current?.classList.remove('hovering')}
                  onClick={(e) => go(e, s.to)}
                  onKeyDown={(e) => e.key === 'Enter' && go(e, s.to)}
                >
                  <Roll>{s.n}</Roll>
                </a>
              </li>
            ))}
            <li className="m-only m-cta">
              <a className="btn wlb" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
                <Roll>اشترك في القناة</Roll>
              </a>
            </li>
          </ul>
          <button type="button" className="lang" aria-label="بحث (Ctrl+K)" onClick={() => setSearch('')}>
            <Search aria-hidden="true" />
          </button>
          <a className="btn wlb" href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noreferrer">
            <Roll>اشترك في القناة</Roll>
          </a>
          <button
            ref={btnRef}
            type="button"
            className="menu-btn"
            id="menuBtn"
            aria-label="القائمة"
            aria-expanded={open}
            aria-controls="menu"
            onPointerDown={(e) => {
              if (e.button > 0) return
              pressedAt.current = performance.now()
              e.preventDefault()
              toggleMenu(!open)
            }}
            onClick={() => {
              if (performance.now() - pressedAt.current < 700) return
              toggleMenu(!open)
            }}
          >
            <i />
            <i />
            <i />
          </button>
        </div>
        <div className="menu-art" aria-hidden="true">
          {MOBILE.map((s) => (
            <div key={s.k} className="ma-item" data-on={(art || cur || 'videos') === s.k || undefined}>
              {ART[s.k] ? (
                <img src={ART[s.k]} alt="" loading="lazy" decoding="async" />
              ) : (
                <span className="ma-logo">
                  <BrandLogo />
                </span>
              )}
              <span className="ma-cap">
                <b>{s.n}</b>
                {s.d}
              </span>
            </div>
          ))}
        </div>
        <span className="nav-progress" aria-hidden="true" />
      </header>
      {search != null && <EdSearch initial={search} onClose={() => setSearch(null)} />}
    </div>
  )
}

/* البحث: لوحة بنفس كروت EffectDraft */
function EdSearch({ initial, onClose }) {
  const navigate = useNavigate()
  const cinema = useCinema()
  const dlgRef = useRef(null)
  const inputRef = useRef(null)
  const [q, setQ] = useState(initial)
  const index = useMemo(buildSearchIndex, [])
  const results = useMemo(() => {
    const n = normalizeAr(q.trim())
    return n ? index.filter((it) => it.key.includes(n)).slice(0, 8) : []
  }, [q, index])

  useEffect(() => {
    const d = dlgRef.current
    if (!d.open) d.showModal()
    inputRef.current?.focus()
    return () => d.open && d.close()
  }, [])

  const choose = (it) => {
    onClose()
    if (it.video) cinema?.open?.(it.video)
    else if (it.to) navigate(it.to)
  }

  return (
    <dialog
      ref={dlgRef}
      className="ed-search"
      aria-label="بحث في قاسمز"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          onClose()
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="ed-search-card">
        <label className="ed-search-field">
          <Search aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && results[0] && choose(results[0])}
            placeholder="ابحث في الفيديوهات والمراجعات والمقالات والحكايات"
            aria-label="بحث"
            autoComplete="off"
          />
          <kbd>Esc</kbd>
        </label>
        {q.trim() ? (
          <ul className="ed-search-res" aria-live="polite">
            {results.length === 0 && <li className="ed-search-empty">مفيش نتايج لـ «{q.trim()}». جرّب كلمة تانية.</li>}
            {results.map((it, i) => {
              const Icon = it.icon
              return (
                <li key={`${it.group}-${it.video?.youtubeId || it.to || ''}-${it.title}`}>
                  <button type="button" onClick={() => choose(it)}>
                    {it.thumb ? <img src={it.thumb} alt="" loading="lazy" decoding="async" /> : <span className="ed-search-ic">{Icon && <Icon aria-hidden="true" />}</span>}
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
          <div className="ed-search-sugg">
            {SECTIONS.map((s) => (
              <button key={s.k} type="button" style={{ '--c': s.c }} onClick={() => choose({ to: s.to })}>
                {s.n}
              </button>
            ))}
          </div>
        )}
      </div>
    </dialog>
  )
}
