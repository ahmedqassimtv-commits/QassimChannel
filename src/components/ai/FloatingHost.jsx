import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { assetUrl } from '../../utils/assets.js'
import { playGlassDropdown } from '../../utils/glassSound.js'
import { SPRING } from '../motion/Motion.jsx'
import { playVoice, preloadVoice, unlockVoice } from './voice.js'

const AiHost = lazy(() => import('./AiHost.jsx'))

/* ══ قاسم الافتراضي: زرار عائم تحت في الركن ════════════════════════════
   - دايرة فيها وش قاسم الكرتوني، ونقطة خضرا نابضة إنه شغّال.
   - الماوس فوقه (أو أول زيارة): كبسولة جنبه «محتاج مساعدة؟».
     أول زيارة بس: «أهلاً! دوس عليّا نتكلم» بصوت أحمد، لو الزائر اتعامل مع
     الصفحة قبلها (مفيش صوت بيطلع لوحده أول ما الموقع يفتح).
   - الضغط بيفتح لوح المحادثة فوق الزرار، وبيفضل مفتوح وانت بتتنقل، عشان
     قاسم بيدير الصفحة (يفتح، يشغّل، يدوّر) وانت شايف. */

const HELLO_KEY = 'qz-host-greeted-v2'
const MUTE_KEY = 'qz-host-muted'

function mayTalk() {
  try {
    if (localStorage.getItem(MUTE_KEY) === '1') return false
  } catch {
    /* ignore */
  }
  return Boolean(navigator.userActivation?.hasBeenActive)
}

export default function FloatingHost() {
  const reduce = useReducedMotion()
  const btnRef = useRef(null)
  const panelRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(false)
  const [hello, setHello] = useState(false)
  const [talking, setTalking] = useState(false)

  // ترحيب مرة واحدة في الجلسة
  useEffect(() => {
    if (reduce) return undefined
    try {
      if (sessionStorage.getItem(HELLO_KEY)) return undefined
    } catch {
      /* ignore */
    }
    let stopVoice = null
    const show = window.setTimeout(() => {
      setHello(true)
      if (mayTalk()) {
        stopVoice = playVoice('qassim-01-bubble', {
          onStart: () => setTalking(true),
          onEnd: () => setTalking(false),
          onError: () => setTalking(false),
        })
      }
    }, 2600)
    const hide = window.setTimeout(() => {
      setHello(false)
      try {
        sessionStorage.setItem(HELLO_KEY, '1')
      } catch {
        /* ignore */
      }
    }, 7600)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
      stopVoice?.()
    }
  }, [reduce])

  // أي زرار في الصفحة يقدر يفتح قاسم (حدث qz:host)
  useEffect(() => {
    const onAsk = () => setOpen(true)
    window.addEventListener('qz:host', onAsk)
    return () => window.removeEventListener('qz:host', onAsk)
  }, [])

  // دوسة برا اللوح والزرار بتقفله
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      const t = e.target
      // المشغّل والبحث وقوايم النافبار جزء من اللي قاسم بيعمله: مش بيقفلوا اللوح
      if (t.closest?.('.qz-glass-search-pop, [data-glass-popup], .qz-cinema, [role="dialog"]:not(.qz-host)')) return
      if (!btnRef.current?.contains(t) && !panelRef.current?.contains(t)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const toggle = () => {
    // الضغطة دي بتفتح الصوت على الموبايل وسفاري، والترحيب بيتحمّل بدري
    unlockVoice()
    preloadVoice('qassim-02-welcome')
    setHello(false)
    try {
      sessionStorage.setItem(HELLO_KEY, '1')
    } catch {
      /* ignore */
    }
    setOpen((prev) => {
      playGlassDropdown(!prev)
      return !prev
    })
  }

  const hint = !open && (hello || hover)

  return createPortal(
    <>
      <div className="qz-fhost" dir="rtl">
        <AnimatePresence>
          {hint && (
            <motion.span
              key={hello ? 'hello' : 'hint'}
              className="qz-fhost-hint"
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 10, scale: 0.94, filter: 'blur(4px)' }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: 6, scale: 0.96, filter: 'blur(3px)' }}
              transition={SPRING}
              aria-hidden="true"
            >
              <i className="qz-fhost-live" />
              {hello ? 'أهلاً! دوس عليّا نتكلم' : 'محتاج مساعدة؟ قولّي وأنا أوديك'}
            </motion.span>
          )}
        </AnimatePresence>

        <button
          ref={btnRef}
          type="button"
          className="qz-fhost-btn"
          data-open={open ? 'true' : undefined}
          data-talking={talking ? 'true' : undefined}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={open ? 'إغلاق قاسم الافتراضي' : 'محتاج مساعدة؟ كلّم قاسم الافتراضي (AI)'}
          onClick={toggle}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHover(true)}
          onBlur={() => setHover(false)}
        >
          <span className="qz-fhost-ring" aria-hidden="true" />
          <img src={assetUrl('/avatar/cartoon/bubble.webp')} alt="" data-no-tint="true" draggable="false" />
          <img
            src={assetUrl('/avatar/cartoon/bubble-grin.webp')}
            alt=""
            data-no-tint="true"
            draggable="false"
            className="qz-fhost-grin"
          />
          <span className="qz-fhost-dot" aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <Suspense key="qz-ai-host" fallback={null}>
            <AiHost floating panelRef={panelRef} onClose={() => setOpen(false)} />
          </Suspense>
        )}
      </AnimatePresence>
    </>,
    document.body,
  )
}
