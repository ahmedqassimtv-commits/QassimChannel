import { useEffect } from 'react'

/* ══ حركات الكلام على الموقع كله ═══════════════════════════════════════════
   من غير ما نقطّع النص ولا نغيّر الـ DOM بتاع React (العربي عمره ما يتقطّع
   لحروف، وتقطيعه لسطور جوه عناصر React خطر): كل اللي بنعمله إننا بنحط
   data-tm على العنوان، والحركة كلها CSS (text-motion.css):
   - h1 «الكشف البيضاوي»: قناع بيضاوي صغير تحت بيتمدد لحد ما العنوان يبان،
     والعنوان بيطلع من تحت لمكانه.
   - h2 «المسحة»: شريط بلون الثيم بيمسح العنوان من اليمين وهو بيكشفه، وبعدين
     بيتلم لناحية الشمال.
   أول ما العنوان يدخل الشاشة، مرة واحدة. */

// «عن أحمد» ليها حركاتها، والفِردِكت فاضل زي ما هو بالظبط
const SKIP_PATHS = [/^\/masaha\/ahmed/, /^\/lab/, /^\/verdict/, /^\/review/]

export function useTextMotion(pathname) {
  useEffect(() => {
    if (SKIP_PATHS.some((r) => r.test(pathname))) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const root = document.getElementById('main')
    if (!root || !('IntersectionObserver' in window)) return undefined

    const done = (el) => {
      el.dataset.tmDone = ''
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target
          io.unobserve(el)
          // فريم بعد ما الحالة المخفية اترسمت، عشان الانتقال يشتغل
          requestAnimationFrame(() => {
            el.dataset.tmIn = ''
            // آخر حركة: الشريط في المسحة (::after)، والقناع في البيضاوي
            const last = el.dataset.tm === 'sweep' ? 'qz-tm-bar' : 'qz-tm-oval'
            const onEnd = (ev) => {
              if (ev.animationName !== last) return
              el.removeEventListener('animationend', onEnd)
              done(el)
            }
            el.addEventListener('animationend', onEnd)
            // احتياطي لو الحدث مجاش (العنصر اتشال أو اتخفى)
            window.setTimeout(() => done(el), 1600)
          })
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    )

    const mark = (el) => {
      // عناوين الأقسام والصفحات بس: مش عناوين الكروت واللينكات والقوايم (الفِردِكت وشرايط الكروت زي ما هي)
      if (el.dataset.tm !== undefined || el.closest('[data-no-text-motion], a, button, li, [role="listitem"], dialog, [role="dialog"], [aria-roledescription], [class*="-card"]')) return
      if (!el.textContent.trim()) return
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') return
      // عنوان عنده ::after بتاعه (زخرفة): بياخد الكشف البيضاوي بدل المسحة
      const ownAfter = getComputedStyle(el, '::after').content
      const sweep = el.tagName === 'H2' && (ownAfter === 'none' || ownAfter === 'normal')
      el.dataset.tm = sweep ? 'sweep' : 'oval'
      if (sweep && cs.position === 'static') el.dataset.tmRel = ''
      io.observe(el)
    }
    const scan = () => root.querySelectorAll('h1, h2').forEach(mark)

    let raf = requestAnimationFrame(scan)
    // الصفحات بتتحمّل أجزاء بعد بعض (lazy/AnimatePresence): أي عنوان جديد بياخد حركته
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(scan)
    })
    mo.observe(root, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      io.disconnect()
      // أي عنوان لسه مستني دوره بيظهر على طول (عمره ما يفضل مخفي)
      root.querySelectorAll('[data-tm]:not([data-tm-in])').forEach((el) => {
        el.dataset.tmIn = ''
        done(el)
      })
    }
  }, [pathname])
}
