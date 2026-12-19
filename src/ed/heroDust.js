/* ══ غبار ذهبي حوالين لوجو الافتتاحية ═══════════════════════════════════
   ذرّات صغيرة بتطلع لفوق ببطء وبتلمع، زي غبار في نور بروجكتور سينما.
   بتبعد بهدوء عن الماوس، ومابتدخلش على اللوجو (ماسك في الـ CSS حوالينه).
   mountDust(canvas) بترجّع دالة تنظيف. مع تقليل الحركة: فريم واحد ثابت. */

export function mountDust(cv) {
  const ctx = cv.getContext('2d')
  if (!ctx) return () => {}
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let W = 0
  let H = 0
  let dpr = 1
  let parts = []
  let mx = -1e4
  let my = -1e4
  let raf = 0
  let visible = true
  let last = 0

  const seed = () => {
    const n = Math.round(Math.min(140, (W * H) / 11000))
    parts = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.7 + Math.random() ** 2 * 2.1,
      v: 6 + Math.random() * 16,
      a: 0.3 + Math.random() * 0.55,
      ph: Math.random() * 6.28,
      sw: 0.4 + Math.random() * 1.2,
      ox: 0,
      oy: 0,
    }))
  }
  const size = () => {
    const r = cv.getBoundingClientRect()
    dpr = Math.min(1.5, devicePixelRatio || 1)
    W = r.width
    H = r.height
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    seed()
  }

  const draw = (t) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000)
    last = t
    ctx.clearRect(0, 0, W, H)
    for (const p of parts) {
      if (!still) {
        p.y -= p.v * dt
        p.x += Math.sin(t / 1000 * p.sw + p.ph) * 6 * dt
        if (p.y < -10) {
          p.y = H + 10
          p.x = Math.random() * W
        }
        // بتبعد عن الماوس بنعومة وترجع مكانها
        const dx = p.x + p.ox - mx
        const dy = p.y + p.oy - my
        const d2 = dx * dx + dy * dy
        const push = d2 < 16000 ? (1 - d2 / 16000) * 26 : 0
        const d = Math.sqrt(d2) || 1
        p.ox += ((dx / d) * push - p.ox) * 0.06
        p.oy += ((dy / d) * push - p.oy) * 0.06
      }
      const tw = 0.55 + 0.45 * Math.sin(t / 700 + p.ph * 3)
      ctx.beginPath()
      ctx.fillStyle = `rgba(240, 214, 140, ${(p.a * tw).toFixed(3)})`
      ctx.arc(p.x + p.ox, p.y + p.oy, p.r, 0, 6.2832)
      ctx.fill()
    }
    raf = still || !visible ? 0 : requestAnimationFrame(draw)
  }

  const onMove = (e) => {
    const r = cv.getBoundingClientRect()
    mx = e.clientX - r.left
    my = e.clientY - r.top
  }
  const onResize = () => {
    size()
    if (still) draw(performance.now())
  }
  const io = new IntersectionObserver((es) => {
    visible = es[0].isIntersecting
    if (visible && !raf && !still) {
      last = 0
      raf = requestAnimationFrame(draw)
    }
  })
  size()
  io.observe(cv)
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('resize', onResize)
  raf = requestAnimationFrame(draw)
  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    removeEventListener('pointermove', onMove)
    removeEventListener('resize', onResize)
  }
}
