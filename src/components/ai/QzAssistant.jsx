import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUp,
  ArrowUpLeft,
  BookOpen,
  Check,
  Clapperboard,
  Lightbulb,
  Play,
  SquarePen,
  X,
} from 'lucide-react'
import { AI_ENDPOINT, ask, GREETING, localReply } from './brain.js'
import { runActions } from './actions.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { useTheme } from '../../utils/theme.js'
import './assistant.css'

/* ══ قاسمز AI ═══════════════════════════════════════════════════════════
   زرار صغير تحت في الركن: كرة ناعمة بتتنفّس وجنبها «اسأل قاسمز».
   بيفتح لوح محادثة نضيف: ترحيب واقتراحات، والرسايل بتنزل تحت بعض،
   وخانة كتابة تحت. بيفهم الكلام ويدير الموقع (يفتح، يشغّل، يدوّر).
   الكرة ليها عينين بتبص ناحية الماوس وبترمش، وبتتحرك كأنها بتتكلم وهي بتكتب الرد.
   مفيش صوت دلوقتي: مكانه جاهز لنموذج صوتي حقيقي. اللوح بيتفتح ويتقفل بحركة
   البيضاوي بتاعة قايمة الموبايل (من تحت لفوق) والمحتوى بيطلع ورا بعضه. */

const SUGGEST = [
  { id: 'video', label: 'شغّلي أحدث حلقة', hint: 'من الفيديوهات', Icon: Play },
  { id: 'verdict', label: 'إيه آخر حُكم؟', hint: 'من الفِردِكت', Icon: Clapperboard },
  { id: 'article', label: 'رشّحلي مقال أقراه', hint: 'من المقالات', Icon: BookOpen },
  { id: 'ideas', label: 'وريني قاع الأفكار', hint: 'دفتر المسودات', Icon: Lightbulb },
]

// المحادثة بتفضل طول الزيارة، حتى لو اللوح اتقفل واتفتح
const thread = []
let seq = 0

// الكرة ليها عينين: بتبص ناحية الماوس، بترمش، وبتتنطط وهي بتتكلم
export function Orb({ size = 32, state = 'idle', className = '' }) {
  return (
    <span
      className={`qza-orb ${className}`}
      data-state={state}
      style={{ '--s': `${size}px` }}
      aria-hidden="true"
    >
      <i />
      <i />
      <i />
      <span className="qza-eyes">
        <b />
        <b />
      </span>
    </span>
  )
}

// العينين بيبصوا ناحية المؤشر (كل كرة من مكانها)
function useEyes() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let raf = 0
    let px = innerWidth / 2
    let py = innerHeight / 2
    const look = () => {
      raf = 0
      for (const o of document.querySelectorAll('.qza-orb')) {
        const r = o.getBoundingClientRect()
        if (!r.width) continue
        const dx = px - (r.left + r.width / 2)
        const dy = py - (r.top + r.height / 2)
        const d = Math.hypot(dx, dy) || 1
        const k = Math.min(1, d / 260)
        o.style.setProperty('--ex', ((dx / d) * k).toFixed(3))
        o.style.setProperty('--ey', ((dy / d) * k).toFixed(3))
      }
    }
    const onMove = (e) => {
      px = e.clientX
      py = e.clientY
      if (!raf) raf = requestAnimationFrame(look)
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
    }
  }, [])
}

// مستوى الصوت بيوصل لكل الكور (بتكبر وتصغر مع الكلام)
const setLevel = (v) => {
  for (const o of document.querySelectorAll('.qza-orb')) o.style.setProperty('--lvl', v.toFixed(3))
}

export default function QzAssistant() {
  const [open, setOpen] = useState(false)
  const launchRef = useRef(null)
  const { pathname } = useLocation()
  const theme = useTheme()
  // صفحات الموقع ذهبية، وصفحة عن أحمد بتتبع ثيم التجربة نفسها
  const tone = pathname.startsWith('/masaha/ahmed') ? theme : 'gold'
  useEyes()

  useEffect(() => {
    const onAsk = () => setOpen(true)
    addEventListener('qz:host', onAsk)
    return () => removeEventListener('qz:host', onAsk)
  }, [])

  return createPortal(
    <div className="qza" dir="rtl" data-tone={tone}>
      <button
        ref={launchRef}
        type="button"
        className="qza-launch"
        data-open={open || undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={open ? 'اقفل قاسمز AI' : 'اسأل قاسمز AI'}
        onClick={() => setOpen((o) => !o)}
      >
        <Orb size={30} />
        <span className="qza-launch-t">اسأل قاسمز</span>
      </button>
      {open && (
        <Panel
          onClose={(refocus) => {
            setOpen(false)
            if (refocus) launchRef.current?.focus()
          }}
        />
      )}
    </div>,
    document.body,
  )
}

function Panel({ onClose }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const cinema = useCinema()
  const [msgs, setMsgs] = useState(() => [...thread])
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState('')
  const [closing, setClosing] = useState(false)
  const [talking, setTalking] = useState(false)
  const [hello, setHello] = useState(0) // كام كلمة من الترحيب اتقالت
  const panelRef = useRef(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const stopRef = useRef(null)
  const closeT = useRef(0)
  const autoCloseT = useRef(0)
  const alive = useRef(true)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    alive.current = true
    inputRef.current?.focus({ preventScroll: true })
    return () => {
      alive.current = false
      stopRef.current?.()
      clearTimeout(closeT.current)
      clearTimeout(autoCloseT.current)
    }
  }, [])

  const close = useCallback(
    (refocus) => {
      stopRef.current?.()
      if (still) return onClose(refocus)
      setClosing(true)
      clearTimeout(closeT.current)
      closeT.current = setTimeout(() => onClose(refocus), 760)
    },
    [onClose, still],
  )

  // Esc بيقفل (إلا لو المشغّل أو البحث مفتوحين)، ودوسة برا بتقفل على الديسكتوب
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || document.querySelector('.qz-cinema, dialog[open]')) return
      close(true)
    }
    const onDown = (e) => {
      const t = e.target
      if (panelRef.current?.contains(t) || t.closest?.('.qza-launch, .qz-cinema, dialog[open]'))
        return
      if (matchMedia('(min-width: 641px)').matches) close(false)
    }
    addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [close])

  // الرسايل الجديدة بتبان تحت
  useLayoutEffect(() => {
    const l = listRef.current
    if (l) l.scrollTop = l.scrollHeight
  }, [msgs, busy])

  // خانة الكتابة بتكبر مع الكلام لحد خمس سطور
  useLayoutEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 132) + 'px'
  }, [text])

  const commit = (next) => {
    thread.splice(0, thread.length, ...next)
    setMsgs(next)
  }
  const patch = (id, fn) =>
    setMsgs((cur) => {
      const next = cur.map((m) => (m.id === id ? { ...m, ...fn(m) } : m))
      thread.splice(0, thread.length, ...next)
      return next
    })

  // الرد بيتكتب كلمة كلمة والكرة بتتحرك كأنها بتقوله (مكان الصوت الحقيقي بعدين)
  const talk = (r, onShown) => {
    const words = r.text.split(/\s+/)
    const n = words.length
    stopRef.current?.()
    if (still) {
      onShown(n)
      return
    }
    let stopped = false
    const timers = []
    let pulse = 0
    const end = () => {
      if (stopped) return
      stopped = true
      timers.forEach(clearTimeout)
      cancelAnimationFrame(pulse)
      setTalking(false)
      setLevel(0)
      onShown(n)
    }
    const wobble = () => {
      const t = performance.now() / 1000
      setLevel(0.35 + 0.3 * Math.abs(Math.sin(t * 9.3)) * Math.abs(Math.sin(t * 3.1)))
      pulse = requestAnimationFrame(wobble)
    }
    stopRef.current = end
    setTalking(true)
    let t = 0
    words.forEach((w, i) => {
      timers.push(setTimeout(() => !stopped && onShown(i + 1), t))
      t += 110 + w.length * 30
    })
    timers.push(setTimeout(end, t + 200))
    wobble()
  }

  const reveal = (id, r) => talk(r, (k) => patch(id, (m) => ({ shown: Math.max(m.shown, k) })))

  // أول ما اللوح يفتح فاضي: قاسمز بيسلّم
  useEffect(() => {
    if (thread.length) return undefined
    const t = setTimeout(() => talk(GREETING, (k) => setHello((h) => Math.max(h, k))), 420)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const send = async (raw, intent) => {
    const q = raw.trim()
    if (!q || busy) return
    stopRef.current?.()
    const base = [
      ...msgs.map((m) => (m.role === 'ai' ? { ...m, shown: m.text.split(/\s+/).length } : m)),
      { id: ++seq, role: 'user', text: q },
    ]
    commit(base)
    setText('')
    setBusy(true)
    const history = base
      .slice(-8)
      .map((m) => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text }))
    history.pop()
    const local = intent ? localReply(intent) : null
    const r = local && !AI_ENDPOINT ? local : await ask(q, history, { path: pathname })
    if (!alive.current) return
    let actions = r.actions ?? []
    if (local && r === local && local.link) actions = [{ type: 'navigate', to: local.link.to }]
    const done = actions.length ? runActions(actions, { navigate, cinema }) : []
    const id = ++seq
    commit([
      ...base,
      { id, role: 'ai', text: r.text, shown: 0, done, link: r.offline ? r.link : null },
    ])
    setBusy(false)
    reveal(id, r)
    // على الموبايل اللوح بيغطي الصفحة: بيقفل بعد ما يعمل اللي اتطلب
    if (done.length && matchMedia('(max-width: 640px)').matches) {
      clearTimeout(autoCloseT.current)
      autoCloseT.current = setTimeout(() => alive.current && close(false), 2400)
    }
  }

  const fresh = () => {
    stopRef.current?.()
    commit([])
    setText('')
    inputRef.current?.focus()
  }

  const empty = msgs.length === 0

  return (
    <section
      ref={panelRef}
      className="qza-panel"
      data-closing={closing || undefined}
      role="dialog"
      aria-modal="false"
      aria-label="قاسمز AI"
    >
      <header className="qza-top">
        <div className="qza-id">
          <Orb size={22} state={busy ? 'think' : talking ? 'talk' : 'idle'} />
          <b>قاسمز</b>
          <span>مساعد القناة</span>
        </div>
        <div className="qza-tools">
          {!empty && (
            <button type="button" onClick={fresh} aria-label="محادثة جديدة" title="محادثة جديدة">
              <SquarePen aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={() => close(true)} aria-label="اقفل">
            <X aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="qza-body" ref={listRef}>
        {empty ? (
          <div className="qza-hello">
            <Orb size={84} state={talking ? 'talk' : 'idle'} className="qza-hello-orb" />
            <h2>أقدر أساعدك في إيه؟</h2>
            <p className="qza-hello-say" aria-live="polite">
              {GREETING.text.split(/\s+/).map((w, i) => (
                <span key={i} className="qza-w" data-on={i < hello || still || undefined}>
                  {w}{' '}
                </span>
              ))}
            </p>
            <ul className="qza-sugg">
              {SUGGEST.map(({ id, label, hint, Icon }, i) => (
                <li key={id} style={{ '--i': i }}>
                  <button type="button" onClick={() => send(label, id)}>
                    <Icon aria-hidden="true" />
                    <span>
                      <b>{label}</b>
                      <small>{hint}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="qza-list" aria-live="polite">
            {msgs.map((m) =>
              m.role === 'user' ? (
                <li key={m.id} className="qza-me">
                  <p>{m.text}</p>
                </li>
              ) : (
                <li key={m.id} className="qza-ai">
                  <Orb
                    size={26}
                    state={talking && m.id === msgs[msgs.length - 1]?.id ? 'talk' : 'idle'}
                  />
                  <div>
                    <p>
                      <span className="sr-only">{m.text}</span>
                      <span aria-hidden="true">
                        {m.text.split(/\s+/).map((w, i) => (
                          <span key={i} className="qza-w" data-on={i < m.shown || undefined}>
                            {w}{' '}
                          </span>
                        ))}
                      </span>
                    </p>
                    {m.done?.length > 0 && (
                      <ul className="qza-done">
                        {m.done.map((d) => (
                          <li key={d}>
                            <Check aria-hidden="true" />
                            {d}
                          </li>
                        ))}
                      </ul>
                    )}
                    {m.link && (
                      <button
                        type="button"
                        className="qza-link"
                        onClick={() => {
                          navigate(m.link.to)
                          if (matchMedia('(max-width: 640px)').matches) close(false)
                        }}
                      >
                        {m.link.label}
                        <ArrowUpLeft aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              ),
            )}
            {busy && (
              <li className="qza-ai qza-wait">
                <Orb size={26} state="think" />
                <div>
                  <p className="qza-shimmer">بيفكّر…</p>
                </div>
              </li>
            )}
          </ol>
        )}
      </div>

      <form
        className="qza-compose"
        onSubmit={(e) => {
          e.preventDefault()
          send(text)
        }}
      >
        <label htmlFor="qza-input" className="sr-only">
          اكتب رسالتك لقاسمز
        </label>
        <textarea
          id="qza-input"
          ref={inputRef}
          rows={1}
          value={text}
          placeholder="اسأل قاسمز أي حاجة…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              send(text)
            }
          }}
        />
        <button
          type="submit"
          className="qza-send"
          disabled={busy || !text.trim()}
          aria-label="ابعت"
        >
          <ArrowUp aria-hidden="true" />
        </button>
      </form>
      <p className="qza-foot">قاسمز AI ممكن يغلط، فاتأكد من المعلومات المهمة.</p>
    </section>
  )
}
