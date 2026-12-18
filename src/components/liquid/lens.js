/* ══ الانكسار (زي زجاج Apple) — مشترك بين النافبار وزرار القايمة ══
   المتصفح نفسه بيكسر الصفحة الحقيقية اللي ورا الجسم وهي بتتحرك
   (backdrop-filter: url(#lq-lens))، فمفيش صورة بتتاخد للصفحة ومفيش أي تأخير
   مع السكرول. ده في كروم وإيدج بس؛ سفاري وفايرفوكس بيشيلوا القيمة كلها لو
   فيها فلتر SVG، فبياخدوا زجاج مطموس بنفس الشكل (من غير انكسار).
   الخريطة: لكل بكسل، قد إيه هو قريب من حافة الكبسولة؛ جنب الحافة الصورة
   بتتسحب لجوه (زي حافة عدسة محدّبة)، وفي النص مفيش إزاحة. */
export const LENS = { bezel: 0.4, scale: 34 }
const IS_CHROMIUM =
  typeof navigator !== 'undefined' &&
  /Chrome\/|Chromium\//.test(navigator.userAgent) &&
  !/CriOS|FxiOS|EdgiOS|Firefox/.test(navigator.userAgent)

export function lensMap(w, h) {
  const W = Math.max(2, Math.round(w))
  const H = Math.max(2, Math.round(h))
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(W, H)
  const r = H / 2
  const b = Math.max(6, H * LENS.bezel)
  const d = img.data
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // أقرب نقطة على محور الكبسولة، والمسافة منها
      const px = x + 0.5
      const py = y + 0.5
      const cx = Math.min(Math.max(px, r), W - r)
      let nx = px - cx
      let ny = py - r
      const len = Math.hypot(nx, ny) || 1
      const inside = r - len // المسافة لجوه من الحافة
      let vx = 0
      let vy = 0
      if (inside > 0 && inside < b) {
        nx /= len
        ny /= len
        const t = 1 - inside / b
        const m = t * t // بتقوى قوي جنب الحافة
        // بنقرا الصفحة من جوه أكتر (ناحية المركز)
        vx = -nx * m
        vy = -ny * m
      }
      const i = (y * W + x) * 4
      d[i] = 128 + Math.round(vx * 127)
      d[i + 1] = 128 + Math.round(vy * 127)
      d[i + 2] = 128
      d[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return c.toDataURL()
}


/** الانكسار متاح: كروم/إيدج، ومن غير ما المستخدم طالب شفافية أقل */
export const lensAvailable = () =>
  IS_CHROMIUM && !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches)
