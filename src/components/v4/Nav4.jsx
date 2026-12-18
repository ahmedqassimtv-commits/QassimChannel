import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../brand/BrandLogo.jsx'
import { NAV } from '../nav/navConfig.js'
import { buildSearchIndex, normalizeAr } from '../nav/searchIndex.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { A4 } from './Ui4.jsx'
import NotchDock from './NotchDock.jsx'
import { sectionOf, toV4 } from './routes.js'

/* ══ النافبار ═════════════════════════════════════════════════════════════
   فوق: اللوجو والبحث بس (شفاف فوق الهيرو، وبيتقفل لونه لما تنزل).
   تحت: الشريط السائل (NotchDock) فيه الأقسام، و«المزيد» بيفتح القائمة كاملة.
   البحث والقائمة على الموبايل <dialog> أصلية: التركيز جوّاها، وEsc بيقفل،
   والتركيز بيرجع للزرار اللي فتحها. */

function SearchDialog({ open, onClose }) {
  const ref = useRef(null)
  const inputRef = useRef(null)
  const [q, setQ] = useState('')
  const index = useMemo(buildSearchIndex, [])
  const navigate = useNavigate()
  const cinema = useCinema()

  useEffect(() => {
    const d = ref.current
    if (open && !d.open) {
      d.showModal()
      inputRef.current?.focus()
    } else if (!open && d.open) d.close()
  }, [open])

  useEffect(() => {
    const onSearch = (e) => setQ(e.detail?.query ?? '')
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
    onClose()
    if (it.video) return cinema.open(it.video)
    const v4 = toV4(it.to)
    if (v4) navigate(v4)
    else if (it.to) window.location.assign(it.to)
  }

  return (
    <dialog
      ref={ref}
      className="q4-search"
      aria-label="بحث في قاسمز"
      onClose={onClose}
      onCancel={onClose}
      onKeyDown={(e) => {
        // خانة البحث بتاكل أول Esc عشان تمسح الكلام: إحنا بنقفل على طول
        if (e.key === 'Escape') {
          e.preventDefault()
          onClose()
        }
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        className="q4-search-box"
        onSubmit={(e) => {
          e.preventDefault()
          if (results[0]) pick(results[0])
        }}
      >
        <label htmlFor="q4-q" className="q4-sr">
          بحث
        </label>
        <input
          id="q4-q"
          ref={inputRef}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="فيلم، حلقة، مقال، حكاية…"
          autoComplete="off"
        />
        <button type="button" className="q4-close" onClick={onClose}>
          إغلاق
        </button>
      </form>
      <p className="q4-sr" role="status" aria-live="polite">
        {q.trim().length >= 2 ? `${results.length} نتيجة` : ''}
      </p>
      {results.length > 0 && (
        <ul className="q4-results">
          {results.map((it, i) => (
            <li key={`${it.group}-${i}`}>
              <button type="button" onClick={() => pick(it)}>
                {it.thumb ? <img src={it.thumb} alt="" loading="lazy" /> : <span className="q4-results-blank" />}
                <span>
                  <strong>{it.title}</strong>
                  <small>{it.group}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {q.trim().length >= 2 && results.length === 0 && <p className="q4-results-empty">مفيش حاجة باسم «{q}». جرّب كلمة تانية.</p>}
    </dialog>
  )
}

function MenuDialog({ open, onClose, active }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="q4-menu" aria-label="القائمة" onClose={onClose} onCancel={onClose}>
      <div className="q4-menu-top">
        <BrandLogo className="q4-menu-logo" />
        <button type="button" className="q4-close" onClick={onClose}>
          إغلاق
        </button>
      </div>
      <nav aria-label="كل الأقسام">
        <ul>
          {NAV.flatMap((n) => (n.children ? n.children : [n])).map((n) => (
            <li key={n.to}>
              <A4 to={n.to} onClick={onClose} aria-current={toV4(n.to) && sectionOf(toV4(n.to)) === active && n.key === active ? 'page' : undefined}>
                {n.label}
              </A4>
            </li>
          ))}
        </ul>
      </nav>
    </dialog>
  )
}

const ic = (d) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
)
const ICONS = {
  home: ic(<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />),
  videos: ic(
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m10 9.2 5 2.8-5 2.8z" />
    </>,
  ),
  verdict: ic(<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" />),
  stories: ic(
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="m3.5 16 5-4.5 4 3.5 3-2.5 5 4" />
      <circle cx="15.5" cy="9" r="1.6" />
    </>,
  ),
  articles: ic(
    <>
      <path d="M6 3.5h9l3.5 3.5V20a.5.5 0 0 1-.5.5H6a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z" />
      <path d="M9 10h6M9 13.5h6M9 17h4" />
    </>,
  ),
  more: ic(
    <>
      <circle cx="7" cy="7" r="1.6" />
      <circle cx="17" cy="7" r="1.6" />
      <circle cx="7" cy="17" r="1.6" />
      <circle cx="17" cy="17" r="1.6" />
    </>,
  ),
}

export default function Nav4() {
  const { pathname } = useLocation()
  const active = sectionOf(pathname)
  const [solid, setSolid] = useState(false)
  const [search, setSearch] = useState(false)
  const [menu, setMenu] = useState(false)

  // الشريط بيبقى لون الليل بعد أول 40px
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    setMenu(false)
    setSearch(false)
  }, [pathname])

  // قاسم الافتراضي بيفتح البحث بكلمة
  useEffect(() => {
    const open = () => setSearch(true)
    window.addEventListener('qz:search', open)
    return () => window.removeEventListener('qz:search', open)
  }, [])

  const dockActive = { '/': 0, '/videos': 1, '/stories': 3, '/articles': 4, masaha: 5 }[active] ?? -1

  return (
    <>
      <header className={`q4-nav${solid ? ' is-solid' : ''}`}>
        <Link to="/v4" className="q4-brand" aria-label="قاسمز، الرئيسية">
          <BrandLogo className="q4-brand-logo" />
        </Link>
        <div className="q4-actions">
          <button type="button" className="q4-icon" aria-label="بحث" onClick={() => setSearch(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5 21 21" />
            </svg>
          </button>
        </div>
      </header>
      <NotchDock
        label="الأقسام"
        active={dockActive}
        items={[
          { key: 'home', label: 'الرئيسية', to: '/', icon: ICONS.home },
          { key: 'videos', label: 'الفيديوهات', to: '/videos', icon: ICONS.videos },
          { key: 'verdict', label: 'الفِردِكت', to: '/verdict/movies', icon: ICONS.verdict },
          { key: 'stories', label: 'الحكايات', to: '/stories', icon: ICONS.stories },
          { key: 'articles', label: 'المقالات', to: '/articles', icon: ICONS.articles },
          { key: 'more', label: 'المزيد: قاع الأفكار، أون إير، الكتب، عن أحمد', onClick: () => setMenu(true), icon: ICONS.more },
        ]}
      />
      <SearchDialog open={search} onClose={() => setSearch(false)} />
      <MenuDialog open={menu} onClose={() => setMenu(false)} active={active} />
    </>
  )
}
