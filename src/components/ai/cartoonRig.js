/* ══ رسم قاسم الكرتوني: البُق المتحرك ══════════════════════════════════
   كل حاجة هنا بإحداثيات الرسمة الأصلية (462 × 701)، والـ SVG بيتمدّد لأي
   مقاس فبيفضل حاد على أي شاشة. الصورة تحته (face) متكبّرة 4x بـ Real-ESRGAN
   ومتشال منها البُق المرسوم، ومتوسّعة 200 وحدة على كل جنب عشان الكتفين يكملوا.

   mouthShape(open, round, wide):
     open  0..1  فتحة البُق (من علو الصوت)
     round 0..1  تدوير «أو» (الأصوات الغليظة)
     wide  0..1  توسيع «إي» / ابتسامة (الأصوات الحادة) */

export const VIEW = { x: -200, y: 0, w: 862, h: 701 }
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

/* SVG ثابت: طبقات البُق (الـ d بتاعها بيتحدث كل فريم) */
export function rigSvg(id = 'qz') {
  return `
<svg class="qz-rig" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <clipPath id="${id}-mouth"><path data-part="clip"/></clipPath>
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
