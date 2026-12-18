import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { A4 } from './Ui4.jsx'

/* ══ النافبار «النتوء السائل» (Liquid Notch) بخامة زجاج زي Apple ════════════
   زجاج شفاف بيكبّر ويشبّع اللي وراه، بحافة لامعة (ركن قوي وركن أهدى)،
   ولمعة بتمشي مع الماوس، ولمعة بتعدّي على الشريط كله مع كل تنقّل. القسم اللي إنت فيه بيطلع من الشريط في فقاعة
   فوق حافته، والشريط نفسه بيتقعّر حواليها كأنه سايل.
   لما تختار قسم تاني:
     ١) الفقاعة بتغطس جوه الشريط وبتصغر، والتقعّر بيقفل، وأيقونتها بترجع مكانها.
     ٢) التقعّر بيتفتح عند القسم الجديد، وفقاعة بتطلع منه بنطّة خفيفة.
   الشكل كله بيترسم بمسار SVG واحد بيتحسب كل فريم (التقعّر = منحنيين Bézier)،
   والزجاج نفسه div عليه backdrop-filter ومقصوص بنفس المسار. */

/* المقاسات مأخوذة من الفيديو نفسه (نسب الشريط والفقاعة والتقعّر):
   الفقاعة صغيرة (نص قطرها ~ ربع ارتفاع الشريط)، مركزها فوق الحافة بشوية،
   والتقعّر ضحل وعريض بأكتاف ناعمة. */
export const DOCK_SIZES = {
  // الموبايل (تحت)
  phone: { S: 54, pad: 24, H: 56, T: 28, r: 17, g: 4, rc: 18, icon: 19, rest: -9, shoulder: 17 },
  // التابلت (فوق، أيقونات بس)
  tablet: { S: 60, pad: 26, H: 58, T: 29, r: 18, g: 4.5, rc: 19, icon: 20, rest: -10, shoulder: 19 },
  // الكمبيوتر (فوق، أيقونة + اسم)
  desktop: { S: 88, pad: 26, H: 64, T: 30, r: 19, g: 4.5, rc: 21, icon: 20, rest: -10, shoulder: 22 },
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

/* المسار بيتحسب في وضع «الشريط تحت»، ولو الشريط فوق بنقلب الإحداثي y
   (ومعاه اتجاه الأقواس) — كده الإضاءة والانعكاسات تفضل جاية من فوق في الحالتين. */
function barPath(W, z, cx, k, flip, Htot) {
  const { T, H, rc, r, g, rest, shoulder } = z
  const Y = (y) => (flip ? Htot - y : y)
  const sw = flip ? 0 : 1
  const R = r + g
  const w = R + shoulder
  // التقعّر بيحضن النص اللي تحت من الفقاعة بس (مركزها فوق الحافة)
  const D = Math.max(0, rest + R) * k
  const top =
    k > 0.001
      ? `L ${cx - w} ${Y(T)} C ${cx - w * 0.5} ${Y(T)} ${cx - R * 0.95} ${Y(T + D)} ${cx} ${Y(T + D)} C ${cx + R * 0.95} ${Y(T + D)} ${cx + w * 0.5} ${Y(T)} ${cx + w} ${Y(T)} `
      : ''
  return (
    `M ${rc} ${Y(T)} ${top}L ${W - rc} ${Y(T)} A ${rc} ${rc} 0 0 ${sw} ${W} ${Y(T + rc)} L ${W} ${Y(T + H - rc)} ` +
    `A ${rc} ${rc} 0 0 ${sw} ${W - rc} ${Y(T + H)} L ${rc} ${Y(T + H)} A ${rc} ${rc} 0 0 ${sw} 0 ${Y(T + H - rc)} L 0 ${Y(T + rc)} ` +
    `A ${rc} ${rc} 0 0 ${sw} ${rc} ${Y(T)} Z`
  )
}

const circlePath = (cx, cy, r) =>
  r <= 0.5 ? '' : ` M ${cx - r} ${cy} a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0 Z`

/* edge: 'bottom' = الشريط تحت والفقاعة طالعة فوق حافته (زي الفيديو)،
   'top' = الشريط فوق والفقاعة نازلة تحت حافته (نفس الرسمة مقلوبة).
   labels: اسم القسم تحت أيقونته (الكمبيوتر). */
export default function NotchDock({ items, active, label = 'التنقل', size = 'phone', edge = 'bottom', labels = false, className = '' }) {
  const z = DOCK_SIZES[size]
  const top = edge === 'top'
  const { W, Htot, cxOf } = geometry(items.length, z)
  const uid = useId().replace(/:/g, '')
  const id = (n) => `q4d-${n}-${uid}`
  // خط الحافة اللي فوق (اللي بتيجي عليه الإضاءة) في إحداثيات الشاشة
  const edgeY = top ? z.H : z.T

  const navRef = useRef(null)
  const glassRef = useRef(null)
  const shadowRef = useRef(null)
  const maskCutRef = useRef(null)
  const clipRef = useRef(null)
  const rimRef = useRef(null)
  const hotRimRef = useRef(null)
  const bubbleRef = useRef(null)
  const bubbleIconRef = useRef(null)
  const hotRef = useRef(null)
  const specRef = useRef(null)
  const iconRefs = useRef([])
  const st = useRef({ from: active, to: active, t0: 0, raf: 0, first: true })

  // رسم حالة واحدة: مكان التقعّر وعمقه، ومكان الفقاعة وحجمها، وأيقونات الشريط
  const draw = (cx, k, by, bs, bo, hidden, showIdx) => {
    const cyRaw = z.T + by
    const cy = top ? Htot - cyRaw : cyRaw
    const br = Math.max(0, z.r * bs)
    const bar = barPath(W, z, cx, k, top, Htot)
    const all = `${bar}${circlePath(cx, cy, br)}`
    glassRef.current.style.clipPath = `path('${all}')`
    shadowRef.current.setAttribute('d', all)
    maskCutRef.current.setAttribute('d', all)
    clipRef.current.setAttribute('d', bar)
    rimRef.current.setAttribute('d', bar)
    hotRimRef.current.setAttribute('d', bar)
    const b = bubbleRef.current
    b.setAttribute('transform', `translate(${cx} ${cy}) scale(${br / 20})`)
    b.style.opacity = bo
    const bi = bubbleIconRef.current
    bi.style.transform = `translate(${cx - z.icon / 2}px, ${cy - z.icon / 2}px) scale(${bs})`
    bi.style.opacity = bo
    iconRefs.current.forEach((el, i) => {
      if (!el) return
      el.style.opacity = i === hidden.index ? String(hidden.opacity) : '1'
    })
    // الأيقونة اللي في الفقاعة بتتبدّل لأيقونة القسم الجديد، وبتعمل حركتها مرة
    if (showIdx !== bi.dataset.idx) {
      bi.dataset.idx = showIdx
      const src = iconRefs.current[Number(showIdx)]?.querySelector('svg')
      bi.innerHTML = src ? src.outerHTML : ''
      bi.classList.remove('is-pop')
      void bi.offsetWidth
      bi.classList.add('is-pop')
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
    // لمعة بتعدّي على الزجاج كله مع كل تنقّل
    const nav = navRef.current
    nav.classList.remove('is-sweep')
    void nav.offsetWidth
    nav.classList.add('is-sweep')
    const DOWN = from >= 0 ? 230 : 0
    const UP = 560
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
  }, [active, size, edge])

  /* اللمعة اللي بتمشي مع الماوس (زي زجاج Apple): نقطة ضوء على الحافة
     بتلحق المؤشر بنعومة، وبترجع لركنها لما المؤشر يمشي. */
  useEffect(() => {
    const nav = navRef.current
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const rest = W * 0.16
    let x = rest
    let tx = rest
    let amt = 0.55
    let tAmt = 0.55
    let raf = 0
    const apply = () => {
      hotRef.current?.setAttribute('cx', x)
      specRef.current?.setAttribute('cx', x)
      if (hotRimRef.current) hotRimRef.current.style.opacity = amt
      if (specRef.current) specRef.current.style.opacity = amt * 0.9
    }
    const tick = () => {
      x += (tx - x) * 0.14
      amt += (tAmt - amt) * 0.1
      apply()
      raf = Math.abs(tx - x) > 0.3 || Math.abs(tAmt - amt) > 0.005 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      if (reduce) {
        x = tx
        amt = tAmt
        apply()
      } else if (!raf) raf = requestAnimationFrame(tick)
    }
    const move = (e) => {
      const r = nav.getBoundingClientRect()
      tx = Math.min(W, Math.max(0, e.clientX - r.left))
      tAmt = 1
      kick()
    }
    const leave = () => {
      tx = rest
      tAmt = 0.55
      kick()
    }
    apply()
    nav.addEventListener('pointermove', move)
    nav.addEventListener('pointerdown', move)
    nav.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      nav.removeEventListener('pointermove', move)
      nav.removeEventListener('pointerdown', move)
      nav.removeEventListener('pointerleave', leave)
    }
  }, [W])

  const barTop = top ? 0 : z.T

  return (
    <nav
      ref={navRef}
      className={`q4-dock q4-dock-${edge}${labels ? ' has-labels' : ''} ${className}`}
      aria-label={label}
      style={{ width: W, height: Htot, '--dock-lift': `${-z.rest + z.r}px`, '--bar-top': `${barTop}px`, '--bar-h': `${z.H}px` }}
    >
      {/* ظل برّه الزجاج بس (من غير ما يغمّق الزجاج نفسه) */}
      <svg className="q4-dock-under" width={W} height={Htot} viewBox={`0 0 ${W} ${Htot}`} aria-hidden="true">
        <defs>
          <filter id={id('sh')} x="-30%" y="-80%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <mask id={id('out')} maskUnits="userSpaceOnUse" x={-80} y={-80} width={W + 160} height={Htot + 160}>
            <rect x={-80} y={-80} width={W + 160} height={Htot + 160} fill="#fff" />
            <path ref={maskCutRef} fill="#000" />
          </mask>
        </defs>
        <g mask={`url(#${id('out')})`}>
          <path ref={shadowRef} fill="#000" opacity="0.42" filter={`url(#${id('sh')})`} transform="translate(0 7)" />
        </g>
      </svg>

      <div ref={glassRef} className="q4-dock-glass" aria-hidden="true" />

      <svg className="q4-dock-svg" width={W} height={Htot} viewBox={`0 0 ${W} ${Htot}`} aria-hidden="true">
        <defs>
          <clipPath id={id('clip')}>
            <path ref={clipRef} />
          </clipPath>
          {/* الحافة: لمعة قوية على الركن اللي فوق وانعكاس أهدى على الركن اللي تحت التاني */}
          <linearGradient id={id('rim')} gradientUnits="userSpaceOnUse" x1="0" y1={barTop} x2={W} y2={barTop + z.H}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
            <stop offset="0.18" stopColor="#fff" stopOpacity="0.22" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.08" />
            <stop offset="0.86" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id={id('hot')} gradientUnits="userSpaceOnUse" cx={W * 0.16} cy={edgeY} r={z.S * 1.4}>
            <stop ref={hotRef} offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          {/* لمعان الجزء اللي فوق من الزجاج */}
          <linearGradient id={id('sheen')} gradientUnits="userSpaceOnUse" x1="0" y1={barTop} x2="0" y2={barTop + z.H}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="0.42" stopColor="#fff" stopOpacity="0.035" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.05" />
          </linearGradient>
          <radialGradient id={id('spec')} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id('sweep')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.22" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          {/* الفقاعة: قطرة زجاج (نص قطر مرجعي 20 وبتتكبّر بـ scale) */}
          <radialGradient id={id('drop')} cx="0.5" cy="0.42" r="0.6">
            <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="0.62" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="0.9" stopColor="#fff" stopOpacity="0.14" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.28" />
          </radialGradient>
          <linearGradient id={id('dropRim')} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.7" />
          </linearGradient>
          <radialGradient id={id('caustic')} cx="0.5" cy="1" r="0.6">
            <stop offset="0" stopColor="var(--dock-accent)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--dock-accent)" stopOpacity="0" />
          </radialGradient>
          <filter id={id('soft')} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
        </defs>

        <g clipPath={`url(#${id('clip')})`}>
          <rect width={W} height={Htot} fill={`url(#${id('sheen')})`} />
          <ellipse ref={specRef} cx={W * 0.16} cy={edgeY} rx={z.S * 1.3} ry={z.H * 0.75} fill={`url(#${id('spec')})`} />
          <rect className="q4-dock-sweep" x={-W * 0.35} y="0" width={W * 0.3} height={Htot} fill={`url(#${id('sweep')})`} />
        </g>
        <path ref={rimRef} className="q4-dock-rim" stroke={`url(#${id('rim')})`} />
        <path ref={hotRimRef} className="q4-dock-rim is-hot" stroke={`url(#${id('hot')})`} />

        <g ref={bubbleRef} className="q4-dock-bubble">
          <circle r="20" fill={`url(#${id('drop')})`} />
          <circle r="20" fill={`url(#${id('caustic')})`} />
          <ellipse cx="-5" cy="-11" rx="9.5" ry="4" fill="#fff" opacity="0.28" filter={`url(#${id('soft')})`} />
          <circle r="19.6" fill="none" stroke={`url(#${id('dropRim')})`} strokeWidth="1" />
        </g>
      </svg>

      <span ref={bubbleIconRef} className="q4-dock-bubble-icon" aria-hidden="true" style={{ width: z.icon, height: z.icon }} />
      <ul className="q4-dock-items">
        {items.map((it, i) => {
          const cx = cxOf(i)
          const style = { left: cx - z.S / 2, top: barTop, width: z.S, height: z.H }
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
              {labels ? <span className="q4-dock-label">{it.short ?? it.label}</span> : <span className="q4-dock-tip">{it.label}</span>}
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
