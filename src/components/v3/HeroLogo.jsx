import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollState } from '../../engine/SmoothScroll.js'
import { LOGO_PIECES, LOGO_VIEWBOX } from '../brand/logoPieces.js'
import Signature, { SIGNATURE_SPANS } from './Signature.jsx'

gsap.registerPlugin(ScrollTrigger)

/* ══ الهيرو: اللوجو هو البطل ═════════════════════════════════════════════
   - القسم 200vh وجواه شاشة لازقة 100vh.
   - قطع «قاسمز» الست بتتحرك مع الماوس كل واحدة بعمقها (الأقرب بيتحرك أكتر).
   - مع السكرول: القطع بتتفرّق وتلف، وبعدين بترجع تتجمع أصغر جوه كارت
     بزوايا مقطوعة (نفس قطعات اللوجو)، وتوقيع «أحمد» بيترسم تحتها.
   - شريطين كلام ماشيين عكس بعض، سرعتهم من سرعة السكرول. */

const RIBBON_A = 'أحمد قاسم · صانع محتوى · حكايات بالصورة · '
const RIBBON_B = 'قاسمز · أفلام · مسلسلات · فيديوهات · مقالات · '

// اتجاه تفرّق كل قطعة (بوحدات اللوجو) ولفّتها
const SCATTER = {
  kasra: [-60, 260, -24],
  body: [-120, 40, -6],
  'zay-dot': [-260, -180, 38],
  'qaf-dots': [120, -260, -30],
  qaf: [180, 60, 9],
  fatha: [260, -300, 44],
}

const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

export default function HeroLogo() {
  const sectionRef = useRef(null)
  const logoRef = useRef(null)
  const cardRef = useRef(null)
  const ribARef = useRef(null)
  const ribBRef = useRef(null)
  const sigRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    const pieces = [...logoRef.current.querySelectorAll('[data-piece]')]
    const paths = [...sigRef.current.querySelectorAll('path')]
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const st = { p: 0, sig: 0, ribA: 0, ribB: 0, mx: 0, my: 0, tx: 0, ty: 0 }

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        st.p = self.progress
      },
    })

    const onMove = (e) => {
      st.tx = (e.clientX / window.innerWidth) * 2 - 1
      st.ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const tick = (time, dtMs) => {
      const dt = Math.min(0.05, (dtMs || 16) / 1000)
      const p = st.p
      const k = 1 - Math.pow(0.02, dt)
      st.mx += (st.tx - st.mx) * k
      st.my += (st.ty - st.my) * k

      // ١) التفرّق (0→0.45) ثم التجمّع (0.45→0.85)
      const out = easeInOut(clamp01(p / 0.45))
      const back = easeInOut(clamp01((p - 0.45) / 0.4))
      const spread = out * (1 - back)
      const scale = 1 - 0.52 * back
      pieces.forEach((el) => {
        const id = el.dataset.piece
        const depth = Number(el.dataset.depth)
        const [sx, sy, sr] = SCATTER[id]
        const mx = reduce ? 0 : st.mx * depth * 14
        const my = reduce ? 0 : st.my * depth * 10
        const x = sx * spread + mx
        const y = sy * spread + my
        const r = sr * spread + (reduce ? 0 : st.mx * depth * 1.2)
        el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)} ${el.dataset.cx} ${el.dataset.cy})`)
      })
      logoRef.current.style.transform = `translate3d(0, ${(-6 * back).toFixed(2)}vh, 0) scale(${scale.toFixed(4)})`

      // ٢) الكارت بيظهر حوالين اللوجو وهو بيتجمع
      const c = easeInOut(clamp01((p - 0.5) / 0.35))
      cardRef.current.style.opacity = c.toFixed(3)
      cardRef.current.style.transform = `scale(${(0.86 + 0.14 * c).toFixed(4)})`
      section.style.setProperty('--qz-hero-p', p.toFixed(4))

      // ٣) الشرايط
      const v = reduce ? 0 : scrollState.velocity
      const speed = 2.2 + Math.min(14, Math.abs(v) * 0.9)
      const dir = scrollState.direction
      // الشريط اتجاهه يمين لشمال، فالإزاحة الموجبة بتكشفه؛ النص بيتكرر كل 12.5%
      const wrap = (v) => ((v % 50) + 50) % 50
      st.ribA = wrap(st.ribA + speed * dt * dir * 0.35)
      st.ribB = wrap(st.ribB - speed * dt * dir * 0.35)
      ribARef.current.style.transform = `translate3d(${(st.ribA + 10).toFixed(3)}%,0,0)`
      ribBRef.current.style.transform = `translate3d(${(st.ribB + 10).toFixed(3)}%,0,0)`

      // ٤) التوقيع (lerp 0.14)
      const target = clamp01((p - 0.62) / 0.3)
      st.sig += (target - st.sig) * (reduce ? 1 : 0.14)
      paths.forEach((el, i) => {
        const [a, b] = SIGNATURE_SPANS[i]
        el.style.strokeDashoffset = (1 - clamp01((st.sig - a) / (b - a))).toFixed(4)
      })
    }
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onMove)
      trigger.kill()
    }
  }, [])

  // ٨ نسخ كل واحدة لوحدها (نص واحد طويل جدًا بيتقطّع في الرسم)
  const ribbon = (text) =>
    Array.from({ length: 8 }, (_, i) => (
      <span key={i} className="qz3-ribbon-item">
        {text}
      </span>
    ))

  return (
    <section ref={sectionRef} className="qz3-hero2" data-section-theme="dark" data-gl-bg="home">
      <div className="qz3-hero2-sticky">
        <div className="qz3-ribbon qz3-ribbon-a" aria-hidden="true">
          <div ref={ribARef} className="qz3-ribbon-track">{ribbon(RIBBON_A)}</div>
        </div>
        <div ref={cardRef} className="qz3-hero2-card qz-cut" aria-hidden="true" />
        <h1 className="qz3-hero2-title">
          <svg
            ref={logoRef}
            className="qz3-hero2-logo"
            viewBox={`-60 -60 ${LOGO_VIEWBOX.w + 120} ${LOGO_VIEWBOX.h + 120}`}
            role="img"
            aria-label="قاسمز"
          >
            {LOGO_PIECES.map((pc) => (
              <path
                key={pc.id}
                data-piece={pc.id}
                data-depth={pc.depth}
                data-cx={pc.cx}
                data-cy={pc.cy}
                d={pc.d}
                fillRule="evenodd"
                fill="currentColor"
              />
            ))}
          </svg>
        </h1>
        <div className="qz3-ribbon qz3-ribbon-b" aria-hidden="true">
          <div ref={ribBRef} className="qz3-ribbon-track">{ribbon(RIBBON_B)}</div>
        </div>
        <Signature ref={sigRef} className="qz3-signature" />
        <p className="qz3-hero2-hint" aria-hidden="true">
          انزل
        </p>
      </div>
    </section>
  )
}
