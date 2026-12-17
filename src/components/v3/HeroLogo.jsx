import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Marquee from '../motion3/Marquee.jsx'
import { LOGO_PIECES, LOGO_VIEWBOX } from '../brand/logoPieces.js'
import QassimzStage from '../../engine/QassimzStage.js'

gsap.registerPlugin(ScrollTrigger)

/* ══ الهيرو: اللوجو هو البطل ═════════════════════════════════════════════
   - القسم 200vh وجواه شاشة لازقة 100vh.
   - قطع «قاسمز» الست بتتحرك مع الماوس كل واحدة بعمقها (الأقرب بيتحرك أكتر).
   - مع السكرول: الشاشة كلها (صندوق WebGL) بتصغر لكارت في النص بزوايا
     مقطوعة زي قطعات اللوجو، وبرا الكارت الخلفية بتروح لرمادي مصبوغ بلون
     الثيم (uFilter)، والقطع بتتفرّق وتلف وبعدين ترجع تتجمع جوه الكارت.
   - شريطين كلام ماشيين عكس بعض، سرعتهم من سرعة السكرول.
   - أول ما شاشة البداية تفتح، القطع بتيجي من بعيد وتتجمع. */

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

  useEffect(() => {
    const section = sectionRef.current
    const pieces = [...logoRef.current.querySelectorAll('[data-piece]')]
    const ribbons = [...section.querySelectorAll('.qz3-ribbon')]
    const hint = section.querySelector('.qz3-hero2-hint')
    const stage = QassimzStage.get()
    // الكارت بيتحسب هنا بالأرقام ويتبعت للخلفية (مفيش عنصر DOM بيتغير مقاسه كل فريم)
    const card = { active: false, rect: { x: 0, y: 0, width: 0, height: 0 }, cut: 0, filter: 0 }
    stage.card = card
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const st = { p: 0, mx: 0, my: 0, tx: 0, ty: 0, intro: 1 }

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        st.p = self.progress
      },
    })
    const scrollNow = () => (stage.renderer ? stage.scrollY : window.scrollY)

    const onMove = (e) => {
      st.tx = (e.clientX / window.innerWidth) * 2 - 1
      st.ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    // بعد شاشة البداية: القطع بتيجي من بعيد وتتجمع لوجو
    const intro = gsap.to(st, { intro: 0, duration: reduce ? 0 : 1.3, ease: 'power4.out', paused: true })
    const onReveal = () => intro.play()
    if (document.documentElement.dataset.qzRevealed === 'true') intro.progress(1)
    else window.addEventListener('qz:revealed', onReveal, { once: true })

    const tick = (time, dtMs) => {
      const dt = Math.min(0.05, (dtMs || 16) / 1000)
      const vw = window.innerWidth
      const vh = window.innerHeight
      // مكان الشاشة اللازقة من غير قياس DOM: من حدود الـ ScrollTrigger والسكرول
      const top = trigger.start - scrollNow()
      const stageTop = top > 0 ? top : Math.min(0, trigger.end - scrollNow())
      card.active = stageTop > -vh && stageTop < vh
      if (!card.active) return // برا الشاشة: مفيش شغل
      const p = st.p
      const k = 1 - Math.pow(0.02, dt)
      st.mx += (st.tx - st.mx) * k
      st.my += (st.ty - st.my) * k

      // ١) التفرّق (0→0.45) ثم التجمّع (0.45→0.85)
      const out = easeInOut(clamp01(p / 0.45))
      const back = easeInOut(clamp01((p - 0.45) / 0.4))
      const spread = Math.max(out * (1 - back), st.intro)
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

      // ٢) الكارت: الشاشة كلها ← كارت في النص (أرقام بس، للخلفية)
      const c = easeInOut(clamp01(p / 0.85))
      const ch = Math.min(vh * 0.56, 440)
      const cw = Math.min(vw * 0.84, 620)
      const bw = vw + (cw - vw) * c
      const bh = vh + (ch - vh) * c
      card.rect.x = (vw - bw) / 2
      card.rect.y = stageTop + (vh - bh) / 2
      card.rect.width = bw
      card.rect.height = bh
      card.cut = 34 * c
      card.filter = clamp01((p - 0.1) / 0.6)

      // ٣) الشرايط والتلميح: opacity مباشرة (مش متغيّر CSS بيتورّث)
      const ro = String(clamp01(p * 1.6 - 0.25))
      ribbons.forEach((el) => (el.style.opacity = ro))
      if (hint) hint.style.opacity = String(clamp01(0.8 - p * 3))
    }
    gsap.ticker.add(tick)

    return () => {
      intro.kill()
      window.removeEventListener('qz:revealed', onReveal)
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onMove)
      if (stage.card === card) stage.card = null
      trigger.kill()
    }
  }, [])

  return (
    <section ref={sectionRef} className="qz3-hero2" data-section-theme="dark" data-gl-bg="home">
      <div className="qz3-hero2-sticky">
        <Marquee text={RIBBON_A} className="qz3-ribbon qz3-ribbon-a" />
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
        <Marquee text={RIBBON_B} reverse className="qz3-ribbon qz3-ribbon-b" />
        <p className="qz3-hero2-hint" aria-hidden="true">
          انزل
        </p>
      </div>
    </section>
  )
}
