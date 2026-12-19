import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { lockScroll, unlockScroll } from '../../lib/scroll.js'
import './notebook-book.css'

/* ══ الدفتر المفتوح (قاع الأفكار) ══════════════════════════════════════
   حركة واحدة متصلة ومعكوسة بالظبط: الدفتر بيترفع من مكانه على الرف ←
   بيوصل نص الشاشة ← الغلاف بيتفتح على كعبه. والقفل نفس المشوار بالعكس
   لحد ما يرجع مكانه، ولو اتقفل في نص الفتح بيرجع من مكانه من غير قفزة.
   على الموبايل: صفحة واحدة والغلاف بيتقلب ويمشي. */

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
const clamp01 = (x) => Math.max(0, Math.min(1, x))
const lerp = (a, b, t) => a + (b - a) * t

/* ── الكتاب المفتوح ── */
export default function NotebookBook({ book, from, onClosed, renderCover }) {
  const rootRef = useRef(null)
  const boxRef = useRef(null)
  const leafRef = useRef(null)
  const shadeRef = useRef(null)
  const closeRef = useRef(null)
  const st = useRef({ p: 0, target: 1, raf: 0, last: 0 })
  const [geo, setGeo] = useState(null)
  // مكان الدفتر على الرف ومقاسه وقت الفتح (القفل بيرجعه لنفس المكان بالظبط)
  const [card] = useState(() => {
    const r = from.getBoundingClientRect()
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: from.offsetWidth || r.width, h: from.offsetHeight || r.height }
  })
  const RATIO = card.h / card.w
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  // المقاسات: صفحتين على الديسكتوب، صفحة واحدة على الموبايل
  const measure = useCallback(() => {
    const vw = innerWidth
    const vh = innerHeight
    const wide = vw >= 760
    let pw = wide ? Math.min(440, (vw * 0.92) / 2) : Math.min(420, vw * 0.88)
    let ph = pw * RATIO
    const maxH = vh * (wide ? 0.84 : 0.8)
    if (ph > maxH) {
      ph = maxH
      pw = ph / RATIO
    }
    setGeo({ vw, vh, pw, ph, wide })
  }, [RATIO])
  useLayoutEffect(() => {
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [measure])

  // كل الحركة من رقم واحد p (من 0 للـ 1): أول 42% المشوار، والباقي فتح الغلاف
  const render = useCallback(() => {
    const g = geo
    if (!g || !boxRef.current) return
    const { p } = st.current
    const f = ease(clamp01(p / 0.42))
    const o = ease(clamp01((p - 0.42) / 0.58))
    // مكان الغلاف على الرف بيتقري كل فريم (ميلانه الحقيقي ومكانه)، فالرجوع بيقع عليه بالظبط
    const r = from.getBoundingClientRect()
    const cx = r.width ? r.left + r.width / 2 : card.cx
    const cy = r.height ? r.top + r.height / 2 : card.cy
    const mt = getComputedStyle(from).transform
    let tilt = parseFloat(book.tilt) || -5
    let cs = 1
    if (mt && mt !== 'none') {
      const v = mt.match(/matrix\(([^)]+)\)/)?.[1].split(',').map(Number)
      if (v) {
        tilt = (Math.atan2(v[1], v[0]) * 180) / Math.PI
        cs = Math.hypot(v[0], v[1])
      }
    }
    const s0 = (card.w * cs) / g.pw
    const half = g.wide ? g.pw / 2 : 0
    // نقطة الارتكاز: نص الدفتر المقفول (الصفحة اللي عليها الغلاف)
    const ox = g.wide ? g.vw / 2 - g.pw / 2 : g.vw / 2
    const tx = lerp(cx - ox, half, f) - half * o
    const ty = lerp(cy - g.vh / 2, 0, f)
    const rot = lerp(tilt, 0, f)
    const sc = lerp(s0, 1, f)
    boxRef.current.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)})`
    boxRef.current.style.perspective = '2400px'
    const leaf = leafRef.current
    // وش واحد بس بيبان في أي لحظة: الغلاف قبل نص اللفة، والصفحة بعدها (مفيش غلاف معكوس أبدًا)
    const deg = (g.wide ? 180 : 172) * o
    const [front, back] = leaf.children
    front.style.visibility = deg < 90 ? 'visible' : 'hidden'
    back.style.visibility = deg < 90 ? 'hidden' : 'visible'
    if (g.wide) {
      leaf.style.transform = `rotateY(${(180 * o).toFixed(3)}deg)`
      leaf.style.opacity = ''
    } else {
      leaf.style.transform = `rotateY(${(172 * o).toFixed(3)}deg)`
      leaf.style.opacity = String(1 - clamp01((o - 0.55) / 0.35))
    }
    leaf.style.pointerEvents = o > 0.5 ? 'none' : ''
    // ضل الصفحة وهي بتتقلب
    if (shadeRef.current) shadeRef.current.style.opacity = String(Math.sin(Math.PI * o) * 0.5)
    rootRef.current.style.setProperty('--bk', clamp01(p / 0.35).toFixed(3))
    rootRef.current.dataset.open = o >= 1 ? 'true' : ''
  }, [geo, card, book, from])

  const run = useCallback(() => {
    const s = st.current
    cancelAnimationFrame(s.raf)
    s.last = 0
    const step = (t) => {
      const dt = Math.min(0.05, (t - (s.last || t)) / 1000)
      s.last = t
      const dur = s.target > s.p ? 1.15 : 0.95
      const dir = Math.sign(s.target - s.p)
      s.p = still ? s.target : clamp01(s.p + (dir * dt) / dur)
      if ((dir > 0 && s.p >= s.target) || (dir < 0 && s.p <= s.target)) s.p = s.target
      render()
      if (s.p !== s.target) {
        s.raf = requestAnimationFrame(step)
        return
      }
      s.raf = 0
      if (s.p === 1) closeRef.current?.focus({ preventScroll: true })
      if (s.p === 0) onClosed()
    }
    s.raf = requestAnimationFrame(step)
  }, [render, onClosed, still])

  useLayoutEffect(() => {
    if (!geo) return
    render()
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo])

  const close = useCallback(() => {
    st.current.target = 0
    run()
  }, [run])

  const closeFn = useRef(close)
  closeFn.current = close
  useEffect(() => {
    const s = st.current
    lockScroll()
    const onKey = (e) => e.key === 'Escape' && closeFn.current()
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      cancelAnimationFrame(s.raf)
      unlockScroll()
    }
  }, [])

  const g = geo
  // الغلاف نفسه بمقاسه على الرف، متكبّر لمقاس الكتاب (فبيبان نفس الدفتر بالظبط)
  const cov = g && (
    <div className="bk-cov" style={{ width: card.w, height: card.h, transform: `scale(${g.pw / card.w})` }}>
      {renderCover(book)}
    </div>
  )
  const notes = (
    <div className="bk-page bk-notes">
      <div className="bk-head">
        <h3>الملاحظات المكتوبة جوّه</h3>
        <button ref={closeRef} type="button" className="bk-close" onClick={close} aria-label="اقفل الدفتر">
          <X aria-hidden="true" />
          <span>اقفل</span>
        </button>
      </div>
      <ol className="bk-list">
        {book.marginNotes.map((n, i) => (
          <li key={i}>
            <span>{i + 1}</span>
            {n}
          </li>
        ))}
      </ol>
      <p className="bk-sign">
        {book.studentName} · {book.classLabel}
      </p>
      <div className="bk-pfoot">
        <span>{book.pages}</span>
        <span>صفحة ٢</span>
      </div>
    </div>
  )
  const first = (
    <div className="bk-page bk-first">
      <div className="bk-cap">
        {book.handCaption} · #{book.rollNo}
      </div>
      <h2>{book.title}</h2>
      {book.suggestedBy && <span className="bk-by">فكرة المتابع: {book.suggestedBy}</span>}
      <p>{book.summary}</p>
      <blockquote>{book.sketchQuote}</blockquote>
      <div className="bk-pfoot">
        <span>{book.category}</span>
        <span>صفحة ١</span>
      </div>
    </div>
  )

  return createPortal(
    <div className="nbk" dir="rtl" ref={rootRef}>
      <div className="bk-back" onClick={close} aria-hidden="true" />
      {g && (
        <div
          className="bk-box"
          data-wide={g.wide || undefined}
          ref={boxRef}
          role="dialog"
          aria-modal="true"
          aria-label={book.title}
          style={{
            '--pw': `${g.pw}px`,
            '--ph': `${g.ph}px`,
            width: g.wide ? g.pw * 2 : g.pw,
            height: g.ph,
            left: g.wide ? g.vw / 2 - g.pw : g.vw / 2 - g.pw / 2,
            top: g.vh / 2 - g.ph / 2,
            transformOrigin: `${g.pw / 2}px ${g.ph / 2}px`,
          }}
        >
          {g.wide ? (
            <>
              {/* يمين الكعب: صفحة ١ (اللي على ضهر الغلاف لما يتفتح) — على الشمال: صفحة ٢ */}
              <div className="bk-sheet bk-left">{notes}</div>
              <div className="bk-sheet bk-right bk-under" />
              <div className="bk-leaf" ref={leafRef}>
                <div className="bk-face bk-front">{cov}</div>
                <div className="bk-face bk-backface">{first}</div>
              </div>
              <div className="bk-shade" ref={shadeRef} aria-hidden="true" />
            </>
          ) : (
            <>
              <div className="bk-sheet bk-one">
                {first}
                {notes}
              </div>
              <div className="bk-leaf" ref={leafRef}>
                <div className="bk-face bk-front">{cov}</div>
                <div className="bk-face bk-backface bk-blank" />
              </div>
            </>
          )}
        </div>
      )}
    </div>,
    document.body,
  )
}

