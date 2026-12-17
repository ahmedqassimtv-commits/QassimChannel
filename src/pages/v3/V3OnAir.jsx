import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { videos } from '../../data/videos.js'
import { YOUTUBE_CONFIG } from '../../data/youtubeConfig.js'
import { fmtDate } from '../../components/qz/Kit.jsx'
import { useCinema } from '../../components/qz/CinemaPlayer.jsx'
import { LOGO_PIECES, LOGO_VIEWBOX } from '../../components/brand/logoPieces.js'
import WipeText from '../../components/motion3/WipeText.jsx'
import SlotText from '../../components/motion3/SlotText.jsx'
import Marquee from '../../components/motion3/Marquee.jsx'
import { CutButton } from '../../components/v3/Bits.jsx'
import { revealCuts } from '../../engine/Reveal.js'

gsap.registerPlugin(ScrollTrigger)

/* ══ أون إير (الجديدة) ════════════════════════════════════════════════════
   نفس الكلام والحلقات، من غير صور: البطل هو اللوجو نفسه كبكرة فيلم.
   مسرح متثبّت (300vh) والسكرول بيحرّكه على ٣ مشاهد:
   ١) «أون إير» ضخمة + الجملة.
   ٢) قطع اللوجو بتلف حوالين مركز زي بكرة بتدور، و«مش مجرد بكرة فيلم.»
   ٣) القطع بتتجمع لوجو تاني، و«مدعوم بالحكايات*» وإطار بلون الثيم بينوّر.
   بعدها: «على الهوا دلوقتي.» قايمة الحلقات بخطوط متقطعة، أي واحدة بتشتغل. */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const band = (p, a, b, c, d) => clamp01((p - a) / (b - a)) * (1 - clamp01((p - c) / (d - c)))

function Stage() {
  const ref = useRef(null)
  const reelRef = useRef(null)
  const glowRef = useRef(null)
  useEffect(() => {
    const root = ref.current
    const pieces = [...reelRef.current.querySelectorAll('[data-piece]')]
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const scenes = [...root.querySelectorAll('[data-scene]')]
    const st = { p: 0, mx: 0, tx: 0 }
    const trig = ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => (st.p = self.progress),
    })
    const onMove = (e) => (st.tx = (e.clientX / window.innerWidth) * 2 - 1)
    window.addEventListener('pointermove', onMove, { passive: true })
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(root)
    const tick = (t, dtMs) => {
      if (!visible) return
      const dt = Math.min(0.05, (dtMs || 16) / 1000)
      st.mx += (st.tx - st.mx) * (1 - Math.pow(0.02, dt))
      const p = reduce ? 0 : st.p
      // المشاهد
      const o = [band(p, -1, 0, 0.22, 0.32), band(p, 0.28, 0.38, 0.6, 0.68), band(p, 0.64, 0.74, 2, 3)]
      scenes.forEach((el, i) => {
        el.style.opacity = o[i].toFixed(3)
        el.style.transform = `translate3d(0, ${((1 - o[i]) * 30).toFixed(1)}px, 0)`
        el.style.visibility = o[i] > 0.01 ? 'visible' : 'hidden'
      })
      // البكرة: القطع بتطلع لمدار وتلف، وبعدين ترجع لوجو
      const orbit = clamp01((p - 0.2) / 0.15) * (1 - clamp01((p - 0.6) / 0.14))
      const spin = p * 540 + st.mx * 20
      pieces.forEach((el, i) => {
        const a = (i / pieces.length) * Math.PI * 2 + (spin * Math.PI) / 180
        const R = 300 * orbit
        const x = (Math.cos(a) * R - (Number(el.dataset.cx) - LOGO_VIEWBOX.w / 2)) * orbit
        const y = (Math.sin(a) * R - (Number(el.dataset.cy) - LOGO_VIEWBOX.h / 2)) * orbit
        el.setAttribute(
          'transform',
          `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(spin * orbit).toFixed(1)} ${el.dataset.cx} ${el.dataset.cy})`,
        )
      })
      // مكان البكرة: مستخبية في المشهد الأول، على الشمال في التاني، وفوق الكلام في التالت
      const show = clamp01((p - 0.16) / 0.1)
      const third = clamp01((p - 0.62) / 0.12)
      const wide = window.innerWidth > 900
      const x = (wide ? -22 : 0) * (1 - third)
      const y = (wide ? 0 : -16) * (1 - third) - 20 * third
      const s = (0.5 + 0.2 * orbit) * (1 - 0.25 * third)
      reelRef.current.style.opacity = (show * 0.9).toFixed(3)
      reelRef.current.style.transform = `translate(${x.toFixed(2)}vw, ${y.toFixed(2)}vh) scale(${s.toFixed(3)}) rotate(${(st.mx * 4).toFixed(2)}deg)`
      glowRef.current.style.opacity = clamp01((p - 0.85) / 0.1).toFixed(3)
    }
    gsap.ticker.add(tick)
    return () => {
      io.disconnect()
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onMove)
      trig.kill()
    }
  }, [])

  return (
    <section ref={ref} className="qz3-oz" data-gl-bg="series" data-section-theme="dark" aria-label="أون إير">
      <div className="qz3-oz-stage">
        <span ref={glowRef} className="qz3-oz-glow" aria-hidden="true" />
        <svg ref={reelRef} className="qz3-oz-reel" viewBox={`0 0 ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`} aria-hidden="true">
          {LOGO_PIECES.map((pc) => (
            <path key={pc.id} data-piece={pc.id} data-cx={pc.cx} data-cy={pc.cy} d={pc.d} fillRule="evenodd" fill="currentColor" />
          ))}
        </svg>

        <div className="qz3-oz-scene" data-scene>
          <p className="qz3-eyebrow">اتصوّر للشاشة، اتعمل للحكاية.</p>
          <h1 className="qz3-oz-word">أون إير</h1>
          <p className="qz3-page-lead">مساحة بتلمّ منشورات قاسم اليومية ومقتطفاته وآخر الحلقات — بتتحدّث كل ما حاجة جديدة تطلع على الهوا.</p>
          <p className="qz3-oz-side">
            من إنتاج قاسمز، حكايات حقيقية بصوت مختلف.
            <small>أكتر بكرة فيلم مالهاش لازمة في العالم.</small>
          </p>
        </div>

        <div className="qz3-oz-scene" data-scene>
          <h2 className="qz3-title">مش مجرد بكرة فيلم.</h2>
          <p className="qz3-page-lead">
            أون إير مش مجرد بكرة. دي نتيجة سنين من الحكايات والتصوير والمونتاج<sup>*</sup>.
          </p>
        </div>

        <div className="qz3-oz-scene qz3-oz-scene-3" data-scene>
          <h2 className="qz3-title">
            مدعوم بالحكايات<sup>*</sup>
          </h2>
          <span className="qz3-oz-ember qz-cut">قاسمز-١</span>
          <p className="qz3-page-lead">الحكاية بتكمّل الفراغات. قلنا دقيقة، طلعت حلقة. وطلعت حلوة.</p>
          <p className="qz3-oz-legal">* مونتاج يدوي · أون إير · موديل ١</p>
        </div>
      </div>
    </section>
  )
}

function Episodes() {
  const cinema = useCinema()
  return (
    <section className="qz3-wrap qz3-eps" data-gl-bg="videos" data-section-theme="dark">
      <WipeText as="h2" className="qz3-title">
        على الهوا دلوقتي.
      </WipeText>
      <p className="qz3-page-lead">كل حلقة ولقطة نزلت على القناة، بالترتيب — دوس على أي واحدة وتشتغل هنا.</p>
      <ol className="qz3-eps-list">
        {videos.map((v, i) => (
          <li key={v.youtubeId} data-reveal>
            <button type="button" onClick={() => cinema.open(v)}>
              <span className="qz3-eps-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="qz3-eps-title">
                <SlotText>{v.title}</SlotText>
              </span>
              <span className="qz3-eps-cat">{v.category}</span>
              <span className="qz3-eps-date">{fmtDate(v.date)}</span>
              <span className="qz3-eps-play qz-cut" aria-hidden="true">
                ▶
              </span>
            </button>
          </li>
        ))}
      </ol>
      <CutButton to={YOUTUBE_CONFIG.channelUrl}>اشترك في القناة</CutButton>
    </section>
  )
}

export default function V3OnAir() {
  const rootRef = useRef(null)
  useEffect(() => revealCuts(rootRef.current), [])
  return (
    <div ref={rootRef} className="qz3-onair">
      <Stage />
      <Marquee text="أون إير · على الهوا · قاسمز-١ · " className="qz3-band" />
      <Episodes />
    </div>
  )
}
