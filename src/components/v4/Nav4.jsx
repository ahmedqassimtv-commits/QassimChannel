import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../brand/BrandLogo.jsx'
import { NAV } from '../nav/navConfig.js'
import { buildSearchIndex, normalizeAr } from '../nav/searchIndex.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { A4 } from './Ui4.jsx'
import NotchDock from './NotchDock.jsx'
import { Icon } from './icons.jsx'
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

// الوضع حسب عرض الشاشة: موبايل (الشريط تحت) / تابلت / كمبيوتر (الشريط فوق)
function useDevice() {
  const get = () => (window.innerWidth < 640 ? 'phone' : window.innerWidth < 1100 ? 'tablet' : 'desktop')
  const [d, setD] = useState(get)
  useEffect(() => {
    const on = () => setD(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return d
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

  const device = useDevice()
  const openMenu = () => setMenu(true)
  const openSearch = () => setSearch(true)

  // الكمبيوتر والتابلت: كل الأقسام + البحث. الموبايل: الأساسي، والباقي في «المزيد»
  const wide = [
    { key: '/', label: 'الرئيسية', to: '/', icon: Icon.home },
    { key: '/videos', label: 'الفيديوهات', to: '/videos', icon: Icon.videos },
    { key: 'verdict', label: 'الفِردِكت', to: '/verdict/movies', icon: Icon.verdict },
    { key: '/stories', label: 'الحكايات', to: '/stories', icon: Icon.stories },
    { key: '/articles', label: 'المقالات', to: '/articles', icon: Icon.articles },
    { key: 'ideas', label: 'قاع الأفكار', to: '/ideas', icon: Icon.ideas },
    { key: 'masaha', label: 'المزيد: أون إير، الكتب، عن أحمد', short: 'المزيد', onClick: openMenu, icon: Icon.more },
    { key: 'search', label: 'بحث', onClick: openSearch, icon: Icon.search },
  ]
  const phone = [
    { key: '/', label: 'الرئيسية', to: '/', icon: Icon.home },
    { key: '/videos', label: 'الفيديوهات', to: '/videos', icon: Icon.videos },
    { key: 'verdict', label: 'الفِردِكت', to: '/verdict/movies', icon: Icon.verdict },
    { key: '/stories', label: 'الحكايات', to: '/stories', icon: Icon.stories },
    { key: '/articles', label: 'المقالات', to: '/articles', icon: Icon.articles },
    { key: 'masaha', label: 'المزيد: قاع الأفكار، أون إير، الكتب، عن أحمد', onClick: openMenu, icon: Icon.more },
  ]
  const items = device === 'phone' ? phone : wide
  const dockActive = items.findIndex((it) => it.key === active)

  return (
    <>
      <header className={`q4-nav q4-nav-${device}${solid ? ' is-solid' : ''}`}>
        <Link to="/v4" className="q4-brand" aria-label="قاسمز، الرئيسية">
          <BrandLogo className="q4-brand-logo" />
        </Link>
        {device === 'phone' && (
          <button type="button" className="q4-icon" aria-label="بحث" onClick={openSearch}>
            {Icon.search}
          </button>
        )}
      </header>
      <NotchDock
        key={device}
        label="الأقسام"
        active={dockActive}
        items={items}
        size={device}
        edge={device === 'phone' ? 'bottom' : 'top'}
        labels={device === 'desktop'}
      />
      <SearchDialog open={search} onClose={() => setSearch(false)} />
      <MenuDialog open={menu} onClose={() => setMenu(false)} active={active} />
    </>
  )
}
