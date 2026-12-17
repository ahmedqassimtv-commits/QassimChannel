import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../brand/BrandLogo.jsx'
import { NAV } from '../nav/navConfig.js'
import { buildSearchIndex, normalizeAr } from '../nav/searchIndex.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { A4 } from './Ui4.jsx'
import { sectionOf, toV4 } from './routes.js'

/* ══ النافبار ═════════════════════════════════════════════════════════════
   شفاف فوق صورة الهيرو، وبيبقى لون الليل أول ما تنزل. اللوجو يمين، الأقسام
   في النص، والبحث والقائمة شمال. «مساحة» قائمة صغيرة بتنزل.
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

export default function Nav4() {
  const { pathname } = useLocation()
  const active = sectionOf(pathname)
  const [solid, setSolid] = useState(false)
  const [search, setSearch] = useState(false)
  const [menu, setMenu] = useState(false)
  const [drop, setDrop] = useState(false)
  const dropRef = useRef(null)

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
    setDrop(false)
  }, [pathname])

  // قاسم الافتراضي بيفتح البحث بكلمة
  useEffect(() => {
    const open = () => setSearch(true)
    window.addEventListener('qz:search', open)
    return () => window.removeEventListener('qz:search', open)
  }, [])

  // قفل «مساحة» لو ضغطت برّه أو Esc
  useEffect(() => {
    if (!drop) return undefined
    const out = (e) => !dropRef.current?.contains(e.target) && setDrop(false)
    const esc = (e) => e.key === 'Escape' && setDrop(false)
    document.addEventListener('pointerdown', out)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', out)
      document.removeEventListener('keydown', esc)
    }
  }, [drop])

  const top = NAV.filter((n) => !n.children)
  const groups = NAV.filter((n) => n.children)

  return (
    <>
      <header className={`q4-nav${solid ? ' is-solid' : ''}`}>
        <Link to="/v4" className="q4-brand" aria-label="قاسمز، الرئيسية">
          <BrandLogo className="q4-brand-logo" />
        </Link>
        <nav className="q4-links" aria-label="الأقسام">
          {top.map((n) => (
            <A4 key={n.key} to={n.to} className="q4-nav-link" aria-current={n.key === active ? 'page' : undefined}>
              {n.label}
            </A4>
          ))}
          {groups.map((n) =>
            n.key === 'verdict' ? (
              <A4 key={n.key} to={n.children[0].to} className="q4-nav-link">
                {n.label}
              </A4>
            ) : (
              <div key={n.key} className="q4-drop" ref={dropRef}>
                <button
                  type="button"
                  className="q4-nav-link"
                  aria-expanded={drop}
                  aria-controls="q4-drop-list"
                  aria-current={n.key === active ? 'page' : undefined}
                  onClick={() => setDrop((v) => !v)}
                >
                  {n.label}
                </button>
                {drop && (
                  <ul id="q4-drop-list" className="q4-drop-list">
                    {n.children.map((c) => (
                      <li key={c.to}>
                        <A4 to={c.to} onClick={() => setDrop(false)}>
                          <strong>{c.label}</strong>
                          <small>{c.sub}</small>
                        </A4>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ),
          )}
        </nav>
        <div className="q4-actions">
          <button type="button" className="q4-icon" aria-label="بحث" onClick={() => setSearch(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5 21 21" />
            </svg>
          </button>
          <button type="button" className="q4-icon q4-menu-btn" aria-label="القائمة" onClick={() => setMenu(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 8h16M4 16h16" />
            </svg>
          </button>
        </div>
      </header>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
      <MenuDialog open={menu} onClose={() => setMenu(false)} active={active} />
    </>
  )
}
