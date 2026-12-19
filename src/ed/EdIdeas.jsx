import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Send, X } from 'lucide-react'
import BrandLogo from '../components/brand/BrandLogo.jsx'
import { IDEAS_NOTEBOOKS } from '../data/ideasNotebooks.js'
import { lockScroll, unlockScroll } from '../lib/scroll.js'
import { MoreSections, Page, Phero } from './EdPages.jsx'

/* ══ قاع الأفكار بنظام EffectDraft ══════════════════════════════════════
   نفس الفكرة: رف دفاتر، كل دفتر بيتفتح ككتاب وتقرا ملاحظاته، ونموذج تبعت
   منه فكرة حلقة. الفتح والقفل حركة واحدة متصلة ومعكوسة بالظبط:
   الدفتر بيترفع من مكانه على الرف ← بيوصل نص الشاشة ← الغلاف بيتفتح على
   كعبه. والقفل نفس المشوار بالعكس، ولو دوست قفل في نص الفتح بيرجع من
   مكانه من غير ما يقفز. على الموبايل: صفحة واحدة والغلاف بيتقلب ويمشي. */

const CATS = ['كل الدفاتر', 'بذور الحلقات', 'تأملات سينمائية', 'مسودات لم تكتمل']
const IDEAS_EMAIL = 'contact@qassimz.com'
const FORMSUBMIT = `https://formsubmit.co/ajax/${IDEAS_EMAIL}`
const RATIO = 1.38 // طول الدفتر على عرضه (نفس النسبة على الرف وجوه الكتاب)

const COVERS = {
  'blue-clouds': { bg: '#5e7f9d', ink: '#f7f4ee' },
  'rose-pink': { bg: '#c88a9e', ink: '#241f1b' },
  'sprout-green': { bg: '#628b6f', ink: '#f7f4ee' },
  'brown-leather': { bg: '#6e4d37', ink: '#f7f4ee' },
}
const cover = (b) => COVERS[b.coverStyle] || COVERS['brown-leather']

const GUIDE = [
  ['ابدأ بسؤال', 'فكرة تتلخّص في سؤال واحد يشد، زي: ليه بعض النهايات الصامتة بتفضل في دماغنا؟'],
  ['قول ليه تستاهل حلقة', 'سطرين عن الإحساس أو الزاوية الجديدة اللي المشاهد هيطلع بيها.'],
  ['ضيف مثال', 'فيلم أو مسلسل أو كتاب أو لينك يقرّب الصورة. مثال واحد واضح بيوفّر شرح كتير.'],
  ['فكرتك باسمك', 'أحمد بيراجع كل الأفكار، ولو فكرتك بقت حلقة هيتنشر لها دفتر هنا باسمك.'],
]

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
const clamp01 = (x) => Math.max(0, Math.min(1, x))
const lerp = (a, b, t) => a + (b - a) * t

/* ── غلاف الدفتر: نفس الشكل على الرف وجوه الكتاب (المقاسات بتتحسب من عرضه) ── */
function Cover({ b }) {
  const c = cover(b)
  return (
    <div className="nb-cover" style={{ '--nb': c.bg, '--nbi': c.ink }}>
      <span className="nb-pencil" style={{ background: b.pencilColor || '#c86d3b' }} aria-hidden="true" />
      <div className="nb-top">
        <span className="nb-cat">{b.category}</span>
        <span className="nb-stamp" aria-hidden="true">
          <BrandLogo variant="solid" />
        </span>
      </div>
      <h3 className="nb-title">{b.title}</h3>
      {b.suggestedBy && <span className="nb-by">فكرة المتابع: {b.suggestedBy}</span>}
      <p className="nb-sum">{b.summary}</p>
      <div className="nb-label">
        <span>الاسم</span>
        <b>{b.studentName}</b>
        <span>القسم</span>
        <i>{b.classLabel}</i>
        <span>رقم الدفتر</span>
        <i className="nb-latin">{b.rollNo}</i>
      </div>
      <div className="nb-foot">
        <span>{b.pages}</span>
        <span>افتح الدفتر</span>
      </div>
    </div>
  )
}

function Shelf({ items, openId, onOpen }) {
  return (
    <div className="nb-shelf">
      {items.map((b, i) => (
        <figure key={b.id} className="nb-slot reveal" style={{ '--d': `${i * 60}ms` }}>
          <figcaption>{b.handCaption}</figcaption>
          <button
            type="button"
            className="nb-card"
            data-hidden={openId === b.id || undefined}
            style={{ '--tilt': b.tilt || '-5deg' }}
            aria-label={`افتح دفتر: ${b.title}`}
            onClick={(e) => onOpen(b, e.currentTarget)}
          >
            <Cover b={b} />
          </button>
        </figure>
      ))}
    </div>
  )
}

/* ── الكتاب المفتوح ── */
function Book({ book, from, onClosed }) {
  const rootRef = useRef(null)
  const boxRef = useRef(null)
  const leafRef = useRef(null)
  const shadeRef = useRef(null)
  const closeRef = useRef(null)
  const st = useRef({ p: 0, target: 1, raf: 0, last: 0 })
  const [geo, setGeo] = useState(null)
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
  }, [])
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
    const r = from.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const tilt = parseFloat(book.tilt) || -5
    const s0 = (from.offsetWidth || r.width) / g.pw
    const half = g.wide ? g.pw / 2 : 0
    // نقطة الارتكاز: نص الدفتر المقفول (الصفحة اللي عليها الغلاف)
    const ox = g.wide ? g.vw / 2 - g.pw / 2 : g.vw / 2
    const tx = lerp(cx - ox, half, f) - half * o
    const ty = lerp(cy - g.vh / 2, 0, f)
    const rot = lerp(tilt, 0, f)
    const sc = lerp(s0, 1, f)
    boxRef.current.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)})`
    const moving = o > 0 && o < 1
    boxRef.current.style.perspective = moving ? '2400px' : 'none'
    const leaf = leafRef.current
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
  }, [geo, from, book])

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

  const c = cover(book)
  const g = geo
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
    <div className="ed ed-bookroot" dir="rtl" ref={rootRef}>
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
            '--nb': c.bg,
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
                <div className="bk-face bk-front">
                  <Cover b={book} />
                </div>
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
                <div className="bk-face bk-front">
                  <Cover b={book} />
                </div>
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

/* ── نموذج فكرة حلقة ── */
function IdeaForm() {
  const [f, setF] = useState({ title: '', cat: 'بذور الحلقات', sum: '', name: '', email: '', refs: '' })
  const [status, setStatus] = useState('idle')
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const mailto = () => {
    const subject = encodeURIComponent(`فكرة حلقة من قاع الأفكار: ${f.title.trim() || 'اقتراح حلقة'}`)
    const body = encodeURIComponent(
      [`عنوان الفكرة: ${f.title}`, `التصنيف: ${f.cat}`, `الاسم: ${f.name || 'زائر'}`, f.email && `البريد: ${f.email}`, '', f.sum, f.refs && `\nمراجع: ${f.refs}`].filter(Boolean).join('\n'),
    )
    return `mailto:${IDEAS_EMAIL}?subject=${subject}&body=${body}`
  }
  const submit = async (e) => {
    e.preventDefault()
    if (!f.title.trim() || status === 'sending') return
    setStatus('sending')
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 15000)
    try {
      const res = await fetch(FORMSUBMIT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          _subject: `فكرة حلقة جديدة من قاع الأفكار: ${f.title.trim().slice(0, 140)}`,
          _template: 'table',
          _honey: '',
          الاسم: f.name.trim().slice(0, 80) || 'زائر من قناة قاسمز',
          البريد_الإلكتروني: f.email.trim().slice(0, 120) || 'غير مضاف',
          التصنيف: f.cat,
          عنوان_الفكرة: f.title.trim().slice(0, 140),
          تفاصيل_الفكرة: f.sum.trim().slice(0, 2000),
          مراجع_وأمثلة: f.refs.trim().slice(0, 400) || 'لا توجد',
          المصدر: 'قاع الأفكار — قاسمز',
        }),
      })
      if (!res.ok) throw new Error('rejected')
      setStatus('sent')
      setF({ title: '', cat: 'بذور الحلقات', sum: '', name: '', email: '', refs: '' })
    } catch {
      setStatus('fallback')
    } finally {
      clearTimeout(timer)
    }
  }
  if (status === 'sent')
    return (
      <div className="idea-done" role="status">
        <Check aria-hidden="true" />
        <div>
          <b>فكرتك وصلت لأحمد.</b>
          <p>لو بقت حلقة، هيتنشر لها دفتر هنا باسمك.</p>
          <button type="button" className="btn ghost" onClick={() => setStatus('idle')}>
            ابعت فكرة تانية
          </button>
        </div>
      </div>
    )
  return (
    <form className="idea-form" onSubmit={submit}>
      <label>
        <span>عنوان الفكرة</span>
        <input required value={f.title} onChange={set('title')} placeholder="ليه بنحب النهايات المفتوحة؟" maxLength={140} />
      </label>
      <label>
        <span>التصنيف</span>
        <select value={f.cat} onChange={set('cat')}>
          {CATS.slice(1).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="wide">
        <span>الفكرة في سطرين</span>
        <textarea rows={4} value={f.sum} onChange={set('sum')} placeholder="الزاوية، والإحساس اللي المشاهد هيطلع بيه…" maxLength={2000} />
      </label>
      <label>
        <span>اسمك (اختياري)</span>
        <input value={f.name} onChange={set('name')} autoComplete="name" maxLength={80} />
      </label>
      <label>
        <span>إيميلك (اختياري)</span>
        <input type="email" value={f.email} onChange={set('email')} autoComplete="email" maxLength={120} />
      </label>
      <label className="wide">
        <span>مثال أو مرجع (اختياري)</span>
        <input value={f.refs} onChange={set('refs')} placeholder="فيلم، مسلسل، كتاب، أو لينك" maxLength={400} />
      </label>
      <div className="wide idea-actions">
        <button type="submit" className="btn" disabled={status === 'sending'}>
          <Send className="icon" aria-hidden="true" />
          {status === 'sending' ? 'بيتبعت…' : 'ابعت الفكرة لأحمد'}
        </button>
        {status === 'fallback' && (
          <p className="idea-err" role="alert">
            الإرسال التلقائي ماشتغلش دلوقتي.{' '}
            <a href={mailto()}>ابعتها من تطبيق الإيميل</a>.
          </p>
        )}
      </div>
    </form>
  )
}

export default function EdIdeas() {
  const [cat, setCat] = useState(CATS[0])
  const [open, setOpen] = useState(null) // { book, el }
  const items = useMemo(() => (cat === CATS[0] ? IDEAS_NOTEBOOKS : IDEAS_NOTEBOOKS.filter((b) => b.category === cat)), [cat])
  const main = IDEAS_NOTEBOOKS[0]
  const heroCard = useRef(null)
  const toForm = () => document.getElementById('idea-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const onClosed = useCallback(() => {
    setOpen((o) => {
      o?.el?.focus({ preventScroll: true })
      return null
    })
  }, [])

  return (
    <Page k="ideas">
      <Phero kicker="قاع الأفكار" title="المسودات قبل ما تبقى حلقات." lead="دفاتر الأفكار الخام: أسئلة وهوامش وتجارب بصرية لسه بتتكتب. افتح أي دفتر واقرا ملاحظاته، أو ابعت فكرتك.">
        <div className="row">
          <button type="button" className="btn" onClick={() => setOpen({ book: main, el: heroCard.current })}>
            افتح الدفتر الرئيسي
          </button>
          <button type="button" className="btn ghost" onClick={toForm}>
            اقترح فكرة حلقة
          </button>
        </div>
      </Phero>

      <section className="sec ideas-hero">
        <div className="wrap ideas-feature">
          <div className="nb-slot nb-big">
            <button
              ref={heroCard}
              type="button"
              className="nb-card"
              data-hidden={open?.book.id === main.id || undefined}
              style={{ '--tilt': main.tilt || '-6deg' }}
              aria-label={`افتح دفتر: ${main.title}`}
              onClick={(e) => setOpen({ book: main, el: e.currentTarget })}
            >
              <Cover b={main} />
            </button>
          </div>
          <div>
            <p className="kicker reveal">الدفتر الرئيسي</p>
            <h2 className="reveal" style={{ marginTop: 10 }}>
              {main.title}
            </h2>
            <p className="lead reveal" style={{ marginTop: 16 }}>
              {main.sketchQuote}
            </p>
            <ul className="ideas-notes reveal">
              {main.marginNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sec alt" id="shelf">
        <div className="wrap">
          <p className="kicker reveal">الرف</p>
          <h2 className="reveal" style={{ marginTop: 10 }}>
            كل الدفاتر ({items.length})
          </h2>
          <div className="filters reveal" role="group" aria-label="تصنيفات الدفاتر" style={{ marginTop: 24 }}>
            {CATS.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>
          <Shelf items={items} openId={open?.book.id} onOpen={(book, el) => setOpen({ book, el })} />
        </div>
      </section>

      <section className="sec" id="idea-form">
        <div className="wrap idea-grid">
          <div>
            <p className="kicker reveal">ابعت فكرتك</p>
            <h2 className="reveal" style={{ marginTop: 10 }}>
              فكرتك ممكن تبقى الحلقة الجاية.
            </h2>
            <ol className="idea-steps reveal">
              {GUIDE.map(([t, d], i) => (
                <li key={t}>
                  <span>{i + 1}</span>
                  <div>
                    <b>{t}</b>
                    <p>{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="idea-card reveal">
            <IdeaForm />
          </div>
        </div>
      </section>

      <MoreSections not="ideas" />

      {open && <Book key={open.book.id} book={open.book} from={open.el} onClosed={onClosed} />}
    </Page>
  )
}

