/* ══ رسم قاسم الكرتوني: البُق المتحرك وقبعة القش ══════════════════════
   كل حاجة هنا بإحداثيات الرسمة الأصلية (462 × 701)، والـ SVG بيتمدّد لأي
   مقاس فبيفضل حاد على أي شاشة. الصورة تحته (face) متكبّرة 4x بـ Real-ESRGAN
   ومتشال منها البُق المرسوم.

   mouthShape(open, round, wide):
     open  0..1  فتحة البُق (من علو الصوت)
     round 0..1  تدوير «أو» (الأصوات الغليظة)
     wide  0..1  توسيع «إي» / ابتسامة (الأصوات الحادة) */

export const VIEW = { x: 0, y: -118, w: 462, h: 819 }
export const FACE_BOX = { x: 0, y: 0, w: 462, h: 701 }

const CX = 238
const CY = 439
const INK = '#1f1410'

const f = (n) => Math.round(n * 10) / 10

export function mouthShape(open = 0, round = 0, wide = 0) {
  const o = Math.max(0, Math.min(1, open))
  const r = Math.max(0, Math.min(1, round)) * Math.min(1, o * 2.2)
  const e = Math.max(0, Math.min(1, wide))
  const hw = 71 * (1 - 0.4 * r + 0.09 * e) * (1 - 0.06 * o)
  const Lx = CX - hw
  const Rx = CX + hw
  // الركن اليمين أعلى شوية زي الرسمة الأصلية (ابتسامة جانبية)
  const Ly = CY + 1 - e * 4
  const Ry = CY - 8 - e * 6
  const gap = o * (31 + 10 * r - 7 * e)
  const up = CY - 2 - o * 5 - r * o * 3
  const low = CY + gap + r * o * 4
  const kU = hw * 0.55
  const kL = hw * (0.42 + 0.3 * r)
  const inner =
    `M${f(Lx)},${f(Ly)} C${f(Lx + kU)},${f(up - 3)} ${f(Rx - kU)},${f(up - 5)} ${f(Rx)},${f(Ry)} ` +
    `C${f(Rx - kL)},${f(low + 2)} ${f(Lx + kL)},${f(low + 3)} ${f(Lx)},${f(Ly)} Z`
  // خط الشفة العليا (موجود دايماً، حتى والبُق مقفول)
  const upperLine = `M${f(Lx - 3)},${f(Ly + 1)} C${f(Lx + kU)},${f(up - 3)} ${f(Rx - kU)},${f(up - 5)} ${f(Rx + 3)},${f(Ry - 1)}`
  // ظل الشفة السفلى تحت الفتحة
  const lowerLip = `M${f(CX - hw * 0.42)},${f(low + 10 + o * 2)} Q${CX},${f(low + 16 + o * 3)} ${f(CX + hw * 0.4)},${f(low + 8 + o * 2)}`
  const teethTop = up - 4
  const teethH = 4 + o * 9 - r * 3
  const tongue = { cx: CX + 4, cy: low - 1, rx: hw * 0.56, ry: 4 + o * 9 }
  return { inner, upperLine, lowerLip, open: o, teethTop, teethH, tongue, Lx, Rx, Ly, Ry }
}

/* SVG ثابت: القبعة وظلها + طبقات البُق (الـ d بتاعها بيتحدث كل فريم) */
export function rigSvg(id = 'qz') {
  return `
<svg class="qz-rig" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <clipPath id="${id}-mouth"><path data-part="clip"/></clipPath>
    <pattern id="${id}-straw" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <path d="M0 4.5 H9" stroke="#b8862e" stroke-width="1.1" opacity=".5"/>
      <path d="M4.5 0 V9" stroke="#fff3c4" stroke-width=".8" opacity=".35"/>
    </pattern>
    <radialGradient id="${id}-crown" cx="62%" cy="22%" r="85%">
      <stop offset="0" stop-color="#f7dc8e"/>
      <stop offset=".55" stop-color="#e6bd5e"/>
      <stop offset="1" stop-color="#b98a33"/>
    </radialGradient>
    <linearGradient id="${id}-brim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f1d27c"/>
      <stop offset="1" stop-color="#c99a40"/>
    </linearGradient>
    <filter id="${id}-soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>

  <!-- البُق -->
  <g class="qz-rig-mouth">
    <path data-part="inner" fill="#3b0e14"/>
    <g clip-path="url(#${id}-mouth)">
      <rect data-part="teeth" x="150" width="180" rx="3" fill="#fbf7f1"/>
      <ellipse data-part="tongue" fill="#e0707b"/>
      <path data-part="innerShade" fill="none" stroke="#1a0508" stroke-width="7" opacity=".35"/>
    </g>
    <path data-part="lowerLip" fill="none" stroke="#b86a52" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>
    <path data-part="outline" fill="none" stroke="${INK}" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"/>
    <path data-part="upper" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
  </g>

  <!-- قبعة القش -->
  <g class="qz-rig-hat" transform="translate(-14 26) rotate(-7 236 112) scale(1.06)">
    <ellipse cx="236" cy="166" rx="170" ry="30" fill="#2b1608" opacity=".42" filter="url(#${id}-soft)"/>
    <ellipse cx="236" cy="112" rx="216" ry="47" fill="url(#${id}-brim)" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="236" cy="112" rx="216" ry="47" fill="url(#${id}-straw)"/>
    <ellipse cx="236" cy="112" rx="190" ry="38" fill="none" stroke="#b07c2c" stroke-width="1.6" opacity=".55"/>
    <ellipse cx="236" cy="112" rx="160" ry="30" fill="none" stroke="#b07c2c" stroke-width="1.4" opacity=".45"/>
    <path d="M121,106 C116,40 158,-46 236,-52 C314,-46 356,38 351,104 C320,120 152,122 121,106 Z" fill="url(#${id}-crown)" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M121,106 C116,40 158,-46 236,-52 C314,-46 356,38 351,104 C320,120 152,122 121,106 Z" fill="url(#${id}-straw)"/>
    <path d="M150,-8 C200,-22 272,-22 322,-8" fill="none" stroke="#b07c2c" stroke-width="1.6" opacity=".55"/>
    <path d="M134,24 C196,10 276,10 338,24" fill="none" stroke="#b07c2c" stroke-width="1.6" opacity=".5"/>
    <path d="M207,-44 C230,-50 262,-46 284,-34" fill="none" stroke="#fff6d2" stroke-width="5" stroke-linecap="round" opacity=".55"/>
    <path d="M123,70 C190,58 284,56 349,66 L351,100 C318,116 154,118 121,104 Z" fill="#5a3416" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M128,82 C196,72 282,70 346,80" fill="none" stroke="#7d4c24" stroke-width="2" opacity=".8"/>
    <path d="M20,112 A216,47 0 0 0 452,112 L351,104 C318,124 154,124 121,106 Z" fill="url(#${id}-brim)" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M20,112 A216,47 0 0 0 452,112 L351,104 C318,124 154,124 121,106 Z" fill="url(#${id}-straw)"/>
    <path d="M60,130 A190,36 0 0 0 412,130" fill="none" stroke="#b07c2c" stroke-width="1.6" opacity=".5"/>
  </g>
</svg>`
}

/* بيحدّث أجزاء البُق في الـ SVG */
export function applyMouth(svg, m) {
  if (!svg) return
  const q = (p) => svg.querySelector(`[data-part="${p}"]`)
  const visible = m.open > 0.035
  q('clip').setAttribute('d', m.inner)
  q('inner').setAttribute('d', m.inner)
  q('inner').style.opacity = visible ? 1 : 0
  q('outline').setAttribute('d', m.inner)
  q('outline').style.opacity = visible ? 1 : 0
  q('innerShade').setAttribute('d', m.inner)
  q('upper').setAttribute('d', m.upperLine)
  q('lowerLip').setAttribute('d', m.lowerLip)
  const t = q('teeth')
  t.setAttribute('y', m.teethTop)
  t.setAttribute('height', Math.max(0, m.teethH))
  const g = q('tongue')
  g.setAttribute('cx', m.tongue.cx)
  g.setAttribute('cy', m.tongue.cy)
  g.setAttribute('rx', m.tongue.rx)
  g.setAttribute('ry', m.tongue.ry)
}
