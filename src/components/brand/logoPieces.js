import { LOGO_PATH } from './BrandLogo.jsx'

/* قطع شعار «قاسمز» الست، متفصّلة من نفس مسار اللوجو الرسمي:
   الكسرة، جسم «اسمز»، نقطة الزاي، نقطتين القاف، القاف (بفتحتها)، الفتحة.
   كل قطعة ليها مركز (للحركة) وعمق (للتأثر بالماوس). */
const sub = LOGO_PATH.split('M')
  .filter((s) => s.trim())
  .map((s) => 'M' + s.trim())

function center(d) {
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (let i = 0; i < n.length; i += 2) {
    x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i])
    y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1])
  }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }
}

// [index في المسار, الاسم, العمق]؛ القطعة 5 فتحة القاف فبتمشي مع القاف
const DEFS = [
  { id: 'kasra', parts: [0], depth: 1.6 },
  { id: 'body', parts: [1], depth: 0.5 },
  { id: 'zay-dot', parts: [2], depth: 1.9 },
  { id: 'qaf-dots', parts: [3], depth: 1.4 },
  { id: 'qaf', parts: [4, 5], depth: 0.8 },
  { id: 'fatha', parts: [6], depth: 2.2 },
]

export const LOGO_VIEWBOX = { w: 1483, h: 558 }

export const LOGO_PIECES = DEFS.map((def) => {
  const d = def.parts.map((i) => sub[i]).join(' ')
  return { ...def, d, ...center(sub[def.parts[0]]) }
})
