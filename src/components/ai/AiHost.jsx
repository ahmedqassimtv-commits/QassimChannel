import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpLeft, Check, Send, Volume2, VolumeX, X } from 'lucide-react'
import CartoonHost from './CartoonHost.jsx'
import { speak } from './speech.js'
import { speakSynced } from '../../engine/VoiceSync.js'
import { playVoice } from './voice.js'
import { AI_ENDPOINT, ask, GREETING, localReply, SUGGESTIONS } from './brain.js'
import { runActions } from './actions.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { SPRING } from '../motion/Motion.jsx'
import { playGlassTap } from '../../utils/glassSound.js'

/* ══ قاسم الافتراضي — AiHost ══════════════════════════════════════════
   لوح المحادثة (بيفتح فوق الزرار العائم تحت في الركن، FloatingHost):
   - ذكاء اصطناعي حقيقي (Workers AI، worker/index.js): بيفهم أي كلام ويرد بالمصري،
     وبيدير الصفحة بنفسه: يفتح صفحة، يشغّل فيديو، يفتح مراجعة أو مقال، يدوّر،
     يطلع أو ينزل (actions.js). اللي اتعمل بيظهر شرايح ✓ تحت الرد.
   - يتكيّف شكله ومادته وألوانه مع القسم الحالي (الحكايات / المقالات /
     قاع الأفكار / الفِردِكت / عن أحمد / الزجاج السائل).
   - قاسم الكرتوني (صورة نصفية بالكتفين): بيتكلم بصوت أحمد المسجّل والبُق ماشي مع الصوت
     نفسه، والكلام بيظهر على الشاشة مع كل كلمة. الردود اللي مالهاش تسجيل
     بتظهر كتابة والبُق بيتحرك مع كل كلمة. */

const MUTE_KEY = 'qz-host-muted'

// المحادثة بتفضل محفوظة طول الزيارة، حتى لو اللوح اتقفل واتفتح تاني
const sessionHistory = []

export default function AiHost({
  anchor,
  floating = false,
  navTheme = 'glass',
  navTone = 'dark',
  onClose,
  panelRef,
  tts = false, // الموقع الجديد: قاسم بيتكلم بصوت المتصفح والبُق مع كل كلمة
  go = null, // التنقل (الموقع الجديد بيحوّل المسارات لصفحاته)
}) {
  const reduce = useReducedMotion()
  const routerNavigate = useNavigate()
  const navigate = go ?? routerNavigate
  const { pathname } = useLocation()
  const cinema = useCinema()
  const [done, setDone] = useState([])
  const stageRef = useRef(null)
  const headRef = useRef(null)
  const stopRef = useRef(null)
  const inputRef = useRef(null)
  const historyRef = useRef(sessionHistory)
  const mountedRef = useRef(true)
  const [reply, setReply] = useState(GREETING)
  const [shown, setShown] = useState(0)
  const [busy, setBusy] = useState(false)
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // تتبّع هادئ للمؤشر متزامن مع حركة النموذج
  useEffect(() => {
    if (reduce) return undefined
    const onMove = (e) => {
      const stage = stageRef.current
      if (!stage) return
      const r = stage.getBoundingClientRect()
      headRef.current?.setLook(
        (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2),
        (e.clientY - (r.top + r.height * 0.4)) / (window.innerHeight / 2),
      )
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce])

  const say = useCallback(
    (r) => {
      stopRef.current?.()
      setReply(r)
      const words = r.text.split(/\s+/)
      setShown(reduce ? words.length : 0)
      const textOnly = () =>
        (tts ? speakSynced : speak)(r.text, {
          muted,
          onViseme: (v) => headRef.current?.setVoice(v),
          onStart: () => headRef.current?.setSpeaking(true),
          onWord: (i) => {
            headRef.current?.pulse()
            setShown((s) => Math.max(s, i + 1))
          },
          onEnd: () => {
            headRef.current?.setSpeaking(false)
            setShown(words.length)
          },
        })

      if (!r.voice || muted || tts) {
        stopRef.current = textOnly()
        return
      }

      // بصوت أحمد: البُق من الصوت نفسه، والكلمات بتظهر على توقيت التسجيل
      let stopCurrent = null
      const times = r.voice.times || []
      stopCurrent = playVoice(r.voice.name, {
        onStart: () => headRef.current?.setSpeaking(true),
        onFrame: ({ level, round, wide, t }) => {
          headRef.current?.setVoice({ level, round, wide })
          let said = 0
          while (said < times.length && times[said] <= t + 0.05) said++
          const n = times.length ? Math.round((said * words.length) / times.length) : 0
          setShown((s) => Math.max(s, Math.min(words.length, n)))
        },
        onEnd: () => {
          headRef.current?.setSpeaking(false)
          setShown(words.length)
        },
        // المتصفح منع الصوت أو الملف مااتحمّلش: نكمّل كتابة
        onError: () => {
          stopCurrent = textOnly()
        },
      })
      stopRef.current = () => stopCurrent?.()
    },
    [muted, reduce, tts],
  )

  // تلويحة الترحيب أول ما يفتح اللوح
  useEffect(() => {
    const t0 = window.setTimeout(() => headRef.current?.setMood('excited'), 240)
    const t = window.setTimeout(() => {
      headRef.current?.setMood('idle')
      say(GREETING)
    }, 1450)
    return () => {
      window.clearTimeout(t0)
      window.clearTimeout(t)
      stopRef.current?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      // Esc بيقفل المشغّل أو البحث الأول لو مفتوحين، مش اللوح
      if (e.key !== 'Escape' || document.querySelector('.qz-cinema, .qz-glass-search-pop')) return
      onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const run = async (text, intentId) => {
    if (busy) return
    playGlassTap()
    setBusy(true)
    setDone([])
    stopRef.current?.()
    headRef.current?.setSpeaking(false)
    headRef.current?.setMood('thinking')
    // الشرايح اللي ليها تسجيل بصوت أحمد بتتقال بصوته وبتفتح القسم بتاعها،
    // والباقي (وأي كلام مكتوب) بيروح للذكاء الاصطناعي
    const local = intentId ? localReply(intentId) : null
    const r = local && (local.voice || !AI_ENDPOINT) ? local : await ask(text, historyRef.current, { path: pathname })
    if (!mountedRef.current) return
    historyRef.current.push({ role: 'user', content: text }, { role: 'assistant', content: r.text })
    historyRef.current.splice(0, Math.max(0, historyRef.current.length - 12))
    setBusy(false)
    headRef.current?.setMood('idle')
    say(r)
    let actions = r.actions ?? []
    if (local && r === local && local.link) actions = [{ type: 'navigate', to: local.link.to }]
    if (actions.length) {
      const list = runActions(actions, { navigate, cinema })
      setDone(list)
      // على الموبايل اللوح بيغطي الصفحة: بيقفل لوحده بعد ما يعمل اللي اتطلب
      if (list.length && window.matchMedia?.('(max-width: 640px)').matches) {
        window.setTimeout(() => onClose(), 2200)
      }
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const text = inputRef.current?.value.trim()
    if (!text) return
    inputRef.current.value = ''
    run(text)
  }

  const toggleMute = () => {
    playGlassTap()
    const next = !muted
    setMuted(next)
    try {
      localStorage.setItem(MUTE_KEY, next ? '1' : '0')
    } catch {
      /* وضع التصفح الخاص */
    }
    if (next) {
      stopRef.current?.()
      headRef.current?.setSpeaking(false)
      setShown(reply.text.split(/\s+/).length)
    }
  }

  const words = reply.text.split(/\s+/)
  const panelStyle = !floating && anchor
    ? {
        top: anchor.top,
        left: anchor.left,
        transformOrigin: `${anchor.originX}px 0px`,
      }
    : undefined

  return (
    <motion.div
      ref={panelRef}
      className="qz-host"
      role="dialog"
      aria-label="قاسم الافتراضي"
      data-nav-theme={navTheme}
      data-nav-tone={navTone}
      data-float={floating ? 'true' : undefined}
      style={panelStyle}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: floating ? 14 : -10, filter: 'blur(8px)' }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: floating ? 10 : -8, filter: 'blur(6px)' }}
      transition={SPRING}
      dir="rtl"
      data-qz-silent
    >
      <div className="qz-host-top">
        <span className="qz-host-badge">
          <i aria-hidden="true" /> قاسم الافتراضي · شغّال
        </span>
        <div className="qz-host-tools">
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'تشغيل صوت قاسم الافتراضي' : 'كتم صوت قاسم الافتراضي'}
          >
            {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
          </button>
          <button type="button" onClick={onClose} aria-label="إغلاق قاسم الافتراضي">
            <X aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="qz-host-stage" ref={stageRef}>
        <CartoonHost ref={headRef} reduceMotion={reduce} />
      </div>

      <p className="qz-host-sub" aria-live="polite">
        <span className="sr-only">{reply.text}</span>
        <span aria-hidden="true">
          {words.map((w, i) => (
            <span
              key={`${reply.text.length}-${i}`}
              className="qz-host-w"
              data-on={i < shown ? 'true' : undefined}
            >
              {w}{' '}
            </span>
          ))}
        </span>
      </p>

      {done.length > 0 && (
        <ul className="qz-host-done" aria-label="اللي قاسم عمله">
          {done.map((d) => (
            <li key={d}>
              <Check aria-hidden="true" />
              {d}
            </li>
          ))}
        </ul>
      )}

      {reply.link && reply.offline && (
        <button
          type="button"
          className="qz-host-link"
          onClick={() => {
            playGlassTap()
            navigate(reply.link.to)
            onClose()
          }}
        >
          <span>{reply.link.label}</span>
          <ArrowUpLeft aria-hidden="true" />
        </button>
      )}

      <div className="qz-host-chips">
        {SUGGESTIONS.map((s) => (
          <button key={s.id} type="button" disabled={busy} onClick={() => run(s.label, s.id)}>
            {s.label}
          </button>
        ))}
      </div>

      <form className="qz-host-form" onSubmit={onSubmit}>
        <label htmlFor="qz-host-input" className="sr-only">
          اسأل قاسم
        </label>
        <input
          id="qz-host-input"
          ref={inputRef}
          type="text"
          placeholder="قولّي عايز إيه: افتح، شغّل، دوّر…"
          autoComplete="off"
        />
        <button type="submit" aria-label="إرسال" disabled={busy}>
          <Send aria-hidden="true" />
        </button>
      </form>
    </motion.div>
  )
}
