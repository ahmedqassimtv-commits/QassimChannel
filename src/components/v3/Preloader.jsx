import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { LOGO_PIECES, LOGO_VIEWBOX } from '../brand/logoPieces.js'
import { getLenis } from '../../engine/SmoothScroll.js'

/* ══ شاشة البداية ═════════════════════════════════════════════════════════
   - ستارة بلون الثيم (--qz-accent) من أول فريم، من غير أي وميض أبيض.
   - قطع اللوجو بتدخل واحدة ورا التانية: الجسم بيتفرد من اليمين، وبعدين
     القاف، وبعدين النقط والكسرة والفتحة بيقعوا في أماكنهم.
   - لما التحميل يخلص (أو تدوس الزرار): فتحة دايرية من النص بتكبر لحد
     ما تكشف الموقع (0→105%، power4.inOut، 0.85 ثانية)، واللوجو بيكبر ويختفي.
   - بعد الفتح بيبعت حدث qz:revealed (الهيرو بيجمّع اللوجو بتاعه). */

// ترتيب الدخول ومن فين جاية كل قطعة
const ENTER = {
  body: { x: 80, y: 0, r: 0, at: 0, clip: true },
  qaf: { x: 0, y: -70, r: -8, at: 0.22 },
  'qaf-dots': { x: 0, y: -160, r: 20, at: 0.38 },
  fatha: { x: 40, y: -200, r: 30, at: 0.46 },
  'zay-dot': { x: -30, y: -180, r: -25, at: 0.54 },
  kasra: { x: 0, y: 120, r: -12, at: 0.62 },
}

export default function Preloader({ ready = true, minTime = 1.6 }) {
  const rootRef = useRef(null)
  const logoRef = useRef(null)
  const btnRef = useRef(null)
  const [gone, setGone] = useState(false)
  const openRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const pieces = Object.fromEntries([...logoRef.current.querySelectorAll('[data-piece]')].map((el) => [el.dataset.piece, el]))
    getLenis()?.stop()
    document.documentElement.classList.add('qz-preloading')

    const enter = gsap.timeline()
    if (!reduce) {
      for (const [id, e] of Object.entries(ENTER)) {
        const el = pieces[id]
        const from = { x: e.x, y: e.y, rotation: e.r, opacity: 0, svgOrigin: `${el.dataset.cx} ${el.dataset.cy}` }
        if (e.clip) from.clipPath = 'inset(0 0 0 100%)'
        enter.fromTo(
          el,
          from,
          { x: 0, y: 0, rotation: 0, opacity: 1, clipPath: 'inset(0 0 0 0%)', duration: e.clip ? 0.9 : 0.7, ease: e.clip ? 'power4.inOut' : 'back.out(1.6)' },
          e.at,
        )
      }
      enter.fromTo(btnRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.75)
    }

    let opened = false
    const open = () => {
      if (opened) return
      opened = true
      enter.progress(1)
      const m = { r: 0 }
      const setMask = () => {
        const v = `radial-gradient(circle at 50% 50%, transparent ${m.r}%, #000 ${m.r + 0.6}%)`
        root.style.maskImage = v
        root.style.webkitMaskImage = v
      }
      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.classList.remove('qz-preloading')
          document.documentElement.dataset.qzRevealed = 'true'
          getLenis()?.start()
          setGone(true)
        },
      })
      tl.to(m, { r: 105, duration: reduce ? 0.01 : 0.85, ease: 'power4.inOut', onUpdate: setMask }, 0)
        .to(logoRef.current, { scale: 1.6, opacity: 0, duration: reduce ? 0.01 : 0.7, ease: 'power3.in' }, 0)
        .to(btnRef.current, { opacity: 0, duration: 0.25 }, 0)
        .call(() => window.dispatchEvent(new Event('qz:revealed')), null, reduce ? 0 : 0.3)
    }
    openRef.current = open
    const t0 = performance.now()
    const wait = Promise.all([document.fonts?.ready ?? Promise.resolve()])
    let timer = 0
    wait.then(() => {
      const left = Math.max(0, minTime * 1000 - (performance.now() - t0))
      timer = window.setTimeout(() => {
        if (ready) open()
      }, reduce ? 0 : left)
    })
    return () => {
      window.clearTimeout(timer)
      enter.kill()
      document.documentElement.classList.remove('qz-preloading')
      getLenis()?.start()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (gone) return null
  return (
    <div ref={rootRef} className="qz-preloader" role="status" aria-label="بيحمّل قاسمز">
      <svg
        ref={logoRef}
        className="qz-preloader-logo"
        viewBox={`-60 -60 ${LOGO_VIEWBOX.w + 120} ${LOGO_VIEWBOX.h + 120}`}
        aria-hidden="true"
      >
        {LOGO_PIECES.map((pc) => (
          <path key={pc.id} data-piece={pc.id} data-cx={pc.cx} data-cy={pc.cy} d={pc.d} fillRule="evenodd" fill="currentColor" />
        ))}
      </svg>
      <button ref={btnRef} type="button" className="qz-preloader-btn qz-cut" onClick={() => openRef.current?.()}>
        أحمد قاسم
      </button>
    </div>
  )
}
