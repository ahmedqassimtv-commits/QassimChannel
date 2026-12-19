import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowUp, ArrowUpLeft, BookOpen, Check, Clapperboard, Lightbulb, Play, SquarePen, Volume2, VolumeX, X } from 'lucide-react'
import { AI_ENDPOINT, ask, localReply } from './brain.js'
import { runActions } from './actions.js'
import { playVoice, unlockVoice } from './voice.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import './assistant.css'

/* ══ قاسمز AI ═══════════════════════════════════════════════════════════
   زرار صغير تحت في الركن: كرة ناعمة بتتنفّس وجنبها «اسأل قاسمز».
   بيفتح لوح محادثة نضيف: ترحيب واقتراحات، والرسايل بتنزل تحت بعض،
   وخانة كتابة تحت. بيفهم الكلام ويدير الموقع (يفتح، يشغّل، يدوّر).
   الصوت مقفول من الأول، وزرار السماعة بيشغّل صوت أحمد في الردود المسجّلة. */

const SOUND_KEY = 'qz-ai-sound'
const SUGGEST = [
  { id: 'video', label: 'شغّلي أحدث حلقة', hint: 'من الفيديوهات', Icon: Play },
  { id: 'verdict', label: 'إيه آخر حُكم؟', hint: 'من الفِردِكت', Icon: Clapperboard },
  { id: 'article', label: 'رشّحلي مقال أقراه', hint: 'من المقالات', Icon: BookOpen },
  { id: 'ideas', label: 'وريني قاع الأفكار', hint: 'دفتر المسودات', Icon: Lightbulb },
]

// المحادثة بتفضل طول الزيارة، حتى لو اللوح اتقفل واتفتح
const thread = []
let seq = 0

const soundOn = () => {
  try {
    return localStorage.getItem(SOUND_KEY) === '1'
  } catch {
    return false
  }
}

export function Orb({ size = 32, state = 'idle', className = '' }) {
  return (
    <span className={`qza-orb ${className}`} data-state={state} style={{ '--s': `${size}px` }} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  )
}

export default function QzAssistant() {
  const [open, setOpen] = useState(false)
  const launchRef = useRef(null)

  useEffect(() => {
    const onAsk = () => setOpen(true)
    addEventListener('qz:host', onAsk)
    return () => removeEventListener('qz:host', onAsk)
  }, [])

  return createPortal(
    <div className="qza" dir="rtl">
      <button
        ref={launchRef}
        type="button"
        className="qza-launch"
        data-open={open || undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={open ? 'اقفل قاسمز AI' : 'اسأل قاسمز AI'}
        onClick={() => {
          unlockVoice()
          setOpen((o) => !o)
        }}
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
  const [sound, setSound] = useState(soundOn)
  const [closing, setClosing] = useState(false)
  const panelRef = useRef(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const stopRef = useRef(null)
  const alive = useRef(true)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    alive.current = true
    inputRef.current?.focus({ preventScroll: true })
    return () => {
      alive.current = false
      stopRef.current?.()
    }
  }, [])

  const close = useCallback(
    (refocus) => {
      stopRef.current?.()
      if (still) return onClose(refocus)
      setClosing(true)
      setTimeout(() => onClose(refocus), 220)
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
      if (panelRef.current?.contains(t) || t.closest?.('.qza-launch, .qz-cinema, dialog[open]')) return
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

  // الرد بيتكتب كلمة كلمة؛ ولو الصوت شغّال والرد متسجّل، على توقيت صوت أحمد
  const reveal = (id, r) => {
    const n = r.text.split(/\s+/).length
    if (still) return patch(id, () => ({ shown: n }))
    let stopped = false
    let timer = 0
    const byClock = () => {
      let i = 0
      const tick = () => {
        if (stopped) return
        i += 1
        patch(id, () => ({ shown: i }))
        if (i < n) timer = setTimeout(tick, 38)
      }
      tick()
    }
    stopRef.current = () => {
      stopped = true
      clearTimeout(timer)
      patch(id, () => ({ shown: n }))
    }
    if (!(sound && r.voice)) return byClock()
    const times = r.voice.times || []
    const stopVoice = playVoice(r.voice.name, {
      onFrame: ({ t }) => {
        let said = 0
        while (said < times.length && times[said] <= t + 0.05) said++
        const k = times.length ? Math.round((said * n) / times.length) : 0
        patch(id, (m) => ({ shown: Math.max(m.shown, Math.min(n, k)) }))
      },
      onEnd: () => patch(id, () => ({ shown: n })),
      onError: () => byClock(),
    })
    const prev = stopRef.current
    stopRef.current = () => {
      stopVoice?.()
      prev()
    }
  }

  const send = async (raw, intent) => {
    const q = raw.trim()
    if (!q || busy) return
    stopRef.current?.()
    const base = [...msgs.map((m) => (m.role === 'ai' ? { ...m, shown: m.text.split(/\s+/).length } : m)), { id: ++seq, role: 'user', text: q }]
    commit(base)
    setText('')
    setBusy(true)
    const history = base.slice(-8).map((m) => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text }))
    history.pop()
    const local = intent ? localReply(intent) : null
    const r = local && (local.voice || !AI_ENDPOINT) ? local : await ask(q, history, { path: pathname })
    if (!alive.current) return
    let actions = r.actions ?? []
    if (local && r === local && local.link) actions = [{ type: 'navigate', to: local.link.to }]
    const done = actions.length ? runActions(actions, { navigate, cinema }) : []
    const id = ++seq
    commit([...base, { id, role: 'ai', text: r.text, shown: 0, done, link: r.offline ? r.link : null }])
    setBusy(false)
    reveal(id, r)
    // على الموبايل اللوح بيغطي الصفحة: بيقفل بعد ما يعمل اللي اتطلب
    if (done.length && matchMedia('(max-width: 640px)').matches) setTimeout(() => alive.current && close(false), 2400)
  }

  const fresh = () => {
    stopRef.current?.()
    commit([])
    setText('')
    inputRef.current?.focus()
  }

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    try {
      localStorage.setItem(SOUND_KEY, next ? '1' : '0')
    } catch {
      /* التصفح الخاص */
    }
    if (!next) stopRef.current?.()
  }

  const empty = msgs.length === 0

  return (
    <section ref={panelRef} className="qza-panel" data-closing={closing || undefined} role="dialog" aria-modal="false" aria-label="قاسمز AI">
      <header className="qza-top">
        <div className="qza-id">
          <Orb size={22} state={busy ? 'think' : 'idle'} />
          <b>قاسمز</b>
          <span>مساعد القناة</span>
        </div>
        <div className="qza-tools">
          {!empty && (
            <button type="button" onClick={fresh} aria-label="محادثة جديدة" title="محادثة جديدة">
              <SquarePen aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'اقفل صوت أحمد' : 'شغّل صوت أحمد في الردود'} title={sound ? 'الصوت شغّال' : 'الصوت مقفول'}>
            {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          </button>
          <button type="button" onClick={() => close(true)} aria-label="اقفل">
            <X aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="qza-body" ref={listRef}>
        {empty ? (
          <div className="qza-hello">
            <Orb size={76} state="idle" className="qza-hello-orb" />
            <h2>أقدر أساعدك في إيه؟</h2>
            <p>اسألني عن أي حلقة أو حُكم أو مقال، وأنا أفتحهولك أو أشغّلهولك هنا.</p>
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
                  <Orb size={24} />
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
                <Orb size={24} state="think" />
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
        <button type="submit" className="qza-send" disabled={busy || !text.trim()} aria-label="ابعت">
          <ArrowUp aria-hidden="true" />
        </button>
      </form>
      <p className="qza-foot">قاسمز AI ممكن يغلط، فاتأكد من المعلومات المهمة.</p>
    </section>
  )
}
