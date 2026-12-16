/* ══ فيزياء الزجاج السائل بتاعنا (من غير WebGL) ══════════════════════════
   زنبرك بحل مضبوط (closed-form) لكل فريم، بنفس الأرقام اللي اتقاست في مكتبة
   Liquid Glass UI (MIT — github.com/bilalgursen/liquid-glass، engine.ts):
   ω = سرعة الزنبرك، ζ = التخميد (أقل من 1 = بيرتد). كل حاجة تحت بتتحرك بيه. */

export const SPRINGS = {
  press: { omega: 16, zeta: 0.6 },
  hoverX: { omega: 17, zeta: 0.42 }, // العرض والطول بيرتدوا مش مع بعض: الزجاج بيتهز زي النقطة
  hoverY: { omega: 12, zeta: 0.34 },
  slide: { omega: 14, zeta: 0.75 }, // العدسة وهي رايحة للقسم الجديد
  budBody: { omega: 9, zeta: 0.6 },
  budOut: { omega: 10.8, zeta: 0.75 },
  budIn: { omega: 31.46, zeta: 1 },
  menuOpen: { omega: 11, zeta: 1 }, // GOOEY.openSpeed / openDamping
  menuClose: { omega: 26, zeta: 1 },
  recoil: { omega: 4 * 2.2, zeta: 0.55 }, // الرجّة لما الرقبة تتقطع
  morphMain: { omega: 30, zeta: 1 }, // MORPH: الجنب اللي بيكبر أكتر
  morphCross: { omega: 16, zeta: 0.58 }, //       والتاني وراه بارتداد
  calm: { omega: 12, zeta: 1 },
}

export const LOOK = {
  hoverScale: 1.04,
  pressScale: 1.08,
  hoverGrow: 0.08,
  maxGrowPx: 6, // البار الطويل مش بيكبر أكتر من 6px
  travelW: 0.12, // العدسة وهي ماشية: أعرض 12% وأطول 35%
  travelH: 0.35,
  magnify: 0.12, // وبتكبّر اللي تحتها 12%
  travelClear: 0.06, // بتفضل «زجاج شفاف» لحد ما توصل لـ 6% من مكانها
  light: { strengthDark: 0.16, size: 0.9, min: 36, max: 180, rise: 0.24, fade: 0.42 },
  menu: { detachAt: 0.1, itemsAt: 0.85, itemsGap: 0.06, itemsFade: 0.22, gap: 12 },
  bud: { wait: 0.117, lead: 0.05, stagger: 0.02, seed: 0.35, grown: 0.55, grownStep: 0.05 },
}

export const spring = (x = 0) => ({ x, v: 0 })

/* خطوة زنبرك: بترجع true لو لسه بيتحرك */
export function step(s, target, { omega, zeta }, dt) {
  const d = s.x - target
  if (zeta >= 0.9995) {
    const b = s.v + omega * d
    const e = Math.exp(-omega * dt)
    s.x = target + (d + b * dt) * e
    s.v = (s.v - omega * b * dt) * e
  } else {
    const wd = omega * Math.sqrt(1 - zeta * zeta)
    const b = (s.v + zeta * omega * d) / wd
    const e = Math.exp(-zeta * omega * dt)
    const c = Math.cos(wd * dt)
    const sn = Math.sin(wd * dt)
    const x = (d * c + b * sn) * e
    s.x = target + x
    s.v = e * wd * (b * c - d * sn) - zeta * omega * x
  }
  const scale = Math.max(1, Math.abs(target))
  if (Math.abs(s.x - target) < 5e-4 * scale && Math.abs(s.v) < 0.005 * scale) {
    s.x = target
    s.v = 0
    return false
  }
  return true
}

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/* حلقة فريمات واحدة لكل الزجاج: بتشتغل بس وفيه حاجة بتتحرك */
const tasks = new Set()
let raf = 0
let last = 0
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60)
  last = now
  for (const t of [...tasks]) if (!t(dt)) tasks.delete(t)
  raf = tasks.size ? requestAnimationFrame(tick) : 0
}
export function animate(task) {
  tasks.add(task)
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
  return () => tasks.delete(task)
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
