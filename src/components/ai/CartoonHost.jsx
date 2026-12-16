import { forwardRef, useEffect, useId, useImperativeHandle, useRef } from 'react'
import { assetUrl } from '../../utils/assets.js'
import { applyMouth, mouthShape, rigSvg } from './cartoonRig.js'

/* ══ قاسم الكرتوني  ══════════════════════════════════════
   الوش صورة متكبّرة 4x بـ Real-ESRGAN (لحد 4K)، والبُق رسم SVG
   فوقها، فالشخصية حادّة على أي شاشة.
   البُق بيتحرك من قيم الصوت نفسه (setVoice: level/round/wide كل فريم)،
   ولو مفيش صوت، pulse() مع كل كلمة بتعمل حركة كلام طبيعية.

   نفس واجهة الشخصية القديمة عبر ref:
     setSpeaking(bool) · pulse() · setLook(x, y) · setMood('idle'|'excited'|'thinking')
     setVoice({ level, round, wide }) */

const IMG = (n) => assetUrl(`/avatar/cartoon/${n}`)
const srcSet = (n) =>
  `${IMG(`${n}-1200.webp`)} 1200w, ${IMG(`${n}-2400.webp`)} 2400w, ${IMG(`${n}-3840.webp`)} 3840w`

const CartoonHost = forwardRef(function CartoonHost({ reduceMotion = false, className = '' }, ref) {
  const rootRef = useRef(null)
  const svgHost = useRef(null)
  const rawId = useId()
  const rigId = `qzr${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const st = useRef({
    speaking: false,
    mood: 'idle',
    // الهدف (من الصوت أو من الكلمات) والقيمة الحالية بعد التنعيم
    target: { open: 0, round: 0, wide: 0 },
    cur: { open: 0, round: 0, wide: 0 },
    voiceAt: 0,
    pulseUntil: 0,
    look: { x: 0, y: 0 },
  })

  const setData = (k, v) => {
    const el = rootRef.current
    if (!el) return
    if (v) el.dataset[k] = v
    else delete el.dataset[k]
  }

  useImperativeHandle(
    ref,
    () => ({
      setSpeaking(on) {
        st.current.speaking = on
        setData('speaking', on ? 'true' : '')
        if (!on) st.current.target = { open: 0, round: 0, wide: 0 }
      },
      // كلمة جديدة من غير تسجيل: فتحة بحجم عشوائي طبيعي بتقفل لوحدها
      pulse() {
        if (st.current.mood !== 'idle') return
        const now = performance.now()
        st.current.pulseUntil = now + 150 + Math.random() * 90
        st.current.target = {
          open: 0.45 + Math.random() * 0.45,
          round: Math.random() < 0.35 ? 0.5 + Math.random() * 0.5 : 0,
          wide: Math.random() < 0.3 ? 0.4 + Math.random() * 0.5 : 0.1,
        }
      },
      setVoice({ level = 0, round = 0, wide = 0 } = {}) {
        st.current.voiceAt = performance.now()
        st.current.target = { open: Math.pow(level, 0.85), round, wide }
      },
      setLook(x, y) {
        if (reduceMotion) return
        st.current.look = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) }
      },
      setMood(m) {
        st.current.mood = m
        setData('mood', m === 'idle' ? '' : m)
      },
    }),
    [reduceMotion],
  )

  // الرسم: SVG البُق
  useEffect(() => {
    if (svgHost.current) svgHost.current.innerHTML = rigSvg(rigId)
  }, [rigId])

  // لوب الحركة: تنعيم البُق، هزّة الراس مع الكلام، ومتابعة المؤشر
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const body = () => rootRef.current?.querySelector('.qz-toon-body')
    const loop = (now) => {
      const s = st.current
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const live = now - s.voiceAt < 120
      if (!live && now > s.pulseUntil) s.target = { open: 0, round: s.target.round * 0.5, wide: 0 }
      const c = s.cur
      // فتح أسرع من القفل (زي الكلام الحقيقي)
      const k = (a, b) => (b > a ? 1 - Math.exp(-dt * 38) : 1 - Math.exp(-dt * 22))
      c.open += (s.target.open - c.open) * k(c.open, s.target.open)
      c.round += (s.target.round - c.round) * (1 - Math.exp(-dt * 16))
      c.wide += (s.target.wide - c.wide) * (1 - Math.exp(-dt * 16))
      const svg = svgHost.current?.firstElementChild
      if (svg) applyMouth(svg, mouthShape(c.open, c.round, c.wide))
      const el = body()
      if (el && !reduceMotion) {
        const t = now / 1000
        const talk = c.open
        const nod = Math.sin(t * 7.3) * talk * 1.6 + Math.sin(t * 2.1) * talk * 1.1
        const lx = s.look.x
        const ly = s.look.y
        el.style.transform =
          `translate(${(lx * 6).toFixed(2)}px, ${(ly * 4 - talk * 2.2).toFixed(2)}px) ` +
          `rotate(${(lx * -1.8 + nod).toFixed(2)}deg)`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduceMotion])

  // رمش طبيعي: كل 2.5-6 ثواني، وأحياناً رمشتين ورا بعض
  useEffect(() => {
    let alive = true
    const timers = new Set()
    const schedule = (fn, ms) => {
      const id = window.setTimeout(() => {
        timers.delete(id)
        if (alive) fn()
      }, ms)
      timers.add(id)
    }
    const blink = (after) => {
      setData('blink', 'true')
      schedule(() => {
        setData('blink', '')
        after?.()
      }, 120)
    }
    const loop = () => {
      schedule(() => {
        if (st.current.mood === 'idle') {
          if (Math.random() < 0.22) blink(() => schedule(() => blink(), 150))
          else blink()
        }
        loop()
      }, 2500 + Math.random() * 3500)
    }
    loop()
    return () => {
      alive = false
      timers.forEach((id) => window.clearTimeout(id))
      timers.clear()
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className={`qz-toon ${className}`}
      data-reduce={reduceMotion ? 'true' : undefined}
      aria-hidden="true"
    >
      <div className="qz-toon-body">
        <img
          className="qz-toon-face"
          src={IMG('face-1200.webp')}
          srcSet={srcSet('face')}
          sizes="340px"
          alt=""
          data-no-tint="true"
          draggable="false"
        />
        <img
          className="qz-toon-grin"
          src={IMG('grin-1200.webp')}
          srcSet={srcSet('grin')}
          sizes="340px"
          alt=""
          data-no-tint="true"
          draggable="false"
        />
        <img
          className="qz-toon-blink"
          src={IMG('blink.webp')}
          alt=""
          data-no-tint="true"
          draggable="false"
        />
        <div className="qz-toon-rig" ref={svgHost} />
      </div>
      <span className="qz-toon-think" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  )
})

export default CartoonHost
