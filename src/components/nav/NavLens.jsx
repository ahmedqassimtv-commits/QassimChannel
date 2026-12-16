import { Suspense, lazy, useEffect, useState } from 'react'

/* ══ عدسة الزجاج المتنقلة (Liquid Glass UI · GlassLens) ═══════════════
   لما تختار قسم، فقاعة زجاج بتتزحلق من العنصر القديم للجديد وبتكبّر
   اللي تحتها. بتشتغل فوق عناصرنا نفسها، فاللينكات بتفضل لينكات.

   شروط المكتبة على العناصر (من GlassLens):
   - الحاوية relative isolate، و<NavLens /> أول عنصر جواها.
   - كل اختيار role="tab" (أو radio).
   - العنصر المختار جواه span عليه data-glass-highlight: لونه هو لون العدسة،
     وبيستخبى وهي بتتحرك:  [[data-glass-moving]_&]:opacity-0

   المكتبة بتتحمّل بعد ما الصفحة تخلص تحميل ووقت فراغ المتصفح، عشان
   ماتأخرش أول ظهور للموقع. قبلها الكبسولة بتنط من غير عدسة. */

const GlassLens = lazy(() =>
  import('../liquid-glass/glass-lens').then((m) => ({ default: m.GlassLens })),
)

let ready = false
const listeners = new Set()

function whenIdle() {
  if (ready || typeof window === 'undefined') return
  const go = () => {
    const idle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 600))
    idle(
      () => {
        ready = true
        listeners.forEach((l) => l())
      },
      { timeout: 2500 },
    )
  }
  if (document.readyState === 'complete') go()
  else window.addEventListener('load', go, { once: true })
}

function useLensReady() {
  const [ok, setOk] = useState(ready)
  useEffect(() => {
    if (ready) {
      setOk(true)
      return undefined
    }
    const l = () => setOk(true)
    listeners.add(l)
    whenIdle()
    return () => listeners.delete(l)
  }, [])
  return ok
}

export default function NavLens({ value, disabled = false, orientation }) {
  const ok = useLensReady()
  if (!ok) return null
  return (
    <Suspense fallback={null}>
      <GlassLens value={value ?? null} disabled={disabled} orientation={orientation} />
    </Suspense>
  )
}
