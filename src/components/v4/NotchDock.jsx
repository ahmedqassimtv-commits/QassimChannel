import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { A4 } from './Ui4.jsx'

/* ══ النافبار السفلي «النتوء السائل» (Liquid Notch) ═════════════════════════
   شريط زجاج داكن تحت الشاشة. القسم اللي إنت فيه بيطلع من الشريط في فقاعة
   فوق حافته، والشريط نفسه بيتقعّر حواليها كأنه سايل.
   لما تختار قسم تاني:
     ١) الفقاعة بتغطس جوه الشريط وبتصغر، والتقعّر بيقفل، وأيقونتها بترجع مكانها.
     ٢) التقعّر بيتفتح عند القسم الجديد، وفقاعة بتطلع منه بنطّة خفيفة.
   الشكل كله بيترسم بمسار SVG واحد بيتحسب كل فريم (التقعّر = منحنيين Bézier)،
   والزجاج نفسه div عليه backdrop-filter ومقصوص بنفس المسار. */

/* المقاسات مأخوذة من الفيديو نفسه (نسب الشريط والفقاعة والتقعّر):
   الفقاعة صغيرة (نص قطرها ~ ربع ارتفاع الشريط)، مركزها فوق الحافة بشوية،
   والتقعّر ضحل وعريض بأكتاف ناعمة. */
const SIZES = {
  wide: { S: 64, pad: 30, H: 60, T: 30, r: 18, g: 4.5, rc: 20, icon: 20, rest: -10, shoulder: 20 },
  narrow: { S: 54, pad: 24, H: 56, T: 28, r: 17, g: 4, rc: 18, icon: 19, rest: -9, shoulder: 17 },
}

const easeIn = (t) => t * t * t
const easeOutBack = (t) => {
  const c1 = 1.6
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

function geometry(n, z) {
  const W = n * z.S + z.pad * 2
  const cxOf = (i) => W - z.pad - z.S / 2 - i * z.S // يمين لشمال
  return { W, Htot: z.T + z.H, cxOf }
}

function barPath(W, z, cx, k) {
  const { T, H, rc, r, g, rest, shoulder } = z
  const R = r + g
  const w = R + shoulder
  // التقعّر بيحضن النص اللي تحت من الفقاعة بس (مركزها فوق الحافة)
  const D = Math.max(0, rest + R) * k
  const top =
    k > 0.001
      ? `L ${cx - w} ${T} C ${cx - w * 0.5} ${T} ${cx - R * 0.95} ${T + D} ${cx} ${T + D} C ${cx + R * 0.95} ${T + D} ${cx + w * 0.5} ${T} ${cx + w} ${T} `
      : ''
  return (
    `M ${rc} ${T} ${top}L ${W - rc} ${T} A ${rc} ${rc} 0 0 1 ${W} ${T + rc} L ${W} ${T + H - rc} ` +
    `A ${rc} ${rc} 0 0 1 ${W - rc} ${T + H} L ${rc} ${T + H} A ${rc} ${rc} 0 0 1 0 ${T + H - rc} L 0 ${T + rc} ` +
    `A ${rc} ${rc} 0 0 1 ${rc} ${T} Z`
  )
}

const circlePath = (cx, cy, r) =>
  r <= 0.5 ? '' : ` M ${cx - r} ${cy} a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0 Z`

export default function NotchDock({ items, active, label = 'التنقل' }) {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 640)
  const z = narrow ? SIZES.narrow : SIZES.wide
  const { W, Htot, cxOf } = geometry(items.length, z)

  const glassRef = useRef(null)
  const strokeRef = useRef(null)
  const bubbleRef = useRef(null)
  const bubbleIconRef = useRef(null)
  const iconRefs = useRef([])
  const st = useRef({ from: active, to: active, t0: 0, raf: 0, first: true })

  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 640)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  // رسم حالة واحدة: مكان التقعّر وعمقه، ومكان الفقاعة وحجمها، وأيقونات الشريط
  const draw = (cx, k, by, bs, bo, hidden, showIdx) => {
    const cy = z.T + by
    const br = z.r * bs
    const d = barPath(W, z, cx, k)
    glassRef.current.style.clipPath = `path('${d}${circlePath(cx, cy, br)}')`
    strokeRef.current.setAttribute('d', d)
    const b = bubbleRef.current
    b.setAttribute('cx', cx)
    b.setAttribute('cy', cy)
    b.setAttribute('r', Math.max(0, br))
    b.style.opacity = bo
    const bi = bubbleIconRef.current
    bi.style.transform = `translate(${cx - z.icon / 2}px, ${cy - z.icon / 2}px) scale(${bs})`
    bi.style.opacity = bo
    iconRefs.current.forEach((el, i) => {
      if (!el) return
      el.style.opacity = i === hidden.index ? String(hidden.opacity) : '1'
    })
    // الأيقونة اللي في الفقاعة بتتبدّل لأيقونة القسم الجديد
    if (showIdx !== bi.dataset.idx) {
      bi.dataset.idx = showIdx
      const src = iconRefs.current[Number(showIdx)]?.querySelector('svg')
      bi.innerHTML = src ? src.outerHTML : ''
    }
  }

  useLayoutEffect(() => {
    const s = st.current
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    cancelAnimationFrame(s.raf)
    const from = s.first ? -1 : s.to
    s.first = false
    s.to = active
    if (active < 0) {
      // مفيش قسم نشط: الشريط مقفول
      draw(cxOf(0), 0, z.H * 0.3, 0.4, 0, { index: -1, opacity: 1 }, '0')
      return undefined
    }
    if (reduce || from === active) {
      draw(cxOf(active), 1, z.rest, 1, 1, { index: active, opacity: 0 }, String(active))
      return undefined
    }
    const DOWN = from >= 0 ? 230 : 0
    const UP = 520
    const t0 = performance.now()
    const step = (now) => {
      const t = now - t0
      if (t < DOWN) {
        // ١) الفقاعة القديمة بتغطس والتقعّر بيقفل
        const p = easeIn(clamp01(t / DOWN))
        const sink = z.H * 0.3
        draw(cxOf(from), 1 - p, z.rest + (sink - z.rest) * p, 1 - 0.55 * p, 1 - p, { index: from, opacity: clamp01((t / DOWN - 0.4) / 0.6) }, String(from))
      } else {
        // ٢) التقعّر بيتفتح عند الجديد والفقاعة بتطلع بنطّة
        const u = clamp01((t - DOWN) / UP)
        const k = easeOut(clamp01(u / 0.55))
        const rise = easeOutBack(u)
        const sink = z.H * 0.3
        draw(
          cxOf(active),
          k,
          sink + (z.rest - sink) * rise,
          0.45 + 0.55 * rise,
          clamp01(u / 0.25),
          { index: active, opacity: 1 - clamp01(u / 0.3) },
          String(active),
        )
        if (u >= 1) return
      }
      s.raf = requestAnimationFrame(step)
    }
    s.raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(s.raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, narrow])

  return (
    <nav className="q4-dock" aria-label={label} style={{ width: W, height: Htot }}>
      <div ref={glassRef} className="q4-dock-glass" aria-hidden="true" />
      <svg className="q4-dock-svg" width={W} height={Htot} viewBox={`0 0 ${W} ${Htot}`} aria-hidden="true">
        <defs>
          {/* حافة الزجاج: أفتح فوق وعلى الشمال، زي الفيديو */}
          <linearGradient id="q4-dock-rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.12" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.2" />
          </linearGradient>
          <radialGradient id="q4-dock-bub" cx="0.38" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#3d3c40" />
            <stop offset="1" stopColor="#222125" />
          </radialGradient>
          <filter id="q4-dock-shadow" x="-60%" y="-60%" width="220%" height="220%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.55" />
          </filter>
        </defs>
        <path ref={strokeRef} className="q4-dock-stroke" />
        <circle ref={bubbleRef} className="q4-dock-bubble" filter="url(#q4-dock-shadow)" />
      </svg>
      <span ref={bubbleIconRef} className="q4-dock-bubble-icon" aria-hidden="true" style={{ width: z.icon, height: z.icon }} />
      <ul className="q4-dock-items">
        {items.map((it, i) => {
          const cx = cxOf(i)
          const style = { left: cx - z.S / 2, top: z.T, width: z.S, height: z.H }
          const inner = (
            <>
              <span
                ref={(el) => (iconRefs.current[i] = el)}
                className="q4-dock-icon"
                style={{ width: z.icon, height: z.icon }}
                aria-hidden="true"
              >
                {it.icon}
              </span>
              <span className="q4-dock-tip">{it.label}</span>
            </>
          )
          return (
            <li key={it.key} style={style}>
              {it.to ? (
                <A4 to={it.to} aria-label={it.label} aria-current={i === active ? 'page' : undefined}>
                  {inner}
                </A4>
              ) : (
                <button type="button" aria-label={it.label} aria-haspopup="dialog" onClick={it.onClick} aria-current={i === active ? 'page' : undefined}>
                  {inner}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
